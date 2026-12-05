function loadReviewTool() {
  const loadError = document.getElementById('load-error');
  if (!window.Vue) {
    loadError.textContent = 'Vueを読み込めませんでした。ネット接続を確認して再読み込みしてください。';
    loadError.hidden = false;
    return;
  }

  if (!window.prReviewConfig) {
    loadError.textContent = 'レビュー観点を読み込めませんでした。pr-review-config.js がHTMLと同じフォルダにあるか確認してください。';
    loadError.hidden = false;
    return;
  }

  mountReviewTool(window.prReviewConfig);
}

function mountReviewTool(config) {
  const { computed, createApp, ref, watch } = Vue;
  const { design, implementation, review, prompt: wording } = config;
  const groups = [design, ...implementation];
  const allChecks = groups.flatMap(group => group.checks);

  createApp({
    setup() {
      const goal = ref(review.defaultGoal);
      const stage = ref(review.defaultStage);
      const url = ref('');
      const designUrl = ref('');
      const context = ref('');
      const selected = ref(allChecks.filter(check => check.defaultSelected).map(check => check.id));
      const output = ref(null);
      const status = ref('');

      function selectedChecks(group) {
        return group.checks.filter(check => selected.value.includes(check.id));
      }

      function isPartiallySelected(group) {
        const count = selectedChecks(group).length;
        return count > 0 && count < group.checks.length;
      }

      function setGroupSelection(group, checked) {
        const ids = group.checks.map(check => check.id);
        selected.value = checked
          ? [...new Set([...selected.value, ...ids])]
          : selected.value.filter(id => !ids.includes(id));
      }

      function selectAll() {
        selected.value = allChecks.map(check => check.id);
      }

      function clearSelection() {
        selected.value = [];
      }

      const prompt = computed(() => {
        const prUrl = url.value.trim();
        const designLink = designUrl.value.trim();
        const notes = context.value.trim();
        const sections = [prUrl ? wording.withPrUrl.replace('{url}', () => prUrl) : wording.withoutPrUrl];
        if (designLink) sections.push(wording.designUrlLabel + ': ' + designLink);
        if (notes) sections.push(wording.contextHeading + ':\n' + notes);
        sections.push(review.goals[goal.value].instruction, review.stages[stage.value].instruction);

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

      return { review, goal, stage, design, implementation, allChecks, maxFindings: wording.maxFindings, selectedChecks, isPartiallySelected, setGroupSelection, selectAll, clearSelection, url, designUrl, context, selected, output, status, prompt, copyPrompt };
    }
  }).mount('#app');
}

loadReviewTool();
