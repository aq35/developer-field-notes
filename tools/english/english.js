const query = document.querySelector('#query');
const examples = [...document.querySelectorAll('#examples article')];
const empty = document.querySelector('#empty');
const status = document.querySelector('#status');
const normalize = (value) => value.normalize('NFKC').toLowerCase();

function filterExamples() {
  const terms = normalize(query.value).trim().split(/\s+/);
  for (const example of examples) {
    const text = normalize(example.querySelector('h2').textContent
      + ' ' + example.querySelector('p').textContent
      + ' ' + example.querySelector('pre').textContent);
    example.hidden = !terms.every((term) => text.includes(term));
  }
  empty.hidden = examples.some((example) => !example.hidden);
}

query.addEventListener('input', filterExamples);
filterExamples();

let statusTimer;
for (const example of examples) {
  const button = example.querySelector('button');
  const phrase = example.querySelector('pre');
  button.addEventListener('click', async () => {
    clearTimeout(statusTimer);
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(phrase.textContent);
      status.textContent = '英文をコピーしました。';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(phrase);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = '英文を選択しました。キーボードなどでコピーしてください。';
    }
    statusTimer = setTimeout(() => { status.textContent = ''; }, 4500);
  });
}
