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
  const checkIds = new Set(allChecks.map(check => check.id));
  const typeIds = new Set(review.changeTypes.map(type => type.id));

  // Only selections go in the URL; PR links and free text stay on this page.
  function readSharedState() {
    const params = new URLSearchParams(location.hash.slice(1));
    const list = (name, allowed) => (params.get(name) || '').split(',').filter(id => allowed.has(id));
    const pick = (name, options, fallback) => Object.hasOwn(options, params.get(name) ?? '') ? params.get(name) : fallback;
    return {
      goal: pick('goal', review.goals, review.defaultGoal),
      stage: pick('stage', review.stages, review.defaultStage),
      language: pick('lang', wording.languages, wording.defaultLanguage),
      changeTypes: list('types', typeIds),
      checks: params.has('checks') ? list('checks', checkIds) : null
    };
  }

  createApp({
    setup() {
      const shared = readSharedState();
      const goal = ref(shared.goal);
      const stage = ref(shared.stage);
      const language = ref(shared.language);
      const previousFindings = ref('');
      const url = ref('');
      const designUrl = ref('');
      const context = ref('');
      const changeTypes = ref(shared.changeTypes);
      const selected = ref([]);
      const output = ref(null);
      const status = ref('');
      const notice = ref('');
      const maxChecks = review.maxRecommendedChecks;

      function isAvailable(check) {
        return !check.requiresDiff || review.stages[stage.value].hasDiff;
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
      if (shared.checks) {
        selected.value = shared.checks;
      } else {
        applyRecommendation('');
      }

      const shareHash = computed(() => {
        const params = new URLSearchParams({ goal: goal.value, stage: stage.value, lang: language.value });
        if (changeTypes.value.length) params.set('types', changeTypes.value.join(','));
        params.set('checks', allChecks.filter(check => selected.value.includes(check.id)).map(check => check.id).join(','));
        return '#' + params.toString().replaceAll('%2C', ',');
      });
      watch(shareHash, hash => history.replaceState(null, '', hash), { immediate: true });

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
        const previous = previousFindings.value.trim();
        if (stage.value === 'rereview' && previous) sections.push(wording.previousFindingsHeading + ':\n' + previous);
        sections.push(review.goals[goal.value].instruction, review.stages[stage.value].instruction);

        for (const group of groups) {
          const checks = selectedChecks(group);
          if (checks.length) {
            sections.push((group.heading || group.label) + ':\n' + checks.map(check => '- ' + check.text).join('\n'));
          }
        }

        sections.push(...wording.instructions.map(text => text.replaceAll('{maxFindings}', wording.maxFindings)));
        sections.push(wording.languages[language.value].instruction);
        return sections.join('\n\n');
      });

      watch(prompt, () => { status.value = ''; });

      async function copyShareUrl() {
        try {
          await navigator.clipboard.writeText(location.href);
          notice.value = 'この設定のURLをコピーしました。PRのURLや入力した文章は含まれません。';
        } catch {
          notice.value = 'コピーできませんでした。アドレスバーのURLをそのまま共有できます。';
        }
      }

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

      return { review, wording, goal, stage, language, previousFindings, copyShareUrl, design, implementation, maxFindings: wording.maxFindings, maxChecks, isAvailable, selectedChecks, availableCount, activeChecks, tooMany, clearSelection, applyRecommendation, url, designUrl, context, changeTypes, selected, output, status, notice, prompt, copyPrompt };
    }
  }).mount('#app');
}

// Settings are read once at startup, so reload when a shared URL is opened in an existing tab.
window.addEventListener('hashchange', () => location.reload());

loadReviewTool();
