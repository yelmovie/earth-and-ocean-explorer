import test from 'node:test';
import assert from 'node:assert/strict';
import { labBench, snapLevel, heatFromTwist } from '../src/upgrade-lab.js';
import { freshState } from '../src/state.js';
import { stageGuide } from '../src/activity-flow.js';

const draft = more => ({ ...freshState().drafts[2], ...more });
const count = (html, text) => html.split(text).length - 1;

test('dragged water snaps to the 20, 40 and 60 mL marks', () => {
  assert.deepEqual([0, 14, 29.9, 30, 41, 52, 66, 90].map(snapLevel), [20, 20, 20, 40, 40, 60, 60, 60]);
});

test('the dial reads weak on the left and strong on the right', () => {
  assert.deepEqual([-75, -1, 0, 40].map(heatFromTwist), [1, 1, 2, 2]);
});

test('the setup bench keeps the four saved fields as keyboard range inputs', () => {
  const html = labBench(draft(), 'set');
  for (const [field, min, max, step, value] of [['fresh', 20, 60, 20, 40], ['sea', 20, 60, 20, 60], ['heatFresh', 1, 2, 1, 1], ['heatSea', 1, 2, 1, 2]])
    assert.match(html, new RegExp(`type="range" data-field="${field}" data-lab-drag="(level|dial)" aria-label="[^"]+" aria-valuetext="[^"]+" min="${min}" max="${max}" step="${step}" value="${value}"`));
  assert.equal(count(html, 'data-action="heat"'), 0);
  assert.equal(count(html, 'id="experiment-visual"'), 1);
});

test('each hot plate has its own dial that starts the heating', () => {
  const html = labBench(draft({ sea: 40, heatSea: 1 }), 'heat');
  assert.equal(count(html, '<button type="button" class="lab-dial" data-action="heat"'), 2);
  assert.equal(count(html, 'type="range"'), 0);
  assert.equal(count(html, 'lab-dry'), 0);
});

test('the heated bench shows the residue without writing the answer on it', () => {
  const html = labBench(draft({ sea: 40, heatSea: 1, heated: true, view: 'after' }), 'after');
  assert.equal(count(html, 'lab-station lab-fresh lab-dry'), 1);
  assert.equal(count(html, 'lab-station lab-sea lab-dry'), 1);
  // 돋보기 안: 육지의 물은 빈 유리 바닥, 바닷물은 흰 알갱이가 남은 바닥 그림(2026-12-25).
  assert.deepEqual([...html.matchAll(/class="lab-lens-dish" src="[^"]*\/(residue-[a-z]+)/g)].map(m => m[1]), ['residue-clear', 'residue-salt']);
  // 눈에 보이는 글자는 「가열 후」뿐이다. 관찰 설명은 화면 낭독용으로만 둔다.
  const visible = html.replace(/<p class="sr-only">[^<]*<\/p>/g, '').replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(visible, /흰|소금|남음|적게/);
  assert.equal(count(html, '<p class="sr-only">'), 2);
});

test('the lab guide tells how to handle the bench, not which value to pick', () => {
  const state = freshState(); state.route = 's2a';
  // 처음에는 조건을 다르게 해 봐도 된다. 다르게 끓여 본 뒤(tried)에야 맞추라고 말한다.
  assert.deepEqual(stageGuide(state), ['가열하면 무엇이 남을지 예상해요.', '[data-field="prediction"]']);
  state.drafts[2].tried = 'both';
  assert.deepEqual(stageGuide(state), ['그릇 속 물을 위아래로 끌어 두 물의 양을 같게 맞춰요.', '[data-field="sea"]']);
  state.drafts[2].sea = 40;
  assert.deepEqual(stageGuide(state), ['가열판 다이얼을 돌려 두 가열 세기도 같게 맞춰요.', '[data-field="heatSea"]']);
  Object.assign(state.drafts[2], { heatSea: 1, prediction: 'same', prepared: true }); state.route = 's2b';
  assert.deepEqual(stageGuide(state), ['가열판 다이얼을 돌려 두 그릇을 함께 가열해요.', '[data-action="heat"]']);
});

test('the bench marks matched amount and heat, and whether it has been heated', () => {
  assert.match(labBench(draft(), 'set'), /data-heated="false">/);
  assert.match(labBench(draft({ sea: 40 }), 'set'), /data-heated="false" data-same-level>/);
  assert.match(labBench(draft({ sea: 40, heatSea: 1, heated: true }), 'heat'), /data-heated="true" data-same-level data-same-heat>/);
});

// 2026-12-25 고도화 2: 조건을 다르게 끓여 본 학생과 처음부터 맞춘 학생이 모두 끝낼 수 있다.
test('a run with different conditions asks what to match and only a fair rerun completes the record', async () => {
  const { learning } = await import('../src/screens.js');
  const { baseStageValid } = await import('../src/state.js');
  const { labDiff, labQuestion } = await import('../src/upgrade-lab.js');
  const s = freshState(); s.route = 's2b';
  Object.assign(s.drafts[2], { prediction: 'same', prepared: true, heated: true, seenBefore: true, seenAfter: true, view: 'after' });
  assert.equal(labDiff(s.drafts[2]), 'both');
  let html = learning(s, 2, 'b');
  // 물음은 무엇이 달랐는지 말하지 않고, 그릇 아래 「가열 후」 자리에 처음 양과 세기를 보여 준다(2026-12-25 점검 1).
  assert.match(html, /바닷물이라서 그럴까요, 다른 까닭도 있을까요\?/);
  assert.doesNotMatch(html, /더 많이 넣어서|더 세게 가열해서|달라서 그럴까/);
  assert.equal((html.match(/가열 전 \d+ mL · (약하게|세게)/g) ?? []).length, 2);
  assert.match(html, /data-field="fix"/);
  assert.doesNotMatch(html, /data-field="residue"|lab-refit/);
  assert.deepEqual(stageGuide(s), ['두 그릇에서 무엇이 달랐는지 견주고, 같게 맞출 것을 골라요.', '[data-field="fix"]']);
  s.drafts[2].fix = 'amount';
  assert.doesNotMatch(learning(s, 2, 'b'), /lab-refit/);
  s.drafts[2].fix = 'both';
  assert.match(learning(s, 2, 'b'), /data-action="go" data-value="s2a"[^>]*>|class="primary lab-refit"/);
  // 다르게 끓인 채로는 답을 다 골라도 완료되지 않는다.
  Object.assign(s.drafts[2], { residue: 'sea', reason: 'dissolved' });
  assert.equal(baseStageValid(s, 2), false);
  // 같게 맞춰 다시 끓이면 완료된다.
  // 준비 화면으로 돌아가도 같게 맞추기 전에는 「관찰을 마쳤어요」가 아니라 맞추라는 안내가 나온다.
  s.drafts[2].tried = 'both'; s.route = 's2a';
  assert.match(stageGuide(s)[0], /같게 맞춰요/);
  Object.assign(s.drafts[2], { sea: 40, heatSea: 1 });
  assert.equal(stageGuide(s)[0], '관찰을 마쳤어요.');
  s.route = 's2b';
  assert.equal(baseStageValid(s, 2), true);
  const { evidenceFor } = await import('../src/state.js'), { recordDetail } = await import('../src/screens.js');
  s.evidence[2] = evidenceFor(s, 2);
  assert.match(recordDetail(s, 2), /처음엔 물의 양과 가열 세기를 다르게 해 봤다가 같게 맞춰 다시 했어/);
  assert.equal(labQuestion({ fresh: 40, sea: 60, heatFresh: 1, heatSea: 1 }), labQuestion({ fresh: 40, sea: 40, heatFresh: 1, heatSea: 2 }));
});
