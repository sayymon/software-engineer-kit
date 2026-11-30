// SPDX-License-Identifier: MIT
import { describe, expect, it } from 'vitest';
import { markdownToHtml } from '../../lib/content/site';

describe('mermaid in note bodies', () => {
  it('becomes a diagram island and keeps the source as text', () => {
    const html = markdownToHtml('```mermaid\nflowchart TD\n  A["<b>x</b>"] --> B\n```');
    expect(html).toContain('<figure class="diagram" data-island="mermaid">');
    expect(html).toContain('class="mermaid-source"');
    expect(html).not.toContain('<b>');
  });
  it('leaves other code blocks alone', () => {
    expect(markdownToHtml('```ts\nconst a = 1;\n```')).not.toContain('data-island');
  });
});
