async function loadReviewTool() {
  const loadError = document.getElementById('load-error');
  if (!window.Vue) {
    loadError.textContent = 'Vueを読み込めませんでした。ネット接続を確認して再読み込みしてください。';
    loadError.hidden = false;
    return;
  }

  if (location.protocol === 'file:') {
    loadError.textContent = 'レビュー観点のJSONを読み込むには、リポジトリのルートで python3 -m http.server 8000 --bind 127.0.0.1 を実行し、http://127.0.0.1:8000/english/pr-review.html を開いてください。';
    loadError.hidden = false;
    return;
  }

  try {
    const response = await fetch('./pr-review.json');
    if (!response.ok) throw new Error('HTTP ' + response.status);
    mountReviewTool(await response.json());
  } catch (error) {
    console.error('Failed to load PR review configuration', error);
    loadError.textContent = 'pr-review.json を読み込めませんでした。ファイルの場所とJSONの構文を確認してください。';
    loadError.hidden = false;
  }
}

function mountReviewTool(config) {
  const { computed, createApp, ref, watch } = Vue;
  const { design, implementation, prompt: wording } = config;
  const groups = [design, ...implementation];

  createApp({
    setup() {
      const url = ref('');
      const designUrl = ref('');
      const context = ref('');
      const selected = ref(groups.flatMap(group =>
        group.checks.filter(check => check.defaultSelected).map(check => check.id)
      ));
      const output = ref(null);
      const status = ref('');

      function selectedChecks(group) {
        return group.checks.filter(check => selected.value.includes(check.id));
      }

      const prompt = computed(() => {
        const prUrl = url.value.trim();
        const designLink = designUrl.value.trim();
        const notes = context.value.trim();
        const sections = [prUrl ? wording.withPrUrl.replace('{url}', () => prUrl) : wording.withoutPrUrl];
        if (designLink) sections.push(wording.designUrlLabel + ': ' + designLink);
        if (notes) sections.push(wording.contextHeading + ':\n' + notes);

        for (const group of groups) {
          const checks = selectedChecks(group);
          if (checks.length) {
            sections.push((group.heading || group.label) + ':\n' + checks.map(check => '- ' + check.text).join('\n'));
          }
        }

        sections.push(...wording.instructions.map(text => text.replaceAll('{maxFindings}', wording.maxFindings)));
        return sections.join('\n\n');
      });

      watch(prompt, () => { status.value = ''; });

      async function copyPrompt() {
        try {
          await navigator.clipboard.writeText(prompt.value);
          status.value = 'コピーしました。';
        } catch {
          output.value.focus();
          output.value.select();
          status.value = '英文を選択しました。⌘C または Ctrl+C でコピーできます。';
        }
      }

      return { design, implementation, maxFindings: wording.maxFindings, selectedChecks, url, designUrl, context, selected, output, status, prompt, copyPrompt };
    }
  }).mount('#app');
}

loadReviewTool();
