// Checks pr-review-config.js for mistakes the page would otherwise ignore silently.
// Run: node english/validate-pr-review-config.js
const path = require('path');
global.window = {};
require(path.join(__dirname, 'pr-review-config.js'));
const config = window.prReviewConfig;
const errors = [];
const fail = message => errors.push(message);

const groups = [config.design, ...config.implementation];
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
  type.checks.forEach(checkId => known(`Change type ${type.id}`, checkId));
  (type.designChecks || []).forEach(checkId => known(`Change type ${type.id} (design)`, checkId));
}

// Choosing a goal and one change type should never exceed the recommended number of checks.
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

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`OK: ${ids.size} checks, ${Object.keys(review.goals).length} goals, ${review.changeTypes.length} change types.`);
