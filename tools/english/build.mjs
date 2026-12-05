import { readFile, writeFile } from 'node:fs/promises';

const sources = [
  'english/ask-ai-to-review-a-pr.md',
];

const escapeHtml = (value) => value.replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

const cards = [];
for (const source of sources) {
  const markdown = await readFile(source, 'utf8');
  // A scene heading, Japanese blockquote, and text fence form one copyable example.
  const examples = markdown.matchAll(/^## (.+)\r?\n(?:\r?\n)+> (.+)\r?\n(?:\r?\n)+```text\r?\n([\s\S]+?)\r?\n```$/gm);
  for (const [, title, description, example] of examples) {
    const anchor = title.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').replaceAll(' ', '-');
    const sourceUrl = `https://github.com/aq35/developer-field-notes/blob/main/${source}#${encodeURIComponent(anchor)}`;
    cards.push(`<article>
      <h2>${escapeHtml(title)}</h2>
      <p>${escapeHtml(description)}</p>
      <pre>${escapeHtml(example.replaceAll('\r\n', '\n'))}</pre>
      <div class="actions">
        <button type="button">コピー</button>
        <a href="${sourceUrl}">元のノート</a>
      </div>
    </article>`);
  }
}

if (!cards.length) throw new Error('コピーできる英文が見つかりませんでした。');
const template = await readFile(new URL('./index.html', import.meta.url), 'utf8');
await writeFile(process.argv[2], template.replace('<!-- examples -->', () => cards.join('\n')));
