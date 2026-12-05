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
      const changeTypes = ref([]);
      const selected = ref([]);
      const output = ref(null);
      const status = ref('');
      const notice = ref('');
      const maxChecks = review.maxRecommendedChecks;

      function isAvailable(check) {
        return !check.stages || check.stages.includes(stage.value);
      }

      function checksForChangeTypes(typeIds) {
        return review.changeTypes.filter(type => typeIds.includes(type.id)).flatMap(type => type.checks);
      }

      function recommendedIds() {
        const ids = new Set([...review.goals[goal.value].recommended, ...checksForChangeTypes(changeTypes.value)]);
        return allChecks.filter(check => ids.has(check.id) && isAvailable(check)).map(check => check.id);
      }

      function applyRecommendation(message) {
        selected.value = recommendedIds();
        notice.value = message;
      }

      // A change type adds its checks; unchecking removes only those no other selection still needs.
      watch(changeTypes, (now, before) => {
        const added = checksForChangeTypes(now.filter(id => !before.includes(id)));
        const keep = new Set([...review.goals[goal.value].recommended, ...checksForChangeTypes(now)]);
        const removed = checksForChangeTypes(before.filter(id => !now.includes(id))).filter(id => !keep.has(id));
        const available = new Set(allChecks.filter(isAvailable).map(check => check.id));
        selected.value = [...new Set([...selected.value, ...added.filter(id => available.has(id))])]
          .filter(id => !removed.includes(id));
        notice.value = '';
      });

      watch([goal, stage], () => applyRecommendation('目的と段階に合わせて、おすすめの観点を選び直しました。'));
      applyRecommendation('');

      const activeChecks = computed(() => allChecks.filter(check => isAvailable(check) && selected.value.includes(check.id)));
      const tooMany = computed(() => activeChecks.value.length > maxChecks);

      function selectedChecks(group) {
        return group.checks.filter(check => isAvailable(check) && selected.value.includes(check.id));
      }

      function availableCount(group) {
        return group.checks.filter(isAvailable).length;
      }

      function clearSelection() {
        selected.value = [];
        changeTypes.value = [];
        notice.value = '';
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

      return { review, goal, stage, design, implementation, maxFindings: wording.maxFindings, maxChecks, isAvailable, selectedChecks, availableCount, activeChecks, tooMany, clearSelection, applyRecommendation, url, designUrl, context, changeTypes, selected, output, status, notice, prompt, copyPrompt };
    }
  }).mount('#app');
}

loadReviewTool();
