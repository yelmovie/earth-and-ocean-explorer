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
  // 눈에 보이는 글자는 「가열 후」뿐이다. 관찰 설명은 화면 낭독용으로만 둔다.
  const visible = html.replace(/<p class="sr-only">[^<]*<\/p>/g, '').replace(/<[^>]+>/g, ' ');
  assert.doesNotMatch(visible, /흰|소금|남음|적게/);
  assert.equal(count(html, '<p class="sr-only">'), 2);
});

test('the lab guide tells how to handle the bench, not which value to pick', () => {
  const state = freshState(); state.route = 's2a';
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
