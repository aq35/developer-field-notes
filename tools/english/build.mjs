import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const sources = [
  'english/ask-ai-to-review-a-pr.md',
  'english/everyday-conversation.md',
];
const assetDir = new URL('./assets/', import.meta.url);
const assets = await readdir(assetDir, { withFileTypes: true });

function pronunciationGroups(english, pronunciation, title) {
  if (!pronunciation) return [];
  const words = english.trim().split(/\s+/);
  let offset = 0;
  const groups = pronunciation.split('|').map((entry, index, entries) => {
    const match = entry.trim().match(/^(\d+|\*):\s*(.+)$/);
    if (!match || (match[1] === '*' && index !== entries.length - 1)) {
      throw new Error(`発音の区切りが不正です: ${title}`);
    }
    const count = match[1] === '*' ? words.length - offset : Number(match[1]);
    if (count < 1 || offset + count > words.length) {
      throw new Error(`発音の区切りが英文の単語数に合いません: ${title}`);
    }
    const group = { english: words.slice(offset, offset + count).join(' '), kana: match[2] };
    offset += count;
    return group;
  });
  if (offset !== words.length) throw new Error(`発音の区切りが英文の単語数に合いません: ${title}`);
  return groups;
}

const examples = [];
for (const source of sources) {
  const markdown = await readFile(source, 'utf8');
  // A scene heading, Japanese blockquote, and text fence form one copyable example.
  const sections = markdown.matchAll(/^## (.+)\r?\n(?:\r?\n)+> (.+)\r?\n(?:\r?\n)+```text\r?\n([\s\S]+?)\r?\n```[ \t]*(?:\r?\n\r?\n発音の目安：([^\r\n]+))?(?:\r?\n\r?\nカテゴリ：([^\r\n]+))?(?:\r?\n\r?\n画像の説明：([^\r\n]+))?/gm);
  for (const [, title, description, english, pronunciation, categories, imageDescription] of sections) {
    const anchor = title.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').replaceAll(' ', '-');
    const sourceUrl = `https://github.com/aq35/developer-field-notes/blob/main/${source}#${encodeURIComponent(anchor)}`;
    const images = assets.filter((asset) => {
      const extension = asset.name.match(/\.(?:png|jpe?g|webp|avif|gif)$/i);
      return asset.isFile() && extension
        && asset.name.slice(0, -extension[0].length).normalize() === anchor.normalize();
    });
    if (images.length > 1) throw new Error(`同じ例文に複数の画像があります: ${title}`);
    examples.push({
      title, description, english: english.replaceAll('\r\n', '\n'),
      groups: pronunciationGroups(english, pronunciation, title),
      categories: (categories ?? '').split('>').map((tag) => tag.trim()).filter(Boolean),
      sourceUrl, image: images[0]?.name, imageDescription,
    });
  }
}

if (!examples.length) throw new Error('コピーできる英文が見つかりませんでした。');
const output = process.argv[2];
if (!output) throw new Error('出力先のディレクトリを指定してください。');
const template = await readFile(new URL('./index.html', import.meta.url), 'utf8');
const json = JSON.stringify(examples, null, 2);
const data = json.replaceAll('<', '\\u003c');
const renderer = await build({
  entryPoints: [fileURLToPath(new URL('./render.jsx', import.meta.url))],
  bundle: true,
  format: 'esm',
  define: { 'process.env.NODE_ENV': '"production"' },
  write: false,
});
const { render } = await import(`data:text/javascript;base64,${Buffer.from(renderer.outputFiles[0].contents).toString('base64')}`);
await mkdir(output, { recursive: true });
await build({
  entryPoints: [fileURLToPath(new URL('./client.jsx', import.meta.url))],
  outfile: join(output, 'english.js'),
  bundle: true,
  minify: true,
});
await copyFile(new URL('./english.css', import.meta.url), join(output, 'english.css'));
await mkdir(join(output, 'assets'), { recursive: true });
for (const { image } of examples) {
  if (image) await copyFile(new URL(encodeURIComponent(image), assetDir), join(output, 'assets', image));
}
const html = template
  .replace('<!-- app -->', () => render(examples))
  .replace('<!-- examples -->', () => data);
await writeFile(join(output, 'index.html'), html);
await writeFile(join(output, 'examples.json'), `${json}\n`);
