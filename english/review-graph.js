// Build a typed, in-memory relationship index from the existing configuration.
// No GraphQL server, network request, or second copy of check definitions is needed.
(function () {
  const kindLabels = {
    domain: '領域', pack: 'パック', check: 'レビュー観点',
    change: '変更種別', goal: 'レビュー目的', source: '公式資料',
    principle: '設計原則', case: '障害事例', cause: '原因・仮説', mitigation: '対策', verification: '検証方法'
  };
  const relationLabels = {
    'domain-pack': ['関連パック', '関連領域'],
    'pack-check': ['収録観点', '所属パック'],
    'change-pack': ['対象パック', '変更種別'],
    'change-check': ['関連観点（全段階）', '関連する変更種別（全段階）'],
    'goal-pack': ['必須パック', 'このパックが必須の目的'],
    'goal-check': ['おすすめ観点', 'この観点をおすすめする目的'],
    'check-source': ['参考資料', 'この資料を参照する観点'],
    'principle-check': ['関連レビュー観点', '背景の設計原則'],
    'case-principle': ['関連設計原則', '学習用障害事例'],
    'case-check': ['関連レビュー観点', '学習用障害事例'],
    'case-cause': ['原因・仮説', '対象の障害事例'],
    'cause-mitigation': ['対策候補', '対象の原因・仮説'],
    'mitigation-verification': ['検証方法', '検証対象の対策']
  };
  const key = (kind, id) => kind + ':' + id;

  function createReviewGraph(config, packs) {
    const { review } = config;
    const nodes = new Map();
    const adjacency = new Map();
    const edgeKeys = new Set();
    function add(kind, id, label, details = {}) {
      const k = key(kind, id);
      if (nodes.has(k)) throw new Error('Duplicate graph node: ' + k);
      nodes.set(k, { ...details, key: k, kind, id, label, kindLabel: kindLabels[kind] });
      adjacency.set(k, []);
      return k;
    }
    function link(relation, from, to) {
      if (!nodes.has(from) || !nodes.has(to)) throw new Error('Missing graph endpoint: ' + from + ' -> ' + to);
      // A repeated URL or recommendation must not create a second edge.
      const signature = JSON.stringify([relation, from, to]);
      if (edgeKeys.has(signature)) return;
      edgeKeys.add(signature);
      adjacency.get(from).push({ relation, direction: 'out', target: to, label: relationLabels[relation][0] });
      adjacency.get(to).push({ relation, direction: 'in', target: from, label: relationLabels[relation][1] });
    }
    const allChecks = packs.flatMap(pack => pack.groups.flatMap(group => group.checks));
    const changeById = new Map(review.changeTypes.map(change => [change.id, change]));
    function recommendationsForChange(id, isDesign) {
      const change = changeById.get(id);
      if (!change) return [];
      const common = isDesign && change.designChecks ? change.designChecks : change.checks;
      return [...new Set([...common, ...(change.technologyChecks || [])])];
    }
    for (const [id, domain] of Object.entries(review.domains)) {
      add('domain', id, domain.label, { description: domain.description });
    }
    for (const pack of packs) {
      add('pack', pack.id, pack.label, { description: pack.description || '全領域で利用できる共通の観点', alwaysOn: Boolean(pack.alwaysOn) });
      for (const group of pack.groups) {
        for (const check of group.checks) {
          add('check', check.id, check.label, {
            description: check.hint, why: check.why, how: check.how,
            badExample: check.badExample, goodExample: check.goodExample, instruction: check.text
          });
          link('pack-check', key('pack', pack.id), key('check', check.id));
          for (const source of check.references || []) {
            const url = new URL(source.url);
            if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Unsafe source URL');
            // The exact authored URL is the identity; fragments and query parameters are preserved.
            const k = key('source', source.url);
            if (!nodes.has(k)) add('source', source.url, source.label, { url: source.url, aliases: [source.label] });
            else if (!nodes.get(k).aliases.includes(source.label)) nodes.get(k).aliases.push(source.label);
            link('check-source', key('check', check.id), k);
          }
        }
      }
    }
    for (const [packId, domainIds] of Object.entries(review.packDomains)) {
      for (const domainId of domainIds) link('domain-pack', key('domain', domainId), key('pack', packId));
    }
    for (const change of review.changeTypes) {
      add('change', change.id, change.label);
      if (change.pack) link('change-pack', key('change', change.id), key('pack', change.pack));
      const related = new Set([...recommendationsForChange(change.id, false), ...recommendationsForChange(change.id, true)]);
      for (const id of related) link('change-check', key('change', change.id), key('check', id));
    }
    for (const [id, goal] of Object.entries(review.goals)) {
      add('goal', id, goal.label);
      for (const packId of goal.packs || []) link('goal-pack', key('goal', id), key('pack', packId));
      for (const checkId of goal.recommended || []) link('goal-check', key('goal', id), key('check', checkId));
    }

    // Learning scenarios are explicitly illustrative, not reports of actual incidents.
    // Cause, mitigation and verification identities are case-scoped, not inferred from similar labels.
    const knowledge = config.knowledge;
    if (!knowledge || !Array.isArray(knowledge.principles) || !knowledge.principles.length ||
        !Array.isArray(knowledge.cases) || !knowledge.cases.length) throw new Error('Missing learning knowledge');
    function requireText(object, fields, context) {
      for (const field of fields) {
        if (typeof object?.[field] !== 'string' || !object[field].trim()) throw new Error('Invalid learning ' + context + ': ' + field);
      }
    }
    function requireIds(object, field, context) {
      const ids = object[field];
      if (!Array.isArray(ids) || !ids.length || new Set(ids).size !== ids.length ||
          ids.some(id => typeof id !== 'string' || !id.trim())) throw new Error('Invalid learning ' + context + ': ' + field);
    }
    for (const principle of knowledge.principles) {
      requireText(principle, ['id', 'label', 'description'], 'principle');
      requireIds(principle, 'checks', principle.id);
      const from = add('principle', principle.id, principle.label, { description: principle.description });
      for (const id of principle.checks) link('principle-check', from, key('check', id));
    }
    for (const item of knowledge.cases) {
      requireText(item, ['id', 'label', 'description', 'assumptions'], 'case');
      requireIds(item, 'principles', item.id);
      requireIds(item, 'checks', item.id);
      // This initial dataset intentionally contains only hypothetical scenarios.
      if (item.status !== 'illustrative') throw new Error('Unsupported case evidence status: ' + item.id);
      requireText(item.cause, ['label', 'description'], item.id + ' cause');
      requireText(item.mitigation, ['label', 'description'], item.id + ' mitigation');
      requireText(item.verification, ['label', 'description', 'expected', 'negative'], item.id + ' verification');
      const context = { evidenceStatus: '仮想事例・未検証', caseId: item.id };
      const from = add('case', item.id, item.label, { ...context, description: item.description, assumptions: item.assumptions });
      for (const id of item.principles) link('case-principle', from, key('principle', id));
      for (const id of item.checks) link('case-check', from, key('check', id));
      const cause = add('cause', item.id, item.cause.label, { ...context, description: item.cause.description });
      const mitigation = add('mitigation', item.id, item.mitigation.label, { ...context, description: item.mitigation.description });
      const verification = add('verification', item.id, item.verification.label, {
        ...context, description: item.verification.description, expected: item.verification.expected, negative: item.verification.negative
      });
      link('case-cause', from, cause);
      link('cause-mitigation', cause, mitigation);
      link('mitigation-verification', mitigation, verification);
    }

    function node(k) { return nodes.get(k); }
    function neighbors(k) {
      return (adjacency.get(k) || []).map(edge => ({ ...edge, node: nodes.get(edge.target) }));
    }
    function related(k, relation, direction) {
      return neighbors(k).filter(edge => edge.relation === relation && edge.direction === direction).map(edge => edge.node);
    }
    function domainsForPack(id) { return related(key('pack', id), 'domain-pack', 'in'); }
    function packsForDomain(id) { return related(key('domain', id), 'domain-pack', 'out'); }
    function packForCheck(id) { return related(key('check', id), 'pack-check', 'in')[0]; }
    function search(query) {
      const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
      if (!words.length) return [...nodes.values()].filter(n => n.kind === 'domain');
      return [...nodes.values()].filter(n => {
        const haystack = [n.label, n.id, n.kindLabel, n.description, n.evidenceStatus, ...(n.aliases || [])].filter(Boolean).join(' ').toLowerCase();
        return words.every(word => haystack.includes(word));
      });
    }
    return {
      allChecks, node, neighbors, search, domainsForPack, packsForDomain, packForCheck, recommendationsForChange,
      size: nodes.size, edgeCount: edgeKeys.size
    };
  }

  if (typeof module === 'object' && module.exports) module.exports = createReviewGraph;
  else window.createReviewGraph = createReviewGraph;
})();
