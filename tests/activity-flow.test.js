import test from 'node:test';
import assert from 'node:assert/strict';
import { activityReady, stageGuide, predictAsk, setPrediction, stageRecap } from '../src/activity-flow.js';
import { freshState } from '../src/state.js';
import { sites, terrains, creatures, AREA_GRID } from '../src/data.js';

function observed(n) {
  const state = freshState();
  state.route = `s${n}a`;
  const draft = state.drafts[n];
  if (n === 1) Object.assign(draft, { samples: ['asia', 'pacific', 'africa'], atmosphere: true });
  if (n === 2) Object.assign(draft, { fresh: 40, sea: 40, heatFresh: 1, heatSea: 1, prediction: 'same', prepared: true });
  if (n === 3) draft.photos = terrains.map(terrain => terrain.id);
  if (n === 4) Object.assign(draft, { a: 0, b: 3 });
  if (n === 5) {
    draft.found = creatures.map(creature => creature.id);
    draft.features = Object.fromEntries(creatures.map(creature => [creature.id, creature.feature]));
  }
  return state;
}

function explained(n) {
  const state = observed(n);
  state.route = `s${n}b`;
  const draft = state.drafts[n];
  if (n === 1) {
    draft.cells = [...AREA_GRID.cells].flatMap((kind, i) => kind === 'L' ? [String(i)] : []);
    draft.conclusion = 'sea';
    draft.areaReason = 'twice';
  }
  if (n === 2) Object.assign(draft, { heated: true, seenBefore: true, seenAfter: true, residue: 'sea', reason: 'dissolved' });
  if (n === 3) {
    draft.pins = Object.fromEntries(terrains.map(terrain => [terrain.id, { x: 50, y: 50 }]));
    draft.features = Object.fromEntries(terrains.map(terrain => [terrain.id, terrain.feature]));
    draft.compare = 'through';
  }
  if (n === 4) Object.assign(draft, { markers: ['pole', 'rock'], direction: 'up', concept: 'in' });
  if (n === 5) Object.assign(draft, { value: 'habitat', action: 'observe' });
  return state;
}

test('each unstarted observation identifies an action before allowing next', () => {
  for (let n = 1; n <= 5; n++) {
    const state = freshState();
    state.route = `s${n}a`;
    assert.equal(activityReady(state), false);
    assert.notEqual(stageGuide(state)[1], '.mission-footer > .primary');
  }
});

test('three varied globe observations plus atmosphere unlock comparison without requiring six', () => {
  const state = observed(1);
  assert.equal(activityReady(state), true);
  assert.equal(stageGuide(state)[1], '.mission-footer > .primary');
  state.drafts[1].atmosphere = false;
  assert.equal(activityReady(state), false);
  assert.equal(stageGuide(state)[1], '[data-action="atmosphere"]');
  state.drafts[1].atmosphere = true;
  state.drafts[1].samples = ['asia', 'africa', 'australia'];
  assert.equal(activityReady(state), false);
  assert.match(stageGuide(state)[0], /바다의 \+/);
  state.drafts[1].samples = ['pacific', 'atlantic', 'indian'];
  assert.match(stageGuide(state)[0], /육지의 \+/);
});

test('lab readiness accepts both predictions and never writes preparation or an answer', () => {
  const state = observed(2);
  state.drafts[2].prepared = false;
  const before = JSON.stringify(state);
  assert.equal(activityReady(state), true);
  assert.equal(JSON.stringify(state), before);
  state.drafts[2].prediction = 'different';
  assert.equal(activityReady(state), true);
  state.drafts[2].prediction = '';
  assert.equal(activityReady(state), false);
  assert.match(stageGuide(state)[0], /예상/);
  assert.equal(stageGuide(state)[1], '[data-field="prediction"]');
  state.drafts[2].prediction = 'same';
  state.drafts[2].sea = 60;
  assert.equal(activityReady(state), false);
});

test('all five observation and explanation gates expose their completed action', () => {
  for (let n = 1; n <= 5; n++) {
    assert.equal(activityReady(observed(n)), true, `chapter ${n} observation`);
    const state = explained(n), before = JSON.stringify(state);
    assert.equal(activityReady(state), true, `chapter ${n} explanation`);
    assert.equal(stageGuide(state)[1], '.mission-footer > .primary');
    assert.equal(JSON.stringify(state), before, 'guidance is derived and does not save progress');
  }
});

test('wrong explanations remain submittable without a different label or answer hint', () => {
  const wrong = { 1: ['conclusion', 'land'], 2: ['reason', 'created'], 3: ['compare', 'same'], 4: ['concept', 'out'], 5: ['action', 'collect'] };
  for (let n = 1; n <= 5; n++) {
    const state = explained(n), guide = stageGuide(state);
    const [field, value] = wrong[n];
    state.drafts[n][field] = value;
    assert.equal(activityReady(state), true, `wrong answer in chapter ${n} can be checked`);
    assert.deepEqual(stageGuide(state), guide, 'correctness is not disclosed before the learner confirms');
  }
});

test('missing explanation input keeps the next action and requirement specific', () => {
  const missing = { 1: 'conclusion', 2: 'reason', 3: 'compare', 4: 'concept', 5: 'action' };
  for (let n = 1; n <= 5; n++) {
    const state = explained(n);
    state.drafts[n][missing[n]] = '';
    assert.equal(activityReady(state), false);
    assert.equal(stageGuide(state)[1], `[data-field="${missing[n]}"]`);
  }
  const lab = explained(2);
  lab.drafts[2].seenBefore = false;
  assert.equal(activityReady(lab), false);
  assert.equal(stageGuide(lab)[1], '[data-action="experiment-view"][data-value="before"]');
});

test('the area comparison asks for the data first and then the reason, without disclosing either answer', () => {
  const state = explained(1);
  state.drafts[1].areaReason = '';
  assert.equal(activityReady(state), false);
  assert.equal(stageGuide(state)[1], '[data-field="areaReason"]');
  state.drafts[1].areaReason = 'count';
  assert.equal(activityReady(state), true, 'a wrong reason can still be checked');
  assert.equal(stageGuide(state)[1], '.mission-footer > .primary');
  // A chapter completed before the reason question existed stays submittable.
  state.drafts[1].areaReason = '';
  state.completed.push(1);
  assert.equal(activityReady(state), true);
});

test('practice explanations return to observation and unrelated routes stay outside the flow', () => {
  const state = freshState();
  state.route = 's5b';
  assert.equal(activityReady(state), false);
  assert.equal(stageGuide(state)[1], '[data-action="go"][data-value="s5a"]');
  for (const route of ['home', 'link', 's1c', 's1d']) {
    state.route = route;
    assert.equal(activityReady(state), false);
  }
});

test('an older unfinished tide draft that crosses a turn returns to observation', () => {
  const state = explained(4);
  state.drafts[4].b = 4;
  assert.equal(activityReady(state), false);
  assert.equal(stageGuide(state)[1], '[data-action="go"][data-value="s4a"]');
  assert.match(stageGuide(state)[0], /높아지기만 하거나 낮아지기만/);
  state.route = 's4a';
  assert.equal(activityReady(state), false);
});


test('coast retry guidance stays with the misclassified photo instead of pointing to another terrain',()=>{
 const state=observed(3);state.route='s3b';
 state.drafts[3].pins.sand={x:40,y:60};
 state.drafts[3].features.sand=terrains.find(t=>t.id==='cliff').feature;
 assert.equal(stageGuide(state)[1],'[data-field="features.sand"]');
 assert.match(stageGuide(state)[0],/모래사장 사진에 알맞은 특징/);
 assert.deepEqual(state.drafts[3].pins.sand,{x:40,y:60});
});

// 2026-12-01: 틀린 횟수에 따라 도움이 달라지고, 어느 물음이 어긋났는지에 맞춰 말한다. 정답 보기의 글은 말하지 않는다.
test('base-stage, feature and link mistakes get three different steps of help', async () => {
  const { stageMistake, featureMistake, linkMistake } = await import('../src/activity-flow.js');
  const { freshState } = await import('../src/state.js');
  const { finalCases, chapters } = await import('../src/data.js');
  const s = freshState();
  Object.assign(s.drafts[2], { residue: 'same', reason: 'created' });
  Object.assign(s.drafts[4], { a: 0, b: 3, direction: 'down', concept: 'out' });
  Object.assign(s.drafts[5], { value: 'empty', action: 'collect' });
  for (const n of [2, 3, 4, 5]) {
    const lines = [1, 2, 3].map(tries => stageMistake(s, n, tries));
    assert.equal(new Set(lines).size, 3, `stage ${n} help changes each time`);
    assert.equal(stageMistake(s, n, 9), lines[2], 'later misses keep the last step');
  }
  assert.match(stageMistake(s, 2, 1), /가열 후 보기/);
  s.drafts[2].residue = 'sea';
  assert.match(stageMistake(s, 2, 1), /가열 전 보기/, 'help follows the question that is still wrong');
  assert.match(stageMistake(s, 4, 3), /A 06:00보다 B 12:00에 바위가 더 많이 잠겼어요/);
  s.drafts[4].direction = 'up';
  assert.doesNotMatch(stageMistake(s, 4, 3), /밀물|썰물/, 'the concept name is left for the learner');
  // 1장 비교: 칸 → 어느 쪽이 넓은지 → 몇 배인지 순서로, 아직 틀린 곳에 맞춰 말한다. 정답 보기의 글은 말하지 않는다.
  const { AREA_GRID } = await import('../src/data.js');
  const land = [...AREA_GRID.cells].flatMap((k, i) => k === 'L' ? [String(i)] : []);
  Object.assign(s.drafts[1], { cells: land.slice(1), conclusion: 'land', areaReason: 'same' });
  assert.match(stageMistake(s, 1, 1), /지도를 다시 봐요/); assert.match(stageMistake(s, 1, 2), /테두리가 생긴 칸 1개/);
  s.drafts[1].cells = land;
  assert.match(stageMistake(s, 1, 1), /어느 쪽이 더 많나요/); assert.match(stageMistake(s, 1, 2), /바다는 40칸, 육지는 10칸/);
  s.drafts[1].conclusion = 'sea';
  assert.match(stageMistake(s, 1, 2), /육지 10칸을 두 번 더하면 20칸/);
  for (const tries of [1, 2]) assert.doesNotMatch(stageMistake(s, 1, tries), /두 배보다 많아|바다가 육지보다 넓어/);
  for (const id of ['crab', 'skipper', 'reed']) assert.equal(new Set([1, 2, 3].map(t => featureMistake(id, t))).size, 3);
  const c = finalCases[0];
  assert.match(linkMistake(0, c.stage, (c.answer + 1) % 3, 2), /조사 기록은 잘 골랐어요/);
  assert.match(linkMistake(0, c.stage % 5 + 1, c.answer, 2), /이유는 좋아요/);
  assert.ok(linkMistake(0, c.stage % 5 + 1, c.answer, 3).includes(chapters[c.stage - 1].title));
  for (const tries of [1, 2, 3]) assert.ok(!linkMistake(0, c.stage, (c.answer + 1) % 3, tries).includes(c.reasons[c.answer]));
});

test('prediction is asked once before the first action in chapters 1, 3, 4 and echoed in the recap', () => {
  const state = freshState();
  state.route = 's1b';
  assert.ok(predictAsk(state), 'asked before painting');
  assert.equal(setPrediction(state, 'nope'), false);
  assert.ok(setPrediction(state, 'land'));
  assert.equal(predictAsk(state), null, 'asked only once');
  state.drafts[1].cells = [...AREA_GRID.cells].flatMap((k, i) => k === 'L' ? [String(i)] : []);
  assert.match(stageRecap(state, 1), /^내 예상은 「육지」였어\. 칠해 보니 바다 \d+칸/);
  state.route = 's3a'; state.drafts[3].photos = ['sand'];
  assert.equal(predictAsk(state), null, 'not asked once the learner has started');
  state.route = 's2a';
  assert.equal(predictAsk(state), null, 'chapter 2 keeps its own prediction');
});
