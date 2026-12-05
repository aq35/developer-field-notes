// Browser tests for the PR review tool. Run: node --test english/tests/pr-review.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

// require() also finds a globally installed Playwright through NODE_PATH.
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const vueBundle = require.resolve('vue/dist/vue.global.prod.js');

const page = pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'pr-review.html')).href;
let browser;

before(async () => { browser = await chromium.launch(); });
after(async () => { await browser.close(); });

// Serve the exact pinned Vue bundle locally in tests; keep production CDN/SRI unchanged.
async function newTab() {
  const tab = await browser.newPage();
  await tab.route('https://cdn.jsdelivr.net/npm/vue@3.5.13/dist/vue.global.prod.js', route =>
    route.fulfill({ path: vueBundle, contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' } }));
  return tab;
}

async function open(hash = '') {
  const tab = await newTab();
  const errors = [];
  tab.on('pageerror', error => errors.push(error.message));
  await tab.goto(page + hash);
  await tab.locator('#output').waitFor();
  return {
    tab,
    errors,
    prompt: () => tab.locator('#output').inputValue(),
    count: async () => Number((await tab.locator('.count').textContent()).match(/\d+/)[0]),
    check: id => tab.locator(`input[type=checkbox][data-check="${id}"]`),
    type: label => tab.getByLabel(label, { exact: true }),
    hash: () => tab.evaluate(() => location.hash),
    pack: id => tab.locator(`input[type=checkbox][data-pack="${id}"]`),
    domain: id => tab.locator(`input[type=checkbox][data-domain="${id}"]`)
  };
}

test('starts with the recommended checks for a feature implementation review', async () => {
  const ui = await open();
  assert.equal(await ui.count(), 5);
  const prompt = await ui.prompt();
  assert.match(prompt, /Report up to 5 material findings/);
  assert.match(prompt, /report every high-severity finding even if that exceeds the limit/);
  assert.match(prompt, /Write the review in Japanese/);
  assert.deepEqual(ui.errors, []);
});

test('keeps manual choices when the goal or change types change', async () => {
  const ui = await open();
  await ui.check('cache').check();
  await ui.check('why').uncheck();
  await ui.tab.locator('#review-goal').selectOption('refactor');
  await ui.type('DBへの書き込み・更新処理').check();
  await ui.type('DBへの書き込み・更新処理').uncheck();
  assert.equal(await ui.check('cache').isChecked(), true);
  assert.equal(await ui.check('why').isChecked(), false);
  assert.equal(await ui.check('gorm-tx').isChecked(), false);
});

test('a change type adds its checks and removing it drops only those not needed elsewhere', async () => {
  const ui = await open();
  await ui.type('DBスキーマの変更（マイグレーション）').check();
  await ui.type('GraphQLのスキーマ・resolver').check();
  assert.equal(await ui.check('mysql-migration-unit').isChecked(), true);
  await ui.type('GraphQLのスキーマ・resolver').uncheck();
  assert.equal(await ui.check('graphql-schema').isChecked(), false);
  assert.equal(await ui.check('release-rollback').isChecked(), true);
});

test('design reviews disable diff-only checks and use design wording where it exists', async () => {
  const ui = await open('#stage=design&types=writes');
  assert.equal(await ui.check('gorm-writes').isDisabled(), true);
  assert.equal(await ui.check('gorm-tx').isChecked(), true);
  const prompt = await ui.prompt();
  assert.match(prompt, /design identifies which operations must succeed or fail together/);
  assert.doesNotMatch(prompt, /transaction handle rather than the outer DB handle/);
  assert.match(prompt, /There is no code diff or test result yet/);
});

test('review depth changes the instruction and the finding limit', async () => {
  const ui = await open('#depth=deep');
  assert.match(await ui.prompt(), /Report up to 8 material findings/);
  assert.match(await ui.prompt(), /Review in depth/);
  await ui.tab.locator('#review-depth').selectOption('quick');
  assert.match(await ui.prompt(), /Report up to 3 material findings/);
});

test('re-reviews include the previous findings', async () => {
  const ui = await open('#stage=rereview');
  await ui.tab.locator('#previous-findings').fill('1. Missing rollback on error.');
  const prompt = await ui.prompt();
  assert.match(prompt, /Previous review findings:\n1\. Missing rollback on error\./);
  assert.match(prompt, /For each finding under "Previous review findings"/);
});

test('the shared URL restores selections without PR links or free text', async () => {
  const ui = await open();
  await ui.tab.locator('#review-goal').selectOption('bugfix');
  await ui.type('キャッシュ').check();
  await ui.check('layering').check();
  await ui.check('why').uncheck();
  await ui.tab.locator('#pr-url').fill('https://github.com/example/private/pull/1');
  await ui.tab.locator('#context').fill('secret context');
  await ui.tab.locator('#conventions').fill('internal/AGENTS.md');
  const hash = await ui.hash();
  assert.doesNotMatch(hash, /example|secret|AGENTS/);

  const restored = await open(hash);
  assert.equal(await restored.tab.locator('#review-goal').inputValue(), 'bugfix');
  assert.equal(await restored.check('cache').isChecked(), true);
  assert.equal(await restored.check('layering').isChecked(), true);
  assert.equal(await restored.check('why').isChecked(), false);
  assert.equal(await restored.prompt(), await ui.prompt().then(text => text
    .replace('Please review this pull request: https://github.com/example/private/pull/1', 'Please review this change.')
    .replace(/\n\nContext from the author[^\n]*\nsecret context/, '')
    .replace(/\n\nProject conventions[^\n]*\ninternal\/AGENTS\.md/, '')));
});

test('older shared URLs that list every check still work', async () => {
  const ui = await open('#goal=feature&stage=implementation&checks=why,cache');
  assert.equal(await ui.count(), 2);
  assert.equal(await ui.check('cache').isChecked(), true);
  assert.equal(await ui.check('alignment').isChecked(), false);
});

test('unknown values in the URL are ignored', async () => {
  const ui = await open('#goal=nope&depth=huge&add=bogus,cache');
  assert.equal(await ui.tab.locator('#review-goal').inputValue(), 'feature');
  assert.equal(await ui.tab.locator('#review-depth').inputValue(), 'standard');
  assert.equal(await ui.count(), 6);
});

test('clearing everything still lets change types add checks', async () => {
  const ui = await open();
  await ui.tab.getByRole('button', { name: 'すべて解除' }).click();
  assert.equal(await ui.count(), 0);
  await ui.type('キャッシュ').check();
  assert.equal(await ui.count(), 1);
  await ui.tab.getByRole('button', { name: 'おすすめに戻す' }).click();
  assert.equal(await ui.count(), 6);
});

test('warns when too many checks are selected', async () => {
  const ui = await open();
  assert.equal(await ui.tab.locator('.warning').count(), 0);
  for (const label of ['DBへの書き込み・更新処理', '一覧・検索などの読み取り']) await ui.type(label).check();
  assert.ok(await ui.count() > 8);
  assert.equal(await ui.tab.locator('.warning').count(), 1);
});

test('optional packs show their checks and change types only when enabled', async () => {
  const ui = await open();
  assert.equal(await ui.check('dist-unknown-outcome').count(), 0);
  assert.equal(await ui.type('外部への副作用（決済・メール・機器の操作）').count(), 0);
  await ui.pack('distributed').check();
  await ui.type('外部への副作用（決済・メール・機器の操作）').check();
  assert.equal(await ui.check('dist-unknown-outcome').isChecked(), true);
  assert.match(await ui.prompt(), /Distributed systems:\n- Where the change triggers a side effect/);
  await ui.pack('distributed').uncheck();
  assert.doesNotMatch(await ui.prompt(), /Distributed systems/);
  await ui.pack('gorm').uncheck();
  assert.equal(await ui.check('gorm-tx').count(), 0);
  assert.match(await ui.hash(), /packs=go,mysql,graphql(&|$)/);
});

test('the research goal turns on the research pack and recommends its checks', async () => {
  const ui = await open();
  await ui.tab.locator('#review-goal').selectOption('research');
  assert.equal(await ui.pack('research').isChecked(), true);
  assert.equal(await ui.count(), 5);
  assert.match(await ui.prompt(), /review of a technical investigation/);
  assert.match(await ui.prompt(), /Investigation and experiments:/);
  await ui.tab.locator('#review-stage').selectOption('design');
  assert.match(await ui.prompt(), /Review the investigation plan or report/);
  assert.doesNotMatch(await ui.prompt(), /each acceptance criterion will be verified/);
});

test('project conventions go into the prompt ahead of the checks', async () => {
  const ui = await open();
  await ui.tab.locator('#conventions').fill('AGENTS.md');
  const prompt = await ui.prompt();
  assert.ok(prompt.indexOf('Project conventions and documents') < prompt.indexOf('Design and PR scope:'));
  assert.match(prompt, /respect approved decisions, but report concrete contradictions[^\n]*\):\nAGENTS\.md/);
});

test('checks with explanations show why and how to check them', async () => {
  const ui = await open('#packs=distributed&add=dist-ordering');
  const details = ui.check('dist-ordering').locator('xpath=ancestor::div[1]').locator('details.more');
  await details.locator('summary').click();
  assert.match(await details.textContent(), /古いバージョンのイベントは捨てる/);
});

test('common DB and resource checks remain when every technology pack is off', async () => {
  const ui = await open('#packs=&types=schema,writes,reads,resources');
  for (const id of ['db-migration', 'db-atomicity', 'db-read-cost', 'resource-lifecycle']) {
    assert.equal(await ui.check(id).isChecked(), true);
  }
  assert.equal(await ui.check('gorm-tx').count(), 0);
  assert.equal(await ui.type('GraphQLのスキーマ・resolver').count(), 0);
  await ui.tab.locator('#review-stage').selectOption('design');
  assert.equal(await ui.check('db-migration').isChecked(), true);
  assert.equal(await ui.check('db-atomicity').isChecked(), true);
});

test('research pack is required and shared settings reproduce the same prompt', async () => {
  const ui = await open('#goal=research&packs=');
  assert.equal(await ui.pack('research').isChecked(), true);
  assert.equal(await ui.pack('research').isDisabled(), true);
  const restored = await open(await ui.hash());
  assert.equal(await restored.prompt(), await ui.prompt());
  await ui.tab.locator('#review-goal').selectOption('feature');
  assert.equal(await ui.pack('research').isDisabled(), false);
});

test('missing a pack prevents a misleading partial review tool', async () => {
  const tab = await newTab();
  await tab.addInitScript(() => {
    const packs = [];
    packs.push = function(pack) {
      return pack.id === 'distributed' ? this.length : Array.prototype.push.call(this, pack);
    };
    window.prReviewPacks = packs;
  });
  await tab.goto(page);
  await tab.locator('#load-error').waitFor({ state: 'visible' });
  assert.match(await tab.locator('#load-error').textContent(), /一部を読み込めません/);
  assert.equal(await tab.locator('#output').isVisible(), false);
  await tab.close();
});

test('physical safety and material financial loss are high severity at every review depth', async () => {
  const ui = await open('#depth=quick&packs=');
  for (const depth of ['quick', 'standard', 'deep']) {
    await ui.tab.locator('#review-depth').selectOption(depth);
    const prompt = await ui.prompt();
    assert.match(prompt, /physical harm/);
    assert.match(prompt, /material financial loss/);
    assert.match(prompt, /report every high-severity finding even if that exceeds the limit/);
  }
});

test('AWS pack is opt-in and exposes relevant design and implementation checks', async () => {
  const ui = await open('#packs=&stage=design');
  assert.equal(await ui.pack('aws').isChecked(), false);
  assert.equal(await ui.check('aws-choice').count(), 0);
  await ui.pack('aws').check();
  await ui.type('AWS：サービス選定・構成変更').check();
  for (const id of ['aws-choice', 'aws-availability', 'aws-cost']) assert.equal(await ui.check(id).isChecked(), true);
  assert.match(await ui.prompt(), /AWS architecture and security/);
  await ui.tab.locator('#review-stage').selectOption('implementation');
  assert.equal(await ui.check('aws-choice').isChecked(), true);
  const restored = await open(await ui.hash());
  assert.equal(await restored.prompt(), await ui.prompt());
  await ui.pack('aws').uncheck();
  assert.doesNotMatch(await ui.prompt(), /AWS architecture and security/);
});

test('AWS evidence and CDK review do not treat synthesis as deployment verification', async () => {
  const ui = await open('#packs=aws&types=aws-cdk');
  assert.equal(await ui.check('aws-cdk-change').isChecked(), true);
  assert.equal(await ui.check('aws-cdk-evidence').isChecked(), true);
  assert.match(await ui.prompt(), /Do not equate successful synthesis with safe deployment/);
  const details = ui.check('aws-cdk-change').locator('xpath=ancestor::div[1]').locator('details.more');
  await details.locator('summary').click();
  assert.match(await details.textContent(), /論理ID/);
  const link = details.getByRole('link', {name:'CDKベストプラクティス'});
  assert.equal(await link.getAttribute('href'), 'https://docs.aws.amazon.com/cdk/v2/guide/best-practices.html');
  assert.doesNotMatch(await ui.prompt(), /公式資料・学習リンク/);
});

test('AWS connection review distinguishes client, backend and pinning evidence', async () => {
  const ui = await open('#packs=aws&types=aws-scale');
  assert.equal(await ui.check('aws-db-connections').isChecked(), true);
  assert.match(await ui.prompt(), /proxy client connections and proxy backend connections/);
  assert.match(await ui.prompt(), /do not infer active work or pinning from total connections alone/);
  assert.equal(await ui.count(), 8);
});

test('networking pack works independently of AWS and CDK', async () => {
  const ui = await open('#packs=aws-networking&types=aws-net-controls&stage=design');
  assert.equal(await ui.pack('aws').isChecked(), false);
  for (const id of ['aws-net-sg','aws-net-nacl','aws-net-routes']) {
    assert.equal(await ui.check(id).isChecked(), true);
  }
  const prompt = await ui.prompt();
  assert.match(prompt, /stateful response traffic/);
  assert.match(prompt, /both inbound and outbound directions/);
  assert.match(prompt, /longest-prefix matching/);
  assert.doesNotMatch(prompt, /AWS architecture and security/);
  await ui.tab.locator('#review-stage').selectOption('implementation');
  assert.equal(await ui.check('aws-net-routes').isChecked(), true);
  const restored = await open(await ui.hash());
  assert.equal(await restored.prompt(), await ui.prompt());
  await ui.pack('aws-networking').uncheck();
  assert.equal(await ui.check('aws-net-sg').count(), 0);
  assert.doesNotMatch(await ui.prompt(), /AWS networking:/);
});

test('networking checks include learning links and distinguish evidence layers', async () => {
  const ui = await open('#packs=aws-networking&types=aws-net-diagnosis');
  assert.match(await ui.prompt(), /ACCEPT does not prove application success/);
  assert.match(await ui.prompt(), /configuration analysis does not send traffic/);
  const details = ui.check('aws-net-diagnosis').locator('xpath=ancestor::div[1]').locator('details.more');
  await details.locator('summary').click();
  assert.equal(await details.getByRole('link',{name:'Reachability Analyzer'}).getAttribute('href'),
    'https://docs.aws.amazon.com/vpc/latest/userguide/reachability-analyzer.html');
});

test('security pack independently selects IAM evaluation and privilege checks', async () => {
  const ui = await open('#packs=aws-security&types=aws-sec-trust&stage=design');
  assert.equal(await ui.pack('aws').isChecked(), false);
  assert.equal(await ui.pack('aws-networking').isChecked(), false);
  for (const id of ['aws-sec-trust','aws-sec-evaluation','aws-sec-least-privilege']) {
    assert.equal(await ui.check(id).isChecked(), true);
  }
  assert.match(await ui.prompt(), /resource grants to users or sessions/);
  assert.match(await ui.prompt(), /matching environment claim alone is not proof/);
  await ui.tab.locator('#review-stage').selectOption('implementation');
  const restored = await open(await ui.hash());
  assert.equal(await restored.prompt(), await ui.prompt());
  await ui.pack('aws-security').uncheck();
  assert.equal(await ui.check('aws-sec-trust').count(), 0);
  assert.doesNotMatch(await ui.prompt(), /AWS security:/);
});

test('security distinguishes token validation, business authorization and workload identity', async () => {
  const ui = await open('#packs=aws-security&types=aws-sec-authorization');
  const prompt = await ui.prompt();
  assert.match(prompt, /offline JWT verification alone cannot detect all revoked tokens/);
  assert.match(prompt, /tenant or ownership boundary/);
  assert.match(prompt, /delegated identity and workload identity separately/);
  const details = ui.check('aws-sec-jwt').locator('xpath=ancestor::div[1]').locator('details.more');
  await details.locator('summary').click();
  assert.equal(await details.getByRole('link',{name:'Cognito JWTの検証'}).getAttribute('href'),
    'https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-tokens-verifying-a-jwt.html');
});

test('secret rotation review includes key access and running task behavior', async () => {
  const ui = await open('#packs=aws-security&types=aws-sec-secrets');
  for (const id of ['aws-sec-secrets','aws-sec-kms','aws-sec-least-privilege']) assert.equal(await ui.check(id).isChecked(), true);
  assert.match(await ui.prompt(), /startup-time environment injection from runtime retrieval/);
  assert.match(await ui.prompt(), /previous ciphertext and backup decryptability/);
  assert.equal(await ui.count(), 8);
});

test('database pack distinguishes pool ceilings, proxy connections and pinning', async () => {
  const ui = await open('#packs=aws-database&types=aws-db-connections&stage=design');
  assert.equal(await ui.pack('aws').isChecked(), false);
  assert.equal(await ui.pack('aws-compute').isChecked(), false);
  for (const id of ['aws-db-pool','aws-db-proxy','aws-db-capacity']) assert.equal(await ui.check(id).isChecked(), true);
  assert.match(await ui.prompt(), /never infer pinning from high total connections alone/);
  assert.match(await ui.prompt(), /deployment overlap, autoscaling, workers and migration tasks/);
  await ui.tab.locator('#review-stage').selectOption('implementation');
  assert.equal(await ui.check('aws-db-pool').isChecked(), true);
  const restored = await open(await ui.hash());
  assert.equal(await restored.prompt(), await ui.prompt());
});

test('DynamoDB design separates access patterns, index capacity and consistency', async () => {
  const ui = await open('#packs=aws-database&types=aws-db-dynamo-design');
  for (const id of ['aws-db-dynamo-keys','aws-db-dynamo-capacity','aws-db-dynamo-consistency']) assert.equal(await ui.check(id).isChecked(), true);
  assert.match(await ui.prompt(), /GSI supports strongly consistent reads/);
  assert.match(await ui.prompt(), /on-demand capacity removes hot partitions/);
  assert.match(await ui.prompt(), /TTL cleanup from immediate logical expiry/);
  assert.equal(await ui.count(), 8);
});

test('compute pack covers deployment overlap and graceful shutdown independently', async () => {
  const ui = await open('#packs=aws-compute&types=aws-compute-deployment');
  assert.equal(await ui.pack('aws-database').isChecked(), false);
  assert.match(await ui.prompt(), /percentage rounding/);
  assert.match(await ui.prompt(), /forced termination and duplicate processing/);
  const details = ui.check('aws-compute-deployment').locator('xpath=ancestor::div[1]').locator('details.more');
  await details.locator('summary').click();
  assert.equal(await details.getByRole('link',{name:'ECSローリングデプロイ'}).getAttribute('href'),
    'https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-type-ecs.html');
});

test('lambda concurrency and database checks can be combined without losing common checks', async () => {
  const ui = await open('#packs=aws-compute,aws-database&types=aws-compute-lambda-scale,aws-db-connections');
  assert.equal(await ui.check('aws-compute-lambda-concurrency').isChecked(), true);
  assert.equal(await ui.check('aws-db-proxy').isChecked(), true);
  assert.equal(await ui.check('why').isChecked(), true);
  assert.match(await ui.prompt(), /reserved versus provisioned concurrency/);
  assert.match(await ui.prompt(), /source-specific delivery/);
  await ui.pack('aws-database').uncheck();
  assert.equal(await ui.check('aws-db-proxy').count(), 0);
  assert.equal(await ui.check('aws-compute-lambda-concurrency').isChecked(), true);
});

test('messaging distinguishes visibility, ordering, and downstream backlog', async () => {
  const ui = await open('#packs=aws-messaging&types=aws-msg-sqs&stage=design');
  assert.equal(await ui.pack('aws-compute').isChecked(), false);
  for (const id of ['aws-msg-sqs-lifecycle','aws-msg-ordering','aws-msg-backlog']) assert.equal(await ui.check(id).isChecked(), true);
  assert.match(await ui.prompt(), /crash after commit but before delete/);
  assert.match(await ui.prompt(), /Do not claim end-to-end exactly-once/);
  await ui.tab.locator('#review-stage').selectOption('implementation');
  const restored = await open(await ui.hash());
  assert.equal(await restored.prompt(), await ui.prompt());
});

test('observability distinguishes missing signals and recovery evidence', async () => {
  const ui = await open('#packs=aws-observability&types=aws-obs-alarms');
  assert.equal(await ui.pack('aws-messaging').isChecked(), false);
  assert.match(await ui.prompt(), /INSUFFICIENT_DATA means healthy/);
  assert.match(await ui.prompt(), /business recovery/);
  const details = ui.check('aws-obs-alarms').locator('xpath=ancestor::div[1]').locator('details.more');
  await details.locator('summary').click();
  assert.equal(await details.getByRole('link',{name:'CloudWatch Alarmの欠損データ'}).getAttribute('href'),
    'https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/alarms-and-missing-data.html');
});

test('messaging and observability can be combined without losing common checks', async () => {
  const ui = await open('#packs=aws-messaging,aws-observability&types=aws-msg-dlq,aws-obs-diagnosis');
  assert.equal(await ui.check('aws-msg-dlq').isChecked(), true);
  assert.equal(await ui.check('aws-obs-causality').isChecked(), true);
  assert.equal(await ui.check('why').isChecked(), true);
  assert.match(await ui.prompt(), /target delivery failure from consumer processing failure/);
  assert.match(await ui.prompt(), /competing hypotheses/);
  await ui.pack('aws-messaging').uncheck();
  assert.equal(await ui.check('aws-msg-dlq').count(), 0);
  assert.equal(await ui.check('aws-obs-causality').isChecked(), true);
});

test('domains filter pack discovery without changing the review prompt or common checks', async () => {
  const ui = await open('#packs=go,aws-database&types=aws-db-connections&add=go-context');
  const original = await ui.prompt();
  await ui.domain('infrastructure').check();
  assert.equal(await ui.pack('aws-networking').count(), 1);
  assert.equal(await ui.pack('aws-database').count(), 1);
  assert.equal(await ui.pack('gorm').count(), 0);
  assert.equal(await ui.tab.locator('#outside-packs').locator('[data-pack=go]').count(), 1);
  assert.equal(await ui.check('go-context').isChecked(), true);
  assert.equal(await ui.check('why').isChecked(), true);
  assert.equal(await ui.prompt(), original);
  await ui.domain('database').check();
  assert.equal(await ui.pack('aws-database').count(), 1);
  assert.equal(await ui.pack('gorm').count(), 1);
  assert.equal(await ui.prompt(), original);
  const restored = await open(await ui.hash());
  assert.equal(await restored.domain('infrastructure').isChecked(), true);
  assert.equal(await restored.domain('database').isChecked(), true);
  assert.equal(await restored.prompt(), original);
  await ui.tab.getByRole('button', {name:'全領域を表示'}).click();
  assert.equal(await ui.tab.locator('#outside-packs').count(), 0);
  assert.equal(await ui.pack('go').count(), 1);
  assert.equal(await ui.prompt(), original);
});

test('disabling outside packs is explicit and preserves goal-required packs and manual selections', async () => {
  const ui = await open('#goal=research&packs=go,aws-database&domains=infrastructure&add=go-context');
  assert.equal(await ui.tab.locator('#outside-packs').locator('[data-pack=research]').count(), 1);
  assert.equal(await ui.pack('research').isDisabled(), true);
  assert.equal(await ui.check('go-context').isChecked(), true);
  await ui.tab.getByRole('button', {name:'対象外の任意パックを解除'}).click();
  assert.equal(await ui.pack('go').count(), 0);
  assert.equal(await ui.check('go-context').count(), 0);
  assert.equal(await ui.pack('research').isChecked(), true);
  assert.equal(await ui.pack('aws-database').isChecked(), true);
  assert.equal(await ui.tab.getByRole('button', {name:'対象外の任意パックを解除'}).isDisabled(), true);
  await ui.domain('backend').check();
  await ui.pack('go').check();
  assert.equal(await ui.check('go-context').isChecked(), true);
});

test('legacy and invalid domain URLs preserve existing scope', async () => {
  const legacy = await open('#packs=aws-database&types=aws-db-connections');
  const invalid = await open('#packs=aws-database&types=aws-db-connections&domains=unknown,constructor');
  assert.equal(await invalid.prompt(), await legacy.prompt());
  assert.equal(await invalid.tab.locator('[data-domain]:checked').count(), 0);
  assert.equal(await invalid.pack('aws-networking').count(), 1);
  assert.equal(await invalid.pack('aws-database').isChecked(), true);
});

test('frontend and edge filters disclose dedicated pack gaps and never duplicate shared packs', async () => {
  const ui = await open('#packs=&domains=frontend,edge,distributed');
  assert.equal(await ui.pack('graphql').count(), 1);
  assert.equal(await ui.pack('distributed').count(), 1);
  assert.equal(await ui.pack('aws-messaging').count(), 1);
  assert.match(await ui.tab.locator('[data-domain=frontend]').locator('xpath=..').textContent(), /専用パックは今後追加/);
  assert.match(await ui.tab.locator('[data-domain=edge]').locator('xpath=..').textContent(), /専用パックは今後追加/);
  assert.equal(await ui.count(), 5);
});

test('graph explorer navigates from an inactive check to its pack, domains and source without changing review scope', async () => {
  const ui = await open('#packs=&domains=frontend');
  const original = await ui.prompt();
  const hash = await ui.hash();
  const explorer = ui.tab.locator('#graph-explorer');
  await explorer.locator('summary').click();
  await ui.tab.locator('#graph-search').fill('aws-db-proxy');
  await explorer.locator('#graph-results [data-graph-node="check:aws-db-proxy"]').click();
  const current = explorer.locator('#graph-current');
  assert.match(await current.locator('#graph-current-title').textContent(), /RDS Proxy/);
  assert.ok(await current.locator('[data-graph-node="change:aws-db-connections"]').count());
  const source = current.locator('button[data-graph-node^="source:"]').first();
  await source.click();
  assert.equal(await current.getByRole('link',{name:'公式資料を開く'}).count(), 1);
  assert.ok(await current.locator('[data-graph-node="check:aws-db-proxy"]').count());
  await current.getByRole('button',{name:'探索を1つ戻る'}).click();
  await current.locator('[data-graph-node="pack:aws-database"]').click();
  assert.equal(await current.locator('[data-graph-node="domain:infrastructure"]').count(), 1);
  assert.equal(await current.locator('[data-graph-node="domain:database"]').count(), 1);
  assert.equal(await ui.check('aws-db-proxy').count(), 0);
  assert.equal(await ui.prompt(), original);
  assert.equal(await ui.hash(), hash);
  assert.deepEqual(ui.errors, []);
});

test('missing relationship script fails closed rather than mounting an incomplete page', async () => {
  const tab = await newTab();
  await tab.route('**/review-graph.js', route => route.abort());
  await tab.goto(page);
  await tab.locator('#load-error').waitFor({state:'visible'});
  assert.match(await tab.locator('#load-error').textContent(), /関係を読み込めません/);
  assert.equal(await tab.locator('#app').count(), 0);
  await tab.close();
});

test('learning case exploration exposes assumptions, competing hypotheses, mitigation and verification without changing the prompt', async () => {
  const ui = await open('#packs=&domains=frontend');
  const original = await ui.prompt();
  const hash = await ui.hash();
  const explorer = ui.tab.locator('#graph-explorer');
  await explorer.locator('summary').click();
  await explorer.getByRole('button', {name:'障害事例を探す'}).click();
  await explorer.locator('#graph-results [data-graph-node="case:proxy-connections"]').click();
  const current = explorer.locator('#graph-current');
  assert.match(await current.locator('#graph-evidence-status').textContent(), /仮想事例・未検証/);
  assert.match(await current.textContent(), /前提条件/);
  await current.locator('[data-graph-node="cause:proxy-connections"]').click();
  assert.match(await current.textContent(), /未特定/);
  await current.locator('[data-graph-node="mitigation:proxy-connections"]').click();
  await current.locator('[data-graph-node="verification:proxy-connections"]').click();
  assert.match(await current.textContent(), /期待する結果・判定基準（未実測）/);
  assert.match(await current.textContent(), /反証・検出能力の確認/);
  await current.getByRole('button', {name:'元の障害事例'}).click();
  await current.locator('[data-graph-node="principle:evidence-scope"]').click();
  assert.ok(await current.locator('[data-graph-node="check:aws-obs-causality"]').count());
  assert.equal(await ui.prompt(), original);
  assert.equal(await ui.hash(), hash);
  assert.deepEqual(ui.errors, []);
});
