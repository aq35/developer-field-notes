function loadReviewTool() {
  const loadError = document.getElementById('load-error');
  function showLoadError(message) {
    // Do not leave an unmounted form visible or usable on a partial load.
    document.getElementById('app').remove();
    loadError.textContent = message;
    loadError.hidden = false;
  }
  if (!window.Vue) {
    showLoadError('Vueを読み込めませんでした。ネット接続を確認して再読み込みしてください。');
    return;
  }

  if (!window.prReviewConfig || !window.prReviewPacks?.length) {
    showLoadError('レビュー観点を読み込めませんでした。pr-review-config.js と checks フォルダがHTMLと同じ場所にあるか確認してください。');
    return;
  }

  const expected = window.prReviewConfig.expectedPacks;
  const loaded = window.prReviewPacks.map(pack => pack.id);
  if (!Array.isArray(expected) || expected.length !== loaded.length ||
      new Set(loaded).size !== loaded.length || expected.some(id => !loaded.includes(id))) {
    showLoadError('レビュー観点の一部を読み込めませんでした。再読み込みしてください。');
    return;
  }
  mountReviewTool(window.prReviewConfig, window.prReviewPacks);
}

function mountReviewTool(config, packs) {
  const { computed, createApp, ref, watch } = Vue;
  const { targets, review, prompt: wording } = config;
  const targetGroups = Object.fromEntries(Object.entries(targets)
    .filter(([, option]) => option.checks)
    .map(([id, option]) => [id, { label: option.label + 'の観点', heading: option.heading, checks: option.checks }]));
  const targetOf = new Map(Object.entries(targetGroups)
    .flatMap(([id, group]) => group.checks.map(check => [check.id, id])));
  const allChecks = [...packs.flatMap(pack => pack.groups.flatMap(group => group.checks)),
    ...Object.values(targetGroups).flatMap(group => group.checks)];
  const packOf = new Map(packs.flatMap(pack => pack.groups.flatMap(group => group.checks.map(check => [check.id, pack.id]))));
  const optionalPacks = packs.filter(pack => !pack.alwaysOn);
  const packIds = new Set(optionalPacks.map(pack => pack.id));
  const packLayers = Object.entries(review.layers)
    .map(([id, label]) => ({ id, label, packs: optionalPacks.filter(pack => pack.layer === id) }))
    .filter(layer => layer.packs.length);
  const checkIds = new Set(allChecks.map(check => check.id));
  const typeIds = new Set(review.changeTypes.map(type => type.id));

  // Only selections go in the URL; PR links and free text stay on this page.
  function readSharedState() {
    const params = new URLSearchParams(location.hash.slice(1));
    const list = (name, allowed) => (params.get(name) || '').split(',').filter(id => allowed.has(id));
    const pick = (name, options, fallback) => Object.hasOwn(options, params.get(name) ?? '') ? params.get(name) : fallback;
    return {
      target: pick('target', targets, 'backend'),
      goal: pick('goal', review.goals, review.defaultGoal),
      stage: pick('stage', review.stages, review.defaultStage),
      depth: pick('depth', review.depths, review.defaultDepth),
      language: pick('lang', wording.languages, wording.defaultLanguage),
      changeTypes: list('types', typeIds),
      packs: params.has('packs') ? list('packs', packIds) : null,
      added: list('add', checkIds),
      removed: list('remove', checkIds),
      // URLs shared before add/remove existed list the full selection.
      legacyChecks: params.has('checks') ? list('checks', checkIds) : null
    };
  }

  createApp({
    setup() {
      const shared = readSharedState();
      const target = ref(shared.target);
      const goal = ref(shared.goal);
      const stage = ref(shared.stage);
      const depth = ref(shared.depth);
      const language = ref(shared.language);
      const changeTypes = ref(shared.changeTypes);
      // Optional check packs; a goal can require some, such as research for investigations.
      const enabledPacks = ref(shared.packs ?? optionalPacks.filter(pack => pack.defaultEnabled).map(pack => pack.id));
      const requiredPacks = computed(() => review.goals[goal.value].packs || []);
      function isRequiredPack(id) { return requiredPacks.value.includes(id); }
      function enableGoalPacks() {
        enabledPacks.value = [...new Set([...enabledPacks.value, ...(review.goals[goal.value].packs || [])])];
      }
      enableGoalPacks();
      watch(goal, enableGoalPacks);
      const conventions = ref('');
      // Manual choices are kept apart from the automatic ones, so changing the goal,
      // stage or change types never discards them.
      const added = ref(shared.added);
      const removed = ref(shared.removed);
      const url = ref('');
      const designUrl = ref('');
      const context = ref('');
      const previousFindings = ref('');
      const output = ref(null);
      const status = ref('');
      const notice = ref('');
      const maxChecks = review.maxRecommendedChecks;
      const isDesign = computed(() => !review.stages[stage.value].hasDiff);
      const maxFindings = computed(() => review.depths[depth.value].maxFindings);

      function isPackInTarget(packId) {
        if (target.value === 'backend') return true;
        return target.value === 'infrastructure' && (!packIds.has(packId) ||
          packId === 'research' || packId === 'aws' || packId.startsWith('aws-'));
      }

      function isPackEnabled(packId) {
        return isPackInTarget(packId) && (!packIds.has(packId) || enabledPacks.value.includes(packId));
      }

      function isAvailable(check) {
        if (targetOf.has(check.id)) return targetOf.get(check.id) === target.value;
        return isPackEnabled(packOf.get(check.id)) && (!check.requiresDiff || !isDesign.value || Boolean(check.designText));
      }

      const targetPackLayers = computed(() => packLayers
        .map(layer => ({ ...layer, packs: layer.packs.filter(pack => isPackInTarget(pack.id)) }))
        .filter(layer => layer.packs.length));
      const groups = computed(() => [
        ...[targetGroups[target.value]].filter(Boolean),
        ...packs.filter(pack => isPackEnabled(pack.id)).flatMap(pack => pack.groups)
      ]);
      const visibleTypes = computed(() => review.changeTypes.filter(type => isPackEnabled(type.pack)));

      function textFor(check) {
        return isDesign.value && check.designText ? check.designText : check.text;
      }

      function hintFor(check) {
        if (!isAvailable(check)) return '差分を見るレビュー段階で選べます';
        return isDesign.value && check.designText ? '設計レビューでは、設計で決めておくべき点を確認します' : check.hint;
      }

      function typeChecks(type) {
        const common = isDesign.value && type.designChecks ? type.designChecks : type.checks;
        return [...common, ...(type.technologyChecks || [])];
      }

      const automatic = computed(() => {
        const types = visibleTypes.value.filter(type => changeTypes.value.includes(type.id));
        return new Set([...review.goals[goal.value].recommended, ...types.flatMap(typeChecks)]);
      });

      if (shared.legacyChecks) {
        added.value = shared.legacyChecks.filter(id => !automatic.value.has(id));
        removed.value = [...automatic.value].filter(id => !shared.legacyChecks.includes(id));
      }

      const selectedIds = computed(() => new Set(
        allChecks
          .filter(check => isAvailable(check))
          .filter(check => (automatic.value.has(check.id) || added.value.includes(check.id)) && !removed.value.includes(check.id))
          .map(check => check.id)
      ));

      function isSelected(check) {
        return selectedIds.value.has(check.id);
      }

      function isAutomatic(check) {
        return automatic.value.has(check.id) && isAvailable(check);
      }

      function toggle(check, checked) {
        const id = check.id;
        added.value = added.value.filter(item => item !== id);
        removed.value = removed.value.filter(item => item !== id);
        if (checked && !automatic.value.has(id)) added.value.push(id);
        if (!checked && automatic.value.has(id)) removed.value.push(id);
        notice.value = '';
      }

      function resetToRecommended() {
        added.value = [];
        removed.value = [];
        notice.value = '手動で変えた選択を取り消し、おすすめの観点に戻しました。';
      }

      function clearSelection() {
        changeTypes.value = [];
        added.value = [];
        // Turn off the goal's recommendations, but let change types chosen afterwards add checks again.
        removed.value = [...review.goals[goal.value].recommended];
        notice.value = '';
      }

      const activeChecks = computed(() => allChecks.filter(isSelected));
      const tooMany = computed(() => activeChecks.value.length > maxChecks);

      function selectedChecks(group) {
        return group.checks.filter(isSelected);
      }

      function availableCount(group) {
        return group.checks.filter(isAvailable).length;
      }

      const shareHash = computed(() => {
        const params = new URLSearchParams({ target: target.value, goal: goal.value, stage: stage.value, depth: depth.value, lang: language.value, packs: enabledPacks.value.join(',') });
        if (changeTypes.value.length) params.set('types', changeTypes.value.join(','));
        if (added.value.length) params.set('add', added.value.join(','));
        if (removed.value.length) params.set('remove', removed.value.join(','));
        return '#' + params.toString().replaceAll('%2C', ',');
      });
      watch(shareHash, hash => history.replaceState(null, '', hash), { immediate: true });

      const prompt = computed(() => {
        const prUrl = url.value.trim();
        const designLink = designUrl.value.trim();
        const notes = context.value.trim();
        const sections = [prUrl ? wording.withPrUrl.replace('{url}', () => prUrl) : wording.withoutPrUrl];
        sections.push('Review area: ' + targets[target.value].heading);
        if (designLink) sections.push(wording.designUrlLabel + ': ' + designLink);
        if (notes) sections.push(wording.contextHeading + ':\n' + notes);
        const projectDocs = conventions.value.trim();
        if (projectDocs) sections.push(wording.conventionsHeading + ':\n' + projectDocs);
        const previous = previousFindings.value.trim();
        if (stage.value === 'rereview' && previous) sections.push(wording.previousFindingsHeading + ':\n' + previous);
        const currentGoal = review.goals[goal.value];
        const stageInstruction = currentGoal.stageInstructions?.[stage.value] ?? review.stages[stage.value].instruction;
        sections.push(currentGoal.instruction, stageInstruction, review.depths[depth.value].instruction);

        for (const group of groups.value) {
          const checks = selectedChecks(group);
          if (checks.length) {
            sections.push((group.heading || group.label) + ':\n' + checks.map(check => '- ' + textFor(check)).join('\n'));
          }
        }

        sections.push(...wording.instructions.map(text => text.replaceAll('{maxFindings}', maxFindings.value)));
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

      return {
        version: config.version, targets, target, review, wording, groups, targetPackLayers, enabledPacks, isRequiredPack, visibleTypes, conventions, goal, stage, depth, language, changeTypes,
        url, designUrl, context, previousFindings, output, status, notice, prompt, maxChecks, maxFindings,
        isAvailable, isSelected, isAutomatic, hintFor, toggle, selectedChecks, availableCount, activeChecks, tooMany,
        resetToRecommended, clearSelection, copyShareUrl, copyPrompt
      };
    }
  }).mount('#app');
}

// Settings are read once at startup, so reload when a shared URL is opened in an existing tab.
window.addEventListener('hashchange', () => location.reload());

loadReviewTool();
