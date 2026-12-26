// 2026-12-26 「개념을 몰라도 지나가는 곳」 막기: 틀리면 보기가 잠기고, 정해진 그림이나 기록을 다시 봐야 열린다. 잠금은 저장하지 않는다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { learning, link, areaLooks } from '../src/screens.js';
import { freshState } from '../src/state.js';
import { terrains, creatures, finalCases } from '../src/data.js';

const off = (html, attr) => (html.match(new RegExp(`${attr}[^>]*disabled>`, 'g')) ?? []).length;

test('chapter 3: a wrong feature locks the four choices until that photo is pressed again', () => {
  const s = freshState();
  Object.assign(s.drafts[3], { photos: terrains.map(t => t.id), pins: { sand: { x: 40, y: 60 } }, features: { sand: terrains.find(t => t.id === 'cliff').feature } });
  const open = learning(s, 3, 'b'), locked = learning(s, 3, 'b', { coastLock: 'sand' });
  assert.equal(off(open, 'data-field="features.sand"'), 0);
  assert.doesNotMatch(open, /coast-look/);
  assert.equal(off(locked, 'data-field="features.sand" data-value="[^"]+" aria-pressed="false"'), 4);
  assert.match(locked, /<button type="button" class="photo-image look-again" data-action="coast-look" data-value="sand" data-hint="[^"]+"/);
});

test('chapter 5 observation: a wrong feature locks the choices until the lens is pressed again', () => {
  const s = freshState();
  Object.assign(s.drafts[5], { selected: 'crab', features: { crab: creatures.find(c => c.id === 'reed').feature }, found: [] });
  const review = { traceGuess: { crab: 'crab' } };
  const open = learning(s, 5, 'a', review), locked = learning(s, 5, 'a', { ...review, traceLock: 'crab' });
  assert.equal(off(open, 'data-action="observe-feature"'), 0);
  assert.equal(off(locked, 'data-action="observe-feature"'), 3);
  assert.match(locked, /class="survey-lens on-trace look-again" data-hint="[^"]+"[^>]*data-action="creature" data-value="crab"/);
  assert.doesNotMatch(learning(s, 5, 'a', { ...review, traceLock: 'reed' }), /look-again/, 'a lock on another creature does not lock this one');
});

test('chapter 2 comparison: a wrong answer locks until both before and after views are pressed', () => {
  const s = freshState();
  Object.assign(s.drafts[2], { fresh: 40, sea: 40, heatFresh: 1, heatSea: 1, prediction: 'same', prepared: true, heated: true, seenBefore: true, seenAfter: true, residue: 'same', reason: 'created' });
  const open = learning(s, 2, 'b'), locked = learning(s, 2, 'b', { labLock: [] });
  assert.equal(off(open, 'data-action="choose"'), 0);
  assert.equal(off(locked, 'data-action="choose"'), 4);
  // 늘 「가열 전 보기」부터 빛나고, 그다음 「가열 후 보기」(마지막에 본 그림이 바닥에 남은 것). 안내 줄도 그 단추를 말한다.
  assert.match(locked, /data-hint="「가열 전 보기」를 눌러[^"]*" class="[^"]*look-again" data-action="experiment-view" data-value="before"/);
  assert.doesNotMatch(locked, /look-again" data-action="experiment-view" data-value="after"/);
  const after = learning(s, 2, 'b', { labLock: ['before'] });
  assert.match(after, /data-hint="「가열 후 보기」를 눌러[^"]*" class="[^"]*look-again" data-action="experiment-view" data-value="after"/);
  assert.doesNotMatch(after, /look-again" data-action="experiment-view" data-value="before"/);
  // 남은 물질은 맞고 까닭만 틀리면 「가열 전 보기」부터.
  s.drafts[2].residue = 'sea';
  assert.match(learning(s, 2, 'b', { labLock: [] }), /class="[^"]*look-again" data-action="experiment-view" data-value="before"/);
});

test('final link: a locked case disables the reasons and keeps the record button', () => {
  const s = freshState(), c = finalCases[0], other = c.reasons.findIndex((_, k) => k !== c.answer);
  const html = link(s, { caseIndex: 0, linkStage: c.stage, linkReason: other, linkLock: true });
  assert.equal(off(html, 'data-field="linkReason"'), c.reasons.length);
  assert.match(html, /data-action="link-stage" data-value=""[^>]*>.*기록 다시 고르기/);
  assert.equal(off(link(s, { caseIndex: 0, linkStage: c.stage, linkReason: other }), 'data-field="linkReason"'), 0);
});

test('chapter 1: the recheck outline covers the wrong cell and its neighbours, merging overlaps', () => {
  assert.deepEqual(areaLooks([]), []);
  assert.deepEqual(areaLooks([0]), [[0, 0, 1, 1]]);
  assert.deepEqual(areaLooks([22]), [[1, 1, 3, 3]]);
  assert.deepEqual(areaLooks([0, 1]), [[0, 0, 2, 1]]);
  assert.deepEqual(areaLooks([0, 9]), [[0, 0, 1, 1], [8, 0, 9, 1]]);
  assert.deepEqual(areaLooks([0, 2, 4]), [[0, 0, 5, 1]], 'chains of overlaps join into one');
});
