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
