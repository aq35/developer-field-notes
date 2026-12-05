import React, { useState } from 'react';
const normalize = (value) => value.normalize('NFKC').toLowerCase();
const initial = (english) => english.trim().match(/^[a-z]/i)?.[0].toUpperCase();
const inCategory = (tags, path) => path.every((tag, level) => tags[level] === tag);

function copyWithSelection(english) {
  const field = document.createElement('textarea');
  field.value = english;
  field.readOnly = true;
  field.style.cssText = 'position: fixed; inset: 0 auto auto 0; opacity: 0; font-size: 16px';
  const previousFocus = document.activeElement;
  document.body.append(field);
  try {
    field.focus({ preventScroll: true });
    field.select();
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

function Example({ example, announce }) {
  const [manualCopy, setManualCopy] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(example.english);
    } catch {
      if (!copyWithSelection(example.english)) {
        setManualCopy(true);
        announce('コピー欄から英文をコピーしてください。');
        return;
      }
    }
    setManualCopy(false);
    announce('英文をコピーしました。');
  }

  return (
    <article>
      <h2>{example.title}</h2>
      {example.categories.length > 0 && (
        <ul className="category-list" aria-label="例文のカテゴリ">
          {example.categories.map((category) => <li key={category}>{category}</li>)}
        </ul>
      )}
      <p>{example.description}</p>
      <p className="english-sentence" lang="en">{example.english}</p>
      {example.groups.length > 0 && (
        <ul className="pronunciation-groups" aria-label="英文と発音の目安">
          {example.groups.map(({ english, kana }, index) => (
            <li className="pronunciation-group" key={index}>
              <span lang="en">{english}</span>
              <strong lang="ja">（{kana}）</strong>
            </li>
          ))}
        </ul>
      )}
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
          alt={example.imageDescription ?? ''} loading="lazy" />
      )}
    </article>
  );
}

export function App({ examples }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState([]);
  const [letter, setLetter] = useState('');
  const [status, setStatus] = useState('');
  const letters = [...new Set(examples.map(({ english }) => initial(english)).filter(Boolean))].sort();
  const options = new Map();
  for (const { categories } of examples) {
    const next = categories[category.length];
    if (next && inCategory(categories, category)) options.set(next, (options.get(next) ?? 0) + 1);
  }
  const terms = normalize(query).trim().split(/\s+/);
  const matches = examples.filter(({ title, description, english, groups, categories: tags }) => {
    if (!inCategory(tags, category) || (letter && initial(english) !== letter)) return false;
    const kana = groups.map((group) => group.kana).join(' ');
    const text = normalize([title, description, english, kana, ...tags].join(' '));
    return terms.every((term) => text.includes(term));
  });

  return (
    <>
      <label htmlFor="query">{category.length ? `${category.join(' › ')} 内を検索` : 'キーワードで探す'}</label>
      <input
        id="query"
        type="search"
        placeholder="例：もう一度、could you、クッジュー"
        value={query}
        onChange={(event) => { setQuery(event.target.value); setStatus(''); }}
      />
      {(category.length > 0 || options.size > 0) && (
        <nav aria-label="カテゴリ">
          {category.length > 0 && (
            <div className="category-filter category-path">
              {['すべて', ...category].map((tag, index) => (
                <button type="button" key={index} aria-current={index === category.length ? 'true' : undefined}
                  onClick={() => { setCategory(category.slice(0, index)); setStatus(''); }}>{tag}</button>
              ))}
            </div>
          )}
          {options.size > 0 && (
            <fieldset className="category-filter">
              <legend>{category.length ? 'さらに絞り込む' : '使う場面'}</legend>
              {[...options].map(([tag, count]) => (
                <button type="button" key={tag} onClick={() => { setCategory([...category, tag]); setStatus(''); }}>
                  {tag} ({count})
                </button>
              ))}
            </fieldset>
          )}
        </nav>
      )}
      {letters.length > 0 && (
        <details className="letter-picker">
          <summary>頭文字で探す{letter ? `（${letter}）` : ''}</summary>
          <div className="letter-options">
            {letters.map((value) => (
              <button type="button" key={value} aria-pressed={value === letter}
                aria-label={`${value} から始まる英文`}
                onClick={() => { setLetter(value === letter ? '' : value); setStatus(''); }}>
                {value}
              </button>
            ))}
          </div>
        </details>
      )}
      {matches.length === 0 && (
        <div>
          <p>該当する英文が見つかりませんでした。</p>
          {(category.length > 0 || letter) && (
            <button type="button" onClick={() => { setCategory([]); setLetter(''); setStatus(''); }}>
              絞り込みを外して探す
            </button>
          )}
        </div>
      )}
      {matches.map((example) => <Example key={example.sourceUrl} example={example} announce={setStatus} />)}
      <p id="status" role="status">{status}</p>
    </>
  );
}
