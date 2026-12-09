// SPDX-License-Identifier: MIT
// Network access of sek-mcp (spec servidor-mcp, design "Segurança"): only the release endpoints of the kit repository, checked
// on every redirect hop, with a timeout and a size limit read while streaming. No credential is ever sent.
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';

/** Where the server reads from. Production uses SOURCE; tests point it at a local fixture server. */
export type Source = {
  /** GitHub REST API of the repository (`.../repos/owner/name`). */
  api: string;
  /** Release asset downloads (`.../owner/name/releases/download`). */
  downloads: string;
  /** Raw files of the repository at a tag (`.../owner/name`). */
  raw: string;
  /** URL prefixes a request (or a redirect) may reach. */
  allowed: readonly string[];
  /** Prefixes reachable only as the target of a redirect, never as the first address (GitHub asset hosts). */
  redirectOnly?: readonly string[];
  fetch?: typeof fetch;
};

const REPO = 'sayymon/software-engineering-kit';
export const SOURCE: Source = {
  api: `https://api.github.com/repos/${REPO}`,
  downloads: `https://github.com/${REPO}/releases/download`,
  raw: `https://raw.githubusercontent.com/${REPO}`,
  allowed: [`https://api.github.com/repos/${REPO}/releases`, `https://github.com/${REPO}/releases/download/`, `https://raw.githubusercontent.com/${REPO}/`],
  // GitHub serves release assets from these hosts after the redirect of releases/download; they are not repository-scoped,
  // so they are never accepted as the first address (security review of task 13).
  redirectOnly: ['https://release-assets.githubusercontent.com/', 'https://objects.githubusercontent.com/'],
};

export const LIMITS = {
  timeoutMs: 30_000,
  /** Compressed asset (manifest or flows). */
  assetBytes: 10 * 1024 * 1024,
  /** Decompressed asset, against a gzip bomb. */
  unzippedBytes: 60 * 1024 * 1024,
  noteBytes: 1024 * 1024,
  redirects: 3,
};

/** Error whose short message may reach the agent: no stack, no local path, no response body. */
export class SekError extends Error {}

function allowed(source: Source, url: string, redirected: boolean): boolean {
  return source.allowed.some((prefix) => url.startsWith(prefix)) || (redirected && (source.redirectOnly ?? []).some((prefix) => url.startsWith(prefix)));
}

/** GET with the allow list checked on every hop, a timeout and a streaming size limit. */
export async function download(source: Source, url: string, maxBytes: number, accept = '*/*'): Promise<Uint8Array> {
  const doFetch = source.fetch ?? fetch;
  let current = url;
  for (let hop = 0; hop <= LIMITS.redirects; hop++) {
    if (!allowed(source, current, hop > 0)) throw new SekError('address not allowed');
    let response: Response;
    try {
      response = await doFetch(current, { redirect: 'manual', headers: { accept, 'user-agent': 'sek-mcp' }, signal: AbortSignal.timeout(LIMITS.timeoutMs) });
    } catch {
      throw new SekError('GitHub is not reachable');
    }
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (!location) throw new SekError('redirect without location');
      current = new URL(location, current).toString();
      continue;
    }
    if (response.status === 404) throw new SekError('not found');
    if (!response.ok || !response.body) throw new SekError(`GitHub answered ${response.status}`);
    const declared = Number(response.headers.get('content-length') ?? 0);
    if (declared > maxBytes) throw new SekError('response too large');
    const parts: Uint8Array[] = [];
    let size = 0;
    for await (const part of response.body as unknown as AsyncIterable<Uint8Array>) {
      size += part.byteLength;
      if (size > maxBytes) throw new SekError('response too large');
      parts.push(part);
    }
    return Buffer.concat(parts);
  }
  throw new SekError('too many redirects');
}

export const sha256 = (data: Uint8Array | string): string => createHash('sha256').update(data).digest('hex');

/** Decompresses a gzip asset with a ceiling on the output size. */
export function gunzip(data: Uint8Array): string {
  try {
    return gunzipSync(data, { maxOutputLength: LIMITS.unzippedBytes }).toString('utf8');
  } catch {
    throw new SekError('asset is not valid gzip or is too large');
  }
}

const TAG = /^v\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;

/** Tag of the latest release, or of `version` when given (checked to exist). */
export async function releaseTag(source: Source, version?: string): Promise<string> {
  if (version !== undefined && !TAG.test(version)) throw new SekError('version must look like v1.2.3');
  const path = version ? `/releases/tags/${version}` : '/releases/latest';
  const body = await download(source, `${source.api}${path}`, 256 * 1024, 'application/vnd.github+json');
  let tag: unknown;
  try {
    tag = (JSON.parse(Buffer.from(body).toString('utf8')) as { tag_name?: unknown }).tag_name;
  } catch {
    throw new SekError('unexpected answer from GitHub');
  }
  if (typeof tag !== 'string' || !TAG.test(tag)) throw new SekError('unexpected answer from GitHub');
  return tag;
}

/** Downloads a release asset and checks it against the `<name>.sha256` published next to it. */
export async function releaseAsset(source: Source, tag: string, name: string): Promise<Uint8Array> {
  const base = `${source.downloads}/${tag}/${name}`;
  const hashLine = Buffer.from(await download(source, `${base}.sha256`, 1024)).toString('utf8');
  const expected = hashLine.trim().split(/\s+/)[0];
  if (!/^[0-9a-f]{64}$/.test(expected ?? '')) throw new SekError('invalid checksum file');
  const data = await download(source, base, LIMITS.assetBytes);
  if (sha256(data) !== expected) throw new SekError('checksum mismatch');
  return data;
}
