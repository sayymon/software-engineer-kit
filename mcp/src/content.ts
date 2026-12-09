// SPDX-License-Identifier: MIT
// Content on demand (spec servidor-mcp, design "Conteúdo sob demanda"): the manifest of a locale on its first use, each note
// and the flows when read, every file checked against its sha256 before it is kept. `sync` moves the cache to another release
// and reuses the notes whose hash did not change.
import { cpSync, existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { type Cache, insideOf, writeAtomic } from './cache.js';
import {
  FORMAT,
  type Flows,
  FlowsSchema,
  type Guide,
  GuideSchema,
  LOCALES,
  type Locale,
  type Manifest,
  ManifestSchema,
  flowsFileName,
  guideFileName,
  manifestFileName,
} from './format.js';
import { LIMITS, SekError, type Source, download, gunzip, releaseAsset, releaseTag, sha256 } from './network.js';

const MANIFEST = 'manifest.json';
const FLOWS = 'flows.json';
const GUIDE = 'guide.json';

export type SyncResult =
  | { status: 'up-to-date'; version: string }
  | { status: 'available'; current?: string; latest: string }
  | { status: 'updated'; previous?: string; version: string; locales: Locale[]; downloaded: number; reused: number };

/** Parses an asset, refusing a format this server does not know (the agent is told to update the package). */
function parseAsset<T>(schema: { safeParse: (v: unknown) => { success: true; data: T } | { success: false } }, text: string): T {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new SekError('asset is not valid JSON');
  }
  const format = (json as { format?: unknown })?.format;
  if (typeof format === 'number' && format > FORMAT) throw new SekError('this release needs a newer sek-mcp: run it with npx sek-mcp@latest');
  const parsed = schema.safeParse(json);
  if (!parsed.success) throw new SekError('asset does not match the expected format');
  return parsed.data;
}

export class Content {
  private readonly manifests = new Map<string, Manifest>();
  private readonly flowsByLocale = new Map<string, Flows>();
  private readonly guides = new Map<string, Guide>();

  constructor(
    readonly cache: Cache,
    private readonly source: Source,
  ) {}

  /** Current version, syncing the latest release once when the cache is empty. */
  async version(): Promise<string> {
    const current = this.cache.state().current;
    if (current) return current;
    const result = await this.sync({});
    return result.status === 'updated' || result.status === 'up-to-date' ? result.version : (result.latest as string);
  }

  async manifest(locale: Locale): Promise<Manifest> {
    const tag = await this.version();
    const key = `${tag}/${locale}`;
    const known = this.manifests.get(key);
    if (known) return known;
    const file = join(this.cache.folder(tag, locale), MANIFEST);
    let manifest: Manifest;
    if (existsSync(file)) manifest = parseAsset(ManifestSchema, readFileSync(file, 'utf8'));
    else {
      manifest = await this.fetchManifest(tag, locale);
      writeAtomic(file, JSON.stringify(manifest));
    }
    this.manifests.set(key, manifest);
    return manifest;
  }

  /** Markdown of a note, from the cache or downloaded once at the tag of the manifest. */
  async note(locale: Locale, id: string): Promise<{ text: string; file: Manifest['files'][number] } | undefined> {
    const manifest = await this.manifest(locale);
    const file = manifest.files.find((f) => f.id === id);
    if (!file) return undefined;
    const cached = this.cache.readText(manifest.version, locale, file.local);
    if (cached !== undefined && sha256(cached) === file.sha256) return { text: cached, file };
    const data = await download(this.source, `${this.source.raw}/${manifest.version}/${file.source}`, LIMITS.noteBytes);
    if (sha256(data) !== file.sha256) throw new SekError('checksum mismatch');
    this.cache.write(manifest.version, locale, file.local, data);
    return { text: Buffer.from(data).toString('utf8'), file };
  }

  async flows(locale: Locale): Promise<Flows> {
    const tag = await this.version();
    const key = `${tag}/${locale}`;
    const known = this.flowsByLocale.get(key);
    if (known) return known;
    const file = join(this.cache.folder(tag, locale), FLOWS);
    let flows: Flows;
    if (existsSync(file)) flows = parseAsset(FlowsSchema, readFileSync(file, 'utf8'));
    else {
      flows = parseAsset(FlowsSchema, gunzip(await releaseAsset(this.source, tag, flowsFileName(locale, tag))));
      if (flows.version !== tag || flows.locale !== locale) throw new SekError('asset does not match the release');
      writeAtomic(file, JSON.stringify(flows));
    }
    this.flowsByLocale.set(key, flows);
    return flows;
  }

  /** Guide data (roles, positions, rites, competencies, prices), one asset per locale, downloaded on first use. */
  async guide(locale: Locale): Promise<Guide> {
    const tag = await this.version();
    const key = `${tag}/${locale}`;
    const known = this.guides.get(key);
    if (known) return known;
    const file = join(this.cache.folder(tag, locale), GUIDE);
    let guide: Guide;
    if (existsSync(file)) guide = parseAsset(GuideSchema, readFileSync(file, 'utf8'));
    else {
      guide = parseAsset(GuideSchema, gunzip(await releaseAsset(this.source, tag, guideFileName(locale, tag))));
      if (guide.version !== tag || guide.locale !== locale) throw new SekError('asset does not match the release');
      writeAtomic(file, JSON.stringify(guide));
    }
    this.guides.set(key, guide);
    return guide;
  }

  /**
   * Moves the cache to the latest release (or `version`). `check` only reports. The locales already in the cache get the new
   * manifest; notes with the same sha256 are copied from the previous version, and `all` downloads every note and the flows.
   */
  async sync(options: { check?: boolean; version?: string; all?: boolean }): Promise<SyncResult> {
    const previous = this.cache.state().current;
    const latest = await releaseTag(this.source, options.version);
    if (options.check) return latest === previous ? { status: 'up-to-date', version: latest } : { status: 'available', current: previous, latest };
    if (latest === previous && !options.all) return { status: 'up-to-date', version: latest };
    const locales = this.localesInCache(previous);
    const wanted: Locale[] = locales.length ? locales : options.all ? ['en'] : [];
    let downloaded = 0;
    let reused = 0;
    await this.cache.switchVersion(latest, async (folder) => {
      for (const locale of wanted) {
        const manifest = await this.fetchManifest(latest, locale);
        const target = join(folder, locale);
        writeAtomic(join(target, MANIFEST), JSON.stringify(manifest));
        const old = previous ? this.oldFiles(previous, locale) : new Map<string, string>();
        for (const file of manifest.files) {
          const before = old.get(file.sha256);
          if (before) {
            cpSync(before, insideOf(target, file.local));
            reused++;
          } else if (options.all) {
            const data = await download(this.source, `${this.source.raw}/${latest}/${file.source}`, LIMITS.noteBytes);
            if (sha256(data) !== file.sha256) throw new SekError('checksum mismatch');
            writeAtomic(insideOf(target, file.local), data);
            downloaded++;
          }
        }
        if (options.all) {
          // Same check as on first use: an asset of another tag or locale, with its own .sha256, is not accepted.
          const flows = parseAsset(FlowsSchema, gunzip(await releaseAsset(this.source, latest, flowsFileName(locale, latest))));
          if (flows.version !== latest || flows.locale !== locale) throw new SekError('asset does not match the release');
          writeAtomic(join(target, FLOWS), JSON.stringify(flows));
          const guide = parseAsset(GuideSchema, gunzip(await releaseAsset(this.source, latest, guideFileName(locale, latest))));
          if (guide.version !== latest || guide.locale !== locale) throw new SekError('asset does not match the release');
          writeAtomic(join(target, GUIDE), JSON.stringify(guide));
        }
      }
    });
    this.manifests.clear();
    this.flowsByLocale.clear();
    this.guides.clear();
    return { status: 'updated', previous, version: latest, locales: wanted, downloaded, reused };
  }

  private async fetchManifest(tag: string, locale: Locale): Promise<Manifest> {
    const manifest = parseAsset(ManifestSchema, gunzip(await releaseAsset(this.source, tag, manifestFileName(locale, tag))));
    if (manifest.version !== tag || manifest.locale !== locale) throw new SekError('asset does not match the release');
    return manifest;
  }

  private localesInCache(tag: string | undefined): Locale[] {
    if (!tag || !existsSync(this.cache.folder(tag))) return [];
    const present = new Set(readdirSync(this.cache.folder(tag)));
    return LOCALES.filter((l) => present.has(l) && existsSync(join(this.cache.folder(tag, l), MANIFEST)));
  }

  /** Notes of an older version already in the cache, by sha256, after checking each file still matches its hash. */
  private oldFiles(tag: string, locale: Locale): Map<string, string> {
    const out = new Map<string, string>();
    const file = join(this.cache.folder(tag, locale), MANIFEST);
    if (!existsSync(file)) return out;
    let manifest: Manifest;
    try {
      manifest = ManifestSchema.parse(JSON.parse(readFileSync(file, 'utf8')));
    } catch {
      return out;
    }
    for (const f of manifest.files) {
      const path = this.cache.file(tag, locale, f.local);
      if (existsSync(path) && sha256(readFileSync(path)) === f.sha256) out.set(f.sha256, path);
    }
    return out;
  }
}
