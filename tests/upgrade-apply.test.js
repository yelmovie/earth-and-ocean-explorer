// 2026-12-07 고도화(적용 단계): 답 카드 표시와 탐사길 걷기의 화면 누르기.
import test from 'node:test';
import assert from 'node:assert/strict';
import { aimDirection, isTap } from '../src/upgrade-apply.js';
import { MAP_VECTORS } from '../src/map-controls.js';
import { challenges } from '../src/challenge-data.js';
import { handleChallenge, challengeScreen } from '../src/challenges.js';
import { freshState } from '../src/state.js';

test('pressing the scene walks toward the finger and stops next to it', () => {
  assert.equal(aimDirection(200, 30), 'right');
  assert.equal(aimDirection(-200, -30), 'left');
  assert.equal(aimDirection(20, -90), 'up');
  assert.equal(aimDirection(-20, 90), 'down');
  assert.equal(aimDirection(10, 12), null, 'inside the dead zone the character stands still');
  assert.equal(aimDirection(NaN, 5), null);
  for (const [dx, dy] of [[200, 30], [-200, -30], [20, -90], [-20, 90]]) assert.ok(MAP_VECTORS[aimDirection(dx, dy)], 'uses the same four directions as the pad and keys');
});

// 2026-12-07 학생 플레이: 톡 누르면 그곳까지 걸어가고, 꾹 누르거나 끌면 손가락을 따라간다.
test('a short tap becomes a walk goal, a long press or a drag does not', () => {
  const press = { t: 1000, x0: 300, y0: 200 };
  assert.equal(isTap(press, 302, 203, 1200), true);
  assert.equal(isTap(press, 302, 203, 1600), false, 'held too long: the finger was steering');
  assert.equal(isTap(press, 380, 200, 1100), false, 'moved: it was a drag');
  assert.equal(isTap(null, 0, 0, 0), false);
});

// 답 카드(하나 고르기·여러 개 고르기): 체크 표시는 맞힌 뒤에만 보이고, 틀린 직후에는 고른 카드가 모두 같은 표시를 받는다.

function session(route, index) {
  const state = freshState(); state.route = route;
  const ctx = { state, save() {}, render() {}, feedback() {}, navigate() {}, finishChapter() {}, sound() {} };
  const send = (action, value) => handleChallenge({ ...ctx, action, value });
  send('challenge-task', index);
  return { send, screen: () => challengeScreen(state, +route[1], route[2]) };
}
const marks = html => [...html.matchAll(/<button class="challenge-option ([^"]*)"[^>]*><i class="pick-mark" aria-hidden="true">(.*?)<\/i>/g)].map(m => ({ selected: m[1].includes('selected'), checked: m[2].includes('<svg') }));

test('an answer card shows a check only after the task is solved', () => {
  const task = challenges[1][2], run = session('s1d', 0), wrong = task.options.find(o => o.id !== task.answer).id;
  assert.equal(task.type, 'choice');
  let html = run.screen();
  assert.match(html, /class="challenge-options challenge-play play-pick[^"]*" data-kind="choice"/, 'uses the same board layout as the card games');
  assert.ok(marks(html).every(m => !m.selected && !m.checked));
  assert.match(html, /class="learning challenge-page is-apply"/, 'apply pages carry their own style hook');
  run.send('challenge-answer', wrong); html = run.screen();
  assert.match(html, /play-pick is-miss/);
  assert.deepEqual(marks(html).filter(m => m.selected).map(m => m.checked), [false], 'a wrong pick is marked as picked, never as correct');
  run.send('challenge-look'); run.send('challenge-answer', task.answer); html = run.screen();
  assert.match(html, /play-pick is-done/); assert.doesNotMatch(html, /is-miss/);
  assert.deepEqual(marks(html).filter(m => m.checked).length, 1);
});

test('a multi-select board marks every picked card the same way after a miss', () => {
  const task = challenges[1][0], run = session('s1c', 0), wrong = task.options.find(o => !task.answer.includes(o.id)).id;
  assert.equal(task.type, 'multi');
  assert.doesNotMatch(run.screen(), /is-apply/, 'the challenge page keeps its own look');
  run.send('challenge-answer', task.answer[0]);
  assert.doesNotMatch(run.screen(), /is-miss/, 'nothing is judged while the answer is incomplete');
  run.send('challenge-answer', wrong);
  const html = run.screen();
  assert.match(html, /play-pick is-miss[^"]*" data-kind="multi"/);
  assert.deepEqual(marks(html).filter(m => m.selected), [{ selected: true, checked: false }, { selected: true, checked: false }]);
});
