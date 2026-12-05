const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const createReviewGraph = require('../review-graph.js');

global.window = {};
require('../pr-review-config.js');
for (const file of fs.readdirSync(path.join(__dirname, '../checks')).filter(file => file.endsWith('.js'))) {
  require('../checks/' + file);
}
const config = window.prReviewConfig;
const packs = window.prReviewPacks;
const graph = createReviewGraph(config, packs);

test('every domain membership has the inverse edge and all checks retain one owning pack', () => {
  for (const [packId, domains] of Object.entries(config.review.packDomains)) {
    assert.deepEqual(graph.domainsForPack(packId).map(n => n.id), domains);
    for (const id of domains) assert.ok(graph.packsForDomain(id).some(n => n.id === packId));
  }
  for (const pack of packs) for (const group of pack.groups) for (const check of group.checks) {
    assert.equal(graph.packForCheck(check.id).id, pack.id);
    assert.equal(graph.neighbors('check:' + check.id).filter(e => e.relation === 'pack-check').length, 1);
  }
  assert.equal(graph.allChecks.length, packs.flatMap(p => p.groups.flatMap(g => g.checks)).length);
});

test('typed keys distinguish change and check IDs and preserve stage-specific recommendations', () => {
  assert.equal(graph.node('check:aws-db-selection').kind, 'check');
  assert.equal(graph.node('change:aws-db-selection').kind, 'change');
  for (const change of config.review.changeTypes) for (const design of [false, true]) {
    const expected = [...new Set([...(design && change.designChecks ? change.designChecks : change.checks), ...(change.technologyChecks || [])])];
    assert.deepEqual(graph.recommendationsForChange(change.id, design), expected);
    for (const id of expected) {
      assert.ok(graph.neighbors('change:' + change.id).some(e => e.target === 'check:' + id && e.relation === 'change-check'));
      assert.ok(graph.neighbors('check:' + id).some(e => e.target === 'change:' + change.id && e.relation === 'change-check'));
    }
  }
});

test('sources share exact URL nodes and every link is reciprocal', () => {
  const url = 'https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html';
  const source = graph.node('source:' + url);
  assert.ok(source);
  const related = graph.neighbors(source.key);
  assert.ok(related.length > 1);
  assert.equal(new Set(related.map(e => e.target)).size, related.length);
  for (const edge of related) assert.ok(graph.neighbors(edge.target).some(e => e.target === source.key && e.direction === 'out'));
  assert.ok(graph.search('RDS Proxy').some(n => n.key === 'check:aws-db-proxy'));
  assert.deepEqual(graph.search('').map(n => n.kind), Object.keys(config.review.domains).map(() => 'domain'));
});

test('missing endpoints and duplicate check identities fail instead of silently losing data', () => {
  const bad = structuredClone(config);
  bad.review.changeTypes[0].checks.push('unknown-check');
  assert.throws(() => createReviewGraph(bad, packs), /Missing graph endpoint/);
  const duplicate = structuredClone(packs);
  duplicate[0].groups[0].checks.push(duplicate[0].groups[0].checks[0]);
  assert.throws(() => createReviewGraph(config, duplicate), /Duplicate graph node/);
});

test('reference identity preserves fragments and deduplicates repeated references', () => {
  const sample = structuredClone(packs);
  const check = sample[0].groups[0].checks[0];
  check.references = [
    {label:'A',url:'https://example.com/doc#one'},
    {label:'Alias A',url:'https://example.com/doc#one'},
    {label:'B',url:'https://example.com/doc#two'}
  ];
  const g = createReviewGraph(config, sample);
  assert.equal(g.neighbors('check:' + check.id).filter(e => e.relation === 'check-source').length, 2);
  assert.ok(g.search('Alias A').some(n => n.key === 'source:https://example.com/doc#one'));
  check.references = [{label:'Unsafe',url:'javascript:alert(1)'}];
  assert.throws(() => createReviewGraph(config, sample), /Unsafe source URL/);
});

test('learning cases link to existing checks and principles and have explicit hypothesis-to-verification chains', () => {
  for (const item of config.knowledge.cases) {
    const root = graph.node('case:' + item.id);
    assert.equal(root.evidenceStatus, '仮想事例・未検証');
    assert.ok(root.assumptions);
    for (const id of item.principles) assert.ok(graph.neighbors('principle:' + id).some(e => e.target === root.key));
    for (const id of item.checks) assert.ok(graph.neighbors('check:' + id).some(e => e.target === root.key));
    const cause = graph.neighbors(root.key).find(e => e.relation === 'case-cause').node;
    const mitigation = graph.neighbors(cause.key).find(e => e.relation === 'cause-mitigation').node;
    const verification = graph.neighbors(mitigation.key).find(e => e.relation === 'mitigation-verification').node;
    for (const n of [cause, mitigation, verification]) {
      assert.equal(n.caseId, item.id);
      assert.equal(n.evidenceStatus, root.evidenceStatus);
    }
    assert.ok(verification.expected && verification.negative);
    assert.ok(graph.neighbors(verification.key).some(e => e.target === mitigation.key));
  }
  assert.ok(graph.neighbors('check:aws-db-proxy').some(e => e.target === 'case:proxy-connections'));
  assert.ok(graph.search('障害事例').some(n => n.key === 'case:proxy-connections'));
});

test('learning graph rejects unknown references, unmarked evidence and incomplete verification', () => {
  const badRef = structuredClone(config);
  badRef.knowledge.cases[0].checks.push('unknown-check');
  assert.throws(() => createReviewGraph(badRef, packs), /Missing graph endpoint/);
  const badStatus = structuredClone(config);
  badStatus.knowledge.cases[0].status = 'verified';
  assert.throws(() => createReviewGraph(badStatus, packs), /Unsupported case evidence status/);
  const badVerification = structuredClone(config);
  delete badVerification.knowledge.cases[0].verification.negative;
  assert.throws(() => createReviewGraph(badVerification, packs), /Invalid learning.*negative/);
  const duplicate = structuredClone(config);
  duplicate.knowledge.cases.push(duplicate.knowledge.cases[0]);
  assert.throws(() => createReviewGraph(duplicate, packs), /Duplicate graph node/);
});
