// Checks pr-review-config.js and the check packs for mistakes the page would otherwise ignore silently.
// Run: node english/validate-pr-review-config.js
const fs = require('fs');
const path = require('path');
global.window = {};
require(path.join(__dirname, 'pr-review-config.js'));
const config = window.prReviewConfig;
const errors = [];
const fail = message => errors.push(message);

// Every pack file must exist on disk and be loaded by the page.
const html = fs.readFileSync(path.join(__dirname, 'pr-review.html'), 'utf8');
const packFiles = fs.readdirSync(path.join(__dirname, 'checks')).filter(file => file.endsWith('.js')).sort();
for (const file of packFiles) {
  if (!html.includes(`src="./checks/${file}"`)) fail(`pr-review.html does not load checks/${file}.`);
  require(path.join(__dirname, 'checks', file));
}
for (const [, src] of html.matchAll(/src="\.\/checks\/([^"]+)"/g)) {
  if (!packFiles.includes(src)) fail(`pr-review.html loads checks/${src}, which does not exist.`);
}
const packs = window.prReviewPacks || [];
const packIds = new Set();
for (const pack of packs) {
  if (packIds.has(pack.id)) fail(`Duplicate pack id: ${pack.id}`);
  packIds.add(pack.id);
  if (!pack.label || !config.review.layers[pack.layer]) fail(`Pack ${pack.id} needs a label and a known layer.`);
  if (!pack.alwaysOn && !pack.description) fail(`Optional pack ${pack.id} needs a description.`);
  for (const check of pack.groups.flatMap(group => group.checks)) {
    if (pack.requireReferences && (!Array.isArray(check.references) || !check.references.length)) {
      fail(`Check ${check.id} in pack ${pack.id} needs references.`);
    }
    if (check.references !== undefined) {
      if (!Array.isArray(check.references)) fail(`Check ${check.id} references must be an array.`);
      else for (const source of check.references) {
        if (typeof source?.label !== 'string' || !source.label.trim() || typeof source.url !== 'string') {
          fail(`Check ${check.id} has an invalid reference.`);
          continue;
        }
        try {
          const url = new URL(source.url);
          if (url.protocol !== 'https:' || url.username || url.password) fail(`Check ${check.id} reference must be HTTPS without credentials.`);
        } catch { fail(`Check ${check.id} has an invalid reference URL.`); }
      }
    }
    if (pack.requireDetails) {
      for (const field of ['why', 'how', 'badExample', 'goodExample']) {
        if (!check[field]) fail(`Check ${check.id} in pack ${pack.id} needs ${field}.`);
      }
    }
  }
}

const expected = config.expectedPacks;
if (!Array.isArray(expected) || expected.length !== packIds.size ||
    new Set(expected).size !== expected.length || expected.some(id => !packIds.has(id))) {
  fail('expectedPacks must match every loaded pack exactly once.');
}
const packOf = new Map(packs.flatMap(pack => pack.groups.flatMap(group => group.checks.map(check => [check.id, pack]))));
const groups = packs.flatMap(pack => pack.groups);
const ids = new Set();
for (const group of groups) {
  if (!group.label) fail('A check group has no label.');
  for (const check of group.checks) {
    for (const field of ['id', 'label', 'hint', 'text']) {
      if (typeof check[field] !== 'string' || !check[field].trim()) fail(`Check ${check.id || '(no id)'} has no ${field}.`);
    }
    if (ids.has(check.id)) fail(`Duplicate check id: ${check.id}`);
    ids.add(check.id);
  }
}

const { review, prompt } = config;
// Navigation metadata must classify every optional pack exactly once by ID.
const domains = review.domains || {};
const domainIds = new Set(Object.keys(domains));
if (!domainIds.size) fail('At least one review domain is required.');
for (const [id, domain] of Object.entries(domains)) {
  if (!/^[a-z][a-z0-9-]*$/.test(id) || typeof domain?.label !== 'string' || !domain.label.trim() ||
      typeof domain?.description !== 'string' || !domain.description.trim()) fail(`Invalid review domain: ${id}`);
}
const optionalPackIds = new Set(packs.filter(pack => !pack.alwaysOn).map(pack => pack.id));
const packDomains = review.packDomains || {};
for (const id of optionalPackIds) {
  if (!Object.hasOwn(packDomains, id)) fail(`Optional pack ${id} has no domain classification.`);
}
const usedDomains = new Set();
for (const [id, tags] of Object.entries(packDomains)) {
  if (!optionalPackIds.has(id)) fail(`Domain classification for unknown or always-on pack: ${id}`);
  if (!Array.isArray(tags) || !tags.length || new Set(tags).size !== tags.length ||
      tags.some(tag => !domainIds.has(tag))) fail(`Invalid domains for pack ${id}.`);
  else tags.forEach(tag => usedDomains.add(tag));
}
for (const id of domainIds) if (!usedDomains.has(id)) fail(`Review domain ${id} has no related pack.`);
const known = (where, id) => { if (!ids.has(id)) fail(`${where} refers to unknown check id: ${id}`); };
if (!review.goals[review.defaultGoal]) fail(`defaultGoal not found: ${review.defaultGoal}`);
if (!review.stages[review.defaultStage]) fail(`defaultStage not found: ${review.defaultStage}`);
if (!prompt.languages[prompt.defaultLanguage]) fail(`defaultLanguage not found: ${prompt.defaultLanguage}`);
if (!review.depths[review.defaultDepth]) fail(`defaultDepth not found: ${review.defaultDepth}`);
for (const [id, depth] of Object.entries(review.depths)) {
  if (!depth.label || !depth.hint || !depth.instruction || !Number.isInteger(depth.maxFindings)) fail(`Depth ${id} needs a label, a hint, an instruction, and maxFindings.`);
}
if (config.version !== 'dev') fail('version must stay "dev" in the repository; the deploy workflow replaces it with the commit.');
for (const group of groups) {
  for (const check of group.checks) {
    if (check.designText && !check.requiresDiff) fail(`Check ${check.id} has designText but is already available in design reviews.`);
  }
}
for (const [id, goal] of Object.entries(review.goals)) {
  if (!goal.label || !goal.instruction) fail(`Goal ${id} needs a label and an instruction.`);
  (goal.packs || []).forEach(packId => { if (!packIds.has(packId)) fail(`Goal ${id} refers to unknown pack: ${packId}`); });
  Object.keys(goal.stageInstructions || {}).forEach(stageId => { if (!review.stages[stageId]) fail(`Goal ${id} has an instruction for unknown stage: ${stageId}`); });
  (goal.recommended || []).forEach(checkId => known(`Goal ${id}`, checkId));
  if ((goal.recommended || []).length > review.maxRecommendedChecks) fail(`Goal ${id} recommends more than maxRecommendedChecks.`);
}
for (const [id, stage] of Object.entries(review.stages)) {
  if (!stage.label || !stage.instruction || typeof stage.hasDiff !== 'boolean') fail(`Stage ${id} needs a label, an instruction, and hasDiff.`);
}
const typeIds = new Set();
for (const type of review.changeTypes) {
  if (typeIds.has(type.id)) fail(`Duplicate change type id: ${type.id}`);
  typeIds.add(type.id);
  if (!type.checks.length) fail(`Change type ${type.id} selects no checks.`);
  if (type.pack && !packIds.has(type.pack)) fail(`Change type ${type.id} refers to unknown pack: ${type.pack}`);
  type.checks.forEach(checkId => known(`Change type ${type.id}`, checkId));
  (type.designChecks || []).forEach(checkId => known(`Change type ${type.id} (design)`, checkId));
  (type.technologyChecks || []).forEach(checkId => {
    known(`Change type ${type.id} (technology)`, checkId);
    if (packOf.get(checkId)?.layer !== 'technology') fail(`Technology check ${checkId} is not in a technology pack.`);
  });
  if (!type.pack) {
    for (const id of [...type.checks, ...(type.designChecks || [])]) {
      if (!packOf.get(id)?.alwaysOn) fail(`Common change type ${type.id} depends on optional check ${id}; use technologyChecks or a pack-specific type.`);
    }
  }
}

// Common recommendations must fit the budget; optional technology checks may trigger the UI warning.
const byId = new Map(groups.flatMap(group => group.checks).map(check => [check.id, check]));
for (const [stageId, stage] of Object.entries(review.stages)) {
  const available = id => byId.has(id) && (!byId.get(id).requiresDiff || stage.hasDiff || byId.get(id).designText);
  for (const [goalId, goal] of Object.entries(review.goals)) {
    for (const type of review.changeTypes) {
      const typeChecks = !stage.hasDiff && type.designChecks ? type.designChecks : type.checks;
      const count = new Set([...goal.recommended, ...typeChecks].filter(available)).size;
      if (count > review.maxRecommendedChecks) fail(`Goal ${goalId} with change type ${type.id} selects ${count} checks in stage ${stageId}.`);
    }
  }
}
for (const [id, language] of Object.entries(prompt.languages)) {
  if (!language.label || !language.instruction) fail(`Language ${id} needs a label and an instruction.`);
}

// Use the same relationship builder as the page after the metadata checks pass.
if (!html.includes('src="./review-graph.js"')) fail('pr-review.html does not load review-graph.js.');
if (!errors.length) {
  try { require('./review-graph.js')(config, packs); }
  catch (error) { fail('Invalid review graph: ' + error.message); }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`OK: ${ids.size} checks, ${Object.keys(review.goals).length} goals, ${review.changeTypes.length} change types.`);
