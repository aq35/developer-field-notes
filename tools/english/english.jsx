import React, { useState } from 'react';
const normalize = (value) => value.normalize('NFKC').toLowerCase();

function Example({ example, announce }) {
  const [manualCopy, setManualCopy] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(example.english);
      setManualCopy(false);
      announce('英文をコピーしました。');
    } catch {
      setManualCopy(true);
      announce('コピー欄の英文を選択してコピーしてください。');
    }
  }

  return (
    <article>
      <h2>{example.title}</h2>
      <p>{example.description}</p>
      {example.groups.length ? (
        <ul className="pronunciation-groups" aria-label="英文と発音の目安">
          {example.groups.map(({ english, kana }, index) => (
            <li className="pronunciation-group" key={index}>
              <span lang="en">{english}</span>
              <strong lang="ja">{kana}</strong>
            </li>
          ))}
        </ul>
      ) : <pre lang="en">{example.english}</pre>}
      <div className="actions">
        <button type="button" onClick={copy}>英文をコピー</button>
        <a href={example.sourceUrl}>元のノート</a>
      </div>
      {manualCopy && (
        <textarea aria-label="コピー用の英文" readOnly value={example.english}
          autoFocus onFocus={(event) => event.currentTarget.select()} />
      )}
      {example.image && (
        <img className="example-image" src={`./assets/${encodeURIComponent(example.image)}`}
          alt={`${example.title}の補足画像`} loading="lazy" />
      )}
    </article>
  );
}

export function App({ examples }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const terms = normalize(query).trim().split(/\s+/);
  const matches = examples.filter(({ title, description, english, groups }) => {
    const kana = groups.map((group) => group.kana).join(' ');
    const text = normalize([title, description, english, kana].join(' '));
    return terms.every((term) => text.includes(term));
  });

  return (
    <>
      <label htmlFor="query">場面やキーワードで探す</label>
      <input
        id="query"
        type="search"
        placeholder="例：再レビュー、compatibility、クッジュー"
        value={query}
        onChange={(event) => { setQuery(event.target.value); setStatus(''); }}
      />
      {matches.length === 0 && <p>該当する英文が見つかりませんでした。</p>}
      {matches.map((example) => <Example key={example.sourceUrl} example={example} announce={setStatus} />)}
      <p id="status" role="status">{status}</p>
    </>
  );
}
