// SPDX-License-Identifier: MIT
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const DIR = join(__dirname, '../../site/public/vendor/mermaid');
const EXPECTED = 'c0891e4c0413d0710ad193b431d8cbbe9d031636e51c467d11daa4721ba22094';

describe('vendored Mermaid 12.4.0', () => {
  it('has the pinned sha256', () => {
    const sum = createHash('sha256')
      .update(readFileSync(join(DIR, 'mermaid.min.js')))
      .digest('hex');
    expect(sum).toBe(EXPECTED);
  });

  it('ships its MIT license text', () => {
    expect(existsSync(join(DIR, 'LICENSE'))).toBe(true);
    const text = readFileSync(join(DIR, 'LICENSE'), 'utf8');
    expect(text).toContain('The MIT License (MIT)');
    expect(text).toContain('Knut Sveidqvist');
  });

  it('is recorded in THIRD-PARTY-NOTICES.md with the same hash', () => {
    const notices = readFileSync(join(__dirname, '../../THIRD-PARTY-NOTICES.md'), 'utf8');
    expect(notices).toContain(EXPECTED);
    expect(notices).toContain('12.4.0');
  });
});
