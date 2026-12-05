import test from 'node:test';
import assert from 'node:assert/strict';
import { freshState, normalize, noteMiss, achievementLevel, STANDARD_CHAPTERS } from '../src/state.js';

const level = (s, code) => achievementLevel(s, STANDARD_CHAPTERS[code]);

test('achievement levels: trying until done, solo unless a step-3 help was used, legacy completions stay plain done', () => {
  const s = freshState();
  assert.equal(level(s, '4과06-02'), 'trying');
  s.completed.push(2); s.achievement.done.push(2);
  assert.equal(level(s, '4과06-02'), 'trying', 'chapter 3 is still open');
  s.completed.push(3); s.achievement.done.push(3);
  noteMiss(s, '3c', 2);
  assert.equal(level(s, '4과06-02'), 'solo', 'two steps of help is still on your own');
  noteMiss(s, '2b', 3);
  assert.deepEqual(s.achievement.miss['2b'], { wrong: 1, help: 3 });
  assert.equal(level(s, '4과06-02'), 'helped');
  // 기록 전에 끝낸 장: 완료로만 보인다
  const old = freshState(); old.completed.push(1);
  assert.equal(level(old, '4과06-01'), 'done');
});

test('achievement record survives a reload and old saves without it still open', () => {
  const s = freshState(); noteMiss(s, '1b', 1); noteMiss(s, '1b', 2); noteMiss(s, 'xx', 3);
  const back = normalize(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(back.achievement.miss, { '1b': { wrong: 2, help: 2 } });
  const legacy = JSON.parse(JSON.stringify(freshState())); delete legacy.achievement;
  assert.deepEqual(normalize(legacy).achievement, { miss: {}, done: [] });
  const broken = { ...freshState(), achievement: { miss: { '1b': { wrong: 'a', help: 9 } }, done: [4] } };
  assert.deepEqual(normalize(broken).achievement, { miss: { '1b': { wrong: 0, help: 3 } }, done: [] }, 'done only keeps chapters that are really completed');
});

// 다시 도전(F5)과 마무리 연결 별(F4), 2026-12-05
test('replay keeps only the better record and counts the replays, rewards untouched', async () => {
  const { recordReplay } = await import('../src/state.js');
  const s = freshState(); s.completed.push(1); s.achievement.done.push(1);
  noteMiss(s, '1c', 1); noteMiss(s, '1c', 2); noteMiss(s, '1c', 3);
  assert.equal(level(s, '4과06-01'), 'helped');
  assert.equal(recordReplay(s, '1c', { wrong: 4, help: 3 }), 'kept');
  assert.deepEqual(s.achievement.miss['1c'], { wrong: 3, help: 3, again: 1 });
  assert.equal(recordReplay(s, '1c', { wrong: 0, help: 0 }), 'better');
  assert.deepEqual(s.achievement.miss['1c'], { wrong: 0, help: 0, again: 2 });
  assert.equal(level(s, '4과06-01'), 'solo', 'a clean replay lifts the level');
  assert.equal(recordReplay(s, '1d', { wrong: 1, help: 1 }), 'kept', 'no miss record + recorded chapter = it was solved at once');
  assert.deepEqual(s.achievement.miss['1d'], { wrong: 0, help: 0, again: 1 });
  assert.equal(recordReplay(s, '1d', { wrong: 0, help: 0 }), 'same');
  assert.deepEqual(s.completed, [1]); assert.deepEqual(s.achievement.done, [1]);
  const old = freshState(); old.completed.push(2);
  assert.equal(recordReplay(old, '2c', { wrong: 2, help: 2 }), 'first', 'legacy chapter gets its first record');
  assert.equal(level(old, '4과06-02'), 'trying');
  const back = normalize(JSON.parse(JSON.stringify({ ...s, achievement: { ...s.achievement, miss: { ...s.achievement.miss, '1b': { wrong: 1, help: 1, again: 'x' } } } })));
  assert.deepEqual(back.achievement.miss['1c'], { wrong: 0, help: 0, again: 2 });
  assert.deepEqual(back.achievement.miss['1b'], { wrong: 1, help: 1 });
});

test('final link stars: only a first try that is right earns one; later tries change nothing', async () => {
  const { noteLinkTry } = await import('../src/state.js');
  const s = freshState();
  noteLinkTry(s, 0, true); noteLinkTry(s, 1, false); noteLinkTry(s, 1, true); noteLinkTry(s, 0, false); noteLinkTry(s, 9, true);
  assert.deepEqual(s.achievement.linkFirst, [0]); assert.deepEqual(s.achievement.linkMissed, [1]);
  const back = normalize(JSON.parse(JSON.stringify(s)));
  assert.deepEqual([back.achievement.linkFirst, back.achievement.linkMissed], [[0], [1]]);
  const broken = normalize({ ...JSON.parse(JSON.stringify(freshState())), achievement: { miss: {}, done: [], linkFirst: [0, 0, 7, 'a', 2], linkMissed: [2, 3] } });
  assert.deepEqual([broken.achievement.linkFirst, broken.achievement.linkMissed], [[0], [2, 3]], 'a case cannot be both');
});
