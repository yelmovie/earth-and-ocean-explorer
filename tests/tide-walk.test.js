import test from 'node:test';
import assert from 'node:assert/strict';
import { tideHeight } from '../src/data.js';
import { challenges, correctResponse, pageReady } from '../src/challenge-data.js';
import { challengeScreen, handleChallenge, judgeWalk } from '../src/challenges.js';
import { freshState, normalize } from '../src/state.js';
import { WALK_TASK, WALK_NOTE, WALK_MISSION, WALK_FINDS, WALK_SPEED, WALK_REACH, WALK_WARN_SLOT, SLOT_SECONDS, course, walkHeight, walkClock, mudY, waterY, spotCovered, spotOpen, spotCoverSlot, nearSpot, warned, walkResponse, walkHint, LOW_EDGE, lowAt, groundY, stoneSunk, EBB_LAST_SLOT, tideSlot } from '../src/tide-walk-rules.js';

const task = challenges[4].find(item => item.id === WALK_TASK);
const spot = id => course.spots.find(item => item.id === id);

test('the walk only shows water heights the tide model already has', () => {
  for (let slot = 0; slot <= 3; slot++) assert.equal(walkHeight(slot), tideHeight(slot));
  for (let slots = 0; slots <= 3; slots += 0.05) {
    const low = tideHeight(Math.floor(Math.min(2.999, slots))), high = tideHeight(Math.floor(Math.min(2.999, slots)) + 1);
    assert.ok(walkHeight(slots) >= low && walkHeight(slots) <= high, `between model values at ${slots}`);
    assert.ok(walkHeight(slots + 0.05) >= walkHeight(slots), 'the water only rises during the walk');
  }
  assert.equal(walkHeight(-1), 28);
  assert.equal(walkHeight(9), 83);
  assert.equal(walkHeight(NaN), 28);
});

test('the clock follows the two-hour model slots without a countdown', () => {
  assert.equal(walkClock(0), '06:00');
  assert.equal(walkClock(0.5), '07:00');
  assert.equal(walkClock(1), '08:00');
  assert.equal(walkClock(2), '10:00');
  assert.equal(walkClock(3), '12:00');
  assert.equal(walkClock(7), '12:00');
  assert.match(WALK_NOTE, /학습용 관측 모형/);
  assert.doesNotMatch(WALK_NOTE, /한 칸/, 'the note names what the screen shows, not an unseen slot');
  // 2026-12-17: 20 → 14(사용자 결정). 13이면 절반 빠르기 아이가 네 가지만 모아도 불린다(아래 걸음 테스트).
  assert.ok(SLOT_SECONDS >= 14, 'one slot leaves time to walk and look');
});

test('rising water covers the far mudflat first and never the walkway', () => {
  for (const item of course.spots) assert.equal(spotCovered(item, 0), false, `${item.id} is visible at the lowest water`);
  const coveredAt = item => { for (let slots = 0; slots <= 3; slots += 0.01) if (spotCovered(item, slots)) return slots; return Infinity; };
  assert.ok(coveredAt(spot('skipper')) < coveredAt(spot('crab')));
  assert.equal(coveredAt(spot('reed')), Infinity, 'tall reeds stay visible above the water');
  assert.ok(waterY(tideHeight(3)) - mudY(spot('reed').x) < 1, 'the water around the reeds stays shallow');
  assert.ok(coveredAt(spot('skipper')) > 1, 'the farthest spot stays visible past 08:00');
  assert.ok(waterY(tideHeight(3)) < 0, 'the highest water stays under the walkway');
  assert.ok(waterY(tideHeight(0)) <= mudY(course.end.x1), 'the whole walk is exposed at the lowest water');
  assert.equal(warned(1.99), false);
  assert.equal(warned(2), true);
});

// ── 2단계(2026-12-09): 조사수첩 재료 6가지 ─────────────────────────────────────
test('the notebook has six finds with a look-and-habitat fact that gives no answer away', () => {
  assert.deepEqual(course.spots.map(item => item.id), ['reed', 'seablite', 'crab', 'skipper', 'barnacle', 'gull']);
  assert.deepEqual(Object.keys(WALK_FINDS).sort(), course.spots.map(item => item.id).sort());
  for (const [id, find] of Object.entries(WALK_FINDS)) {
    assert.ok(find.name.length >= 1 && find.fact.length >= 12, `${id} has a name and a fact`);
    assert.doesNotMatch(find.fact, /밀물|썰물|물때|시각|돌아|경고|안내판/, `${id} fact stays away from the judged behaviour`);
  }
  assert.match(WALK_MISSION, /6가지/); assert.match(WALK_MISSION, /데크/);
  assert.doesNotMatch(WALK_MISSION, /경고 눈금|안내판|10:00/, 'the mission does not say what the board teaches');
});

test('each yellow ring has its own stretch of the walkway', () => {
  const reach = item => [item.x - WALK_REACH, item.x + 1];
  const sorted = [...course.spots].sort((a, b) => a.x - b.x);
  for (let i = 0; i < sorted.length; i++) {
    const [from, to] = reach(sorted[i]);
    assert.ok(from > 0 && to < course.path.x1, `${sorted[i].id} is reached from the walkway`);
    if (i) assert.ok(from > reach(sorted[i - 1])[1], `${sorted[i].id} does not share a spot with ${sorted[i - 1].id}`);
    assert.equal(nearSpot(sorted[i].x, 3)?.id, sorted[i].id);
  }
  assert.equal(nearSpot(-1, 3), null, 'nothing to look at from the deck side');
  assert.ok(course.spots.some(item => item.front) && course.spots.some(item => !item.front), 'finds sit on both sides of the walkway');
});

test('the gull comes to the stake by the deck at 07:00 and only the two mud animals get covered', () => {
  const gull = spot('gull');
  assert.equal(spotOpen(gull, 0), false); assert.equal(spotOpen(gull, 0.49), false); assert.equal(spotOpen(gull, 0.5), true);
  assert.equal(nearSpot(gull.x, 0), null); assert.equal(nearSpot(gull.x, 0.5)?.id, 'gull');
  assert.ok(gull.x < spot('reed').x, 'the gull lands on the deck side of every other find, so waiting out on the mud is never needed');
  for (const item of course.spots) if (item.id !== 'gull') assert.equal(spotOpen(item, 0), true, `${item.id} is there from the start`);
  assert.deepEqual(course.spots.filter(item => Number.isFinite(spotCoverSlot(item))).map(item => item.id), ['crab', 'skipper']);
  assert.ok(spotCoverSlot(spot('skipper')) > 1.25 && spotCoverSlot(spot('skipper')) < spotCoverSlot(spot('crab')));
  assert.ok(spotCoverSlot(spot('crab')) < WALK_WARN_SLOT, 'the mud animals are gone before the warning mark');
  assert.equal(spotCovered(spot('skipper'), spotCoverSlot(spot('skipper'))), true);
  assert.equal(spotCovered(spot('skipper'), spotCoverSlot(spot('skipper')) - 0.02), false);
});

// 규칙 값만으로 걸어 본다. 안내판을 보고, 바다 쪽으로 가며 보이는 것을 살펴보고, 끝에서 돌아서 데크까지 온다.
// react는 「살펴보기」가 뜬 뒤 누르기까지 머뭇거리는 시간(초). 카드가 떠 있는 동안 시계는 멈추므로 세지 않는다. turn을 주면 그 관찰 지점에서 돌아선다.
function trip({ speed, react, turn }) {
  const dt = 0.02, seen = new Set(), at = {};
  let blocked = null;   // 길 가운데(출발 z)로 곧장 걷다가 처음 막힌 x(2026-12-25 고도화 4)
  let x = course.start.x, t = react + (course.start.x - (course.board.x + WALK_REACH)) / speed;   // 안내판까지 걷고 살펴본다
  const look = () => { const slots = t / SLOT_SECONDS, near = nearSpot(x, slots); if (blocked === null && stoneSunk(x, course.start.z, slots)) blocked = x; if (near && !seen.has(near.id) && !spotCovered(near, slots)) { t += react; if (!spotCovered(near, t / SLOT_SECONDS)) { seen.add(near.id); at[near.id] = t; } } };
  const far = (turn ? spot(turn).x : Math.max(...course.spots.map(item => item.x))) - WALK_REACH;
  for (; x < far; x += speed * dt, t += dt) look();
  for (; x > -0.6; x -= speed * dt, t += dt) look();
  return { seen, at, home: t, blocked };
}

// 2026-12-17: 한 칸을 20초 → 14초로 줄였다(사용자 결정: 물이 들어오는 속도감). 멈추지 않고 걷는 아이만 6가지를 다 모으고,
// 머뭇거리는 아이는 4~5가지에서 돌아서야 모아가 부르기 전에 돌아온다. 끝까지 욕심내면 불린다(안전하게 돌아오는 것이 먼저라는 문제의 뜻).
test('a brisk child fills all six with time to spare; an unhurried child is home in time with four or five; nobody has to wait for the gull', () => {
  const warn = WALK_WARN_SLOT * SLOT_SECONDS;
  const brisk = trip({ speed: WALK_SPEED, react: 1 });
  assert.equal(brisk.seen.size, 6);
  assert.ok(brisk.home <= warn - 6, `brisk child is home at ${brisk.home.toFixed(1)}s, warning at ${warn}s`);
  assert.ok(brisk.at.skipper <= spotCoverSlot(spot('skipper')) * SLOT_SECONDS - 6, `brisk child reaches the skipper at ${brisk.at.skipper.toFixed(1)}s`);
  const steady = trip({ speed: WALK_SPEED * 0.75, react: 1.5, turn: 'skipper' });
  assert.equal(steady.seen.size, 5, `steady child found ${[...steady.seen]}`);
  assert.ok(steady.home <= warn - 4, `steady child is home at ${steady.home.toFixed(1)}s, warning at ${warn}s`);
  const slow = trip({ speed: WALK_SPEED / 2, react: 2, turn: 'crab' });
  assert.equal(slow.seen.size, 4, `slow child found ${[...slow.seen]}`);
  assert.ok(slow.home <= warn - 1, `slow child is home at ${slow.home.toFixed(1)}s, warning at ${warn}s`);
  assert.ok(trip({ speed: WALK_SPEED / 2, react: 2 }).home > warn, 'a slow child who goes all the way out is called back');
  const rush = trip({ speed: WALK_SPEED, react: 0 });
  assert.equal(rush.seen.size, 6, 'even without a pause the gull has landed by the time the walker comes back past it');
});

test('how full the notebook is never changes the judgment', () => {
  const all = course.spots.map(item => item.id);
  assert.deepEqual(walkResponse({ checkedBoard: true, calledBack: false, seen: [] }), walkResponse({ checkedBoard: true, calledBack: false, seen: all }));
  assert.equal(correctResponse(task, walkResponse({ checkedBoard: true, calledBack: false, seen: [] })), true, 'coming back safely with an empty notebook is still right');
  assert.equal(correctResponse(task, walkResponse({ checkedBoard: true, calledBack: true, seen: all })), false, 'a full notebook does not excuse staying past the warning');
  assert.equal(walkHint({ checkedBoard: true, calledBack: true, seen: all }), walkHint({ checkedBoard: true, calledBack: true, seen: [] }));
});

test('walk actions map to the existing options and the existing judgment decides', () => {
  assert.deepEqual(task.answer, ['0', '2']);
  assert.equal(correctResponse(task, walkResponse({ checkedBoard: true, calledBack: false })), true);
  assert.equal(correctResponse(task, walkResponse({ checkedBoard: false, calledBack: false })), false);
  assert.equal(correctResponse(task, walkResponse({ checkedBoard: true, calledBack: true })), false);
  assert.equal(correctResponse(task, walkResponse({ checkedBoard: false, calledBack: true })), false);
  for (const id of walkResponse({ checkedBoard: false, calledBack: true })) assert.ok(task.options.some(option => option.id === id));
  assert.equal(walkHint({ checkedBoard: true, calledBack: false }), '');
  assert.match(walkHint({ checkedBoard: false, calledBack: false }), /데크/);
  assert.match(walkHint({ checkedBoard: true, calledBack: true }), /경고 눈금/);
});

function session() {
  const state = freshState(), calls = { saved: 0, rendered: 0, sounds: [], opened: [] };
  state.route = 's4d'; state.research[4].d = 1;
  const ctx = { state, save: () => calls.saved++, render: () => calls.rendered++, feedback() {}, navigate() {}, finishChapter() {}, sound: name => calls.sounds.push(name), openWalk: options => calls.opened.push(options) };
  return { state, calls, ctx };
}

test('a safe walk is recorded in the same fields as the choice task', () => {
  const run = session();
  const result = judgeWalk(run.ctx, { checkedBoard: true, calledBack: false, slots: 1.2, seen: ['reed', 'crab'] });
  assert.equal(result.correct, true);
  assert.equal(result.why, task.why);
  assert.deepEqual(run.state.research[4].answers[WALK_TASK], ['0', '2']);
  assert.ok(run.state.research[4].solved.includes(WALK_TASK));
  assert.equal(run.calls.saved, 1);
  assert.equal(run.calls.rendered, 1);
  // 걷기는 새 저장 칸을 만들지 않는다. firstTry·missed는 2026-11-21 사용자 결정(첫 시도 정답 따로 표시)으로 모든 문제에 생긴 칸이다.
  assert.deepEqual(Object.keys(run.state.research[4]).sort(), ['answers', 'c', 'd', 'firstTry', 'missed', 'solved'], 'no new save field');
  assert.deepEqual(run.state.research[4].firstTry, [WALK_TASK], 'a first safe walk counts as first try');
  const restored = normalize(JSON.parse(JSON.stringify(run.state)));
  assert.ok(restored.research[4].solved.includes(WALK_TASK), 'the record survives a save round trip');
  assert.deepEqual(restored.research[4].answers[WALK_TASK], ['0', '2']);
});

test('an unsafe walk is not solved, counts a revision and offers the choice task after three tries', () => {
  const run = session();
  let result = judgeWalk(run.ctx, { checkedBoard: false, calledBack: true });
  assert.equal(result.correct, false);
  assert.ok(result.hint.length > 0);
  assert.equal(result.offerFlat, false);
  assert.deepEqual(run.state.research[4].answers[WALK_TASK], ['1', '3']);
  assert.equal(run.state.research[4].solved.includes(WALK_TASK), false);
  assert.equal(run.state.revised, 1);
  judgeWalk(run.ctx, { checkedBoard: true, calledBack: true });
  result = judgeWalk(run.ctx, { checkedBoard: false, calledBack: false });
  assert.equal(result.offerFlat, true);
  assert.equal(pageReady(run.state, 4, 'd'), false);
  result = judgeWalk(run.ctx, { checkedBoard: true, calledBack: false });
  assert.equal(result.correct, true);
  assert.equal(result.offerFlat, false);
});

test('the walk result is ignored away from the tide safety task', () => {
  const run = session();
  run.state.research[4].d = 0;
  assert.equal(judgeWalk(run.ctx, { checkedBoard: true, calledBack: false }), null);
  run.state.route = 's5d';
  assert.equal(judgeWalk(run.ctx, { checkedBoard: true, calledBack: false }), null);
  assert.equal(run.calls.saved, 0);
});

test('without WebGL the task keeps its choice screen', () => {
  const run = session();
  const screen = challengeScreen(run.state, 4, 'd');
  assert.match(screen, /data-action="challenge-answer"/);
  assert.doesNotMatch(screen, /challenge-walk-start/);
});

test('with WebGL the walk opens first and the choice screen stays one tap away', t => {
  const previous = globalThis.document;
  globalThis.document = { baseURI: 'http://localhost/', createElement: () => ({ getContext: () => ({ getExtension: () => null }) }), querySelector: () => null };
  t.after(() => { if (previous === undefined) delete globalThis.document; else globalThis.document = previous; });
  const run = session();
  const send = (action, value) => handleChallenge({ ...run.ctx, action, value });
  let screen = challengeScreen(run.state, 4, 'd');
  assert.match(screen, /data-action="challenge-walk-plan"/);
  assert.match(screen, /data-action="challenge-walk-start"[^>]*disabled/, 'a prediction comes first');
  assert.match(screen, /걷지 않고 풀기/);
  assert.doesNotMatch(screen, /data-action="challenge-answer"/, 'the answer options are not shown before the walk');
  send('challenge-walk-start');
  assert.equal(run.calls.opened.length, 0);
  send('challenge-walk-plan', '1');
  screen = challengeScreen(run.state, 4, 'd');
  assert.doesNotMatch(screen, /data-action="challenge-walk-start"[^>]*disabled/);
  send('challenge-walk-start');
  assert.deepEqual(run.calls.opened, [{ plan: '1' }]);
  // 설정의 2D 대체는 걷기도 기존 화면으로 돌린다.
  run.state.settings.flatGlobe = true;
  assert.match(challengeScreen(run.state, 4, 'd'), /data-action="challenge-answer"/);
  run.state.settings.flatGlobe = false;
  send('challenge-walk-flat');
  screen = challengeScreen(run.state, 4, 'd');
  assert.match(screen, /data-action="challenge-answer"/);
  assert.match(screen, /data-action="challenge-walk-3d"/);
  send('challenge-walk-3d');
  assert.match(challengeScreen(run.state, 4, 'd'), /data-action="challenge-walk-start"/);
  // 다른 문제에는 걷기가 붙지 않는다.
  run.state.research[4].d = 0;
  assert.doesNotMatch(challengeScreen(run.state, 4, 'd'), /challenge-walk/);
  run.state.research[4].d = 1;
  judgeWalk(run.ctx, { checkedBoard: true, calledBack: false });
  screen = challengeScreen(run.state, 4, 'd');
  assert.match(screen, /challenge-why-card/, 'a solved walk shows the key idea on the task screen');
  assert.match(screen, /탐사길 다시 걷기/);
});

// 2026-12-25 고도화 4(동작 시안): 물이 오르면 낮은 돌부터 잠겨 디딜 수 없다. 제때 돌아서는 아이는 막히지 않고, 물때를 보지 않고 곧장 걷는 아이는 물에 막힌다.
test('rising water sinks the low stones seaward first; children who turn in time never meet one, a child who walks straight out past the warning is stopped', () => {
  for (let i = 1; i < course.low.length; i++) assert.ok(course.low[i].x0 > course.low[i - 1].x1 && course.low[i].sink < course.low[i - 1].sink, 'seaward stones sink first');
  for (const stone of course.low) {
    const mid = (stone.x0 + stone.x1) / 2;
    assert.ok(groundY(mid, course.start.z) < 0, 'a low stone sits below the boardwalk');
    assert.equal(stoneSunk(mid, course.start.z, stone.sink - 0.01), false);
    assert.equal(stoneSunk(mid, course.start.z, stone.sink), true);
    assert.equal(stoneSunk(mid, LOW_EDGE - 0.3, 3), false, 'the back of the boardwalk never goes under');
    assert.equal(lowAt(mid, LOW_EDGE - 0.3), null);
    for (const s of course.spots) assert.ok(s.x + 1 < stone.x0 || s.x - WALK_REACH > stone.x1, `${s.id} is looked at from dry boards`);
  }
  assert.equal(trip({ speed: WALK_SPEED, react: 1 }).blocked, null, 'brisk child');
  assert.equal(trip({ speed: WALK_SPEED * 0.75, react: 1.5, turn: 'skipper' }).blocked, null, 'steady child');
  assert.equal(trip({ speed: WALK_SPEED / 2, react: 2, turn: 'crab' }).blocked, null, 'slow child');
  assert.equal(trip({ speed: WALK_SPEED, react: 0 }).blocked, null, 'rushing child');
  assert.notEqual(trip({ speed: WALK_SPEED / 2, react: 2 }).blocked, null, 'a child who ignores the tide and walks straight out is stopped by water');
});

// 2026-12-25 끝 장면(물이 빠질 때): 돌아온 뒤 시계가 18:00까지 가고, 12:00 뒤에는 물이 빠져 잠겼던 낮은 돌이 육지 쪽부터 하나씩 다시 드러난다.
test('after the walk the clock runs to 18:00 and the sunken low stones come back one by one as the water goes out', () => {
  assert.equal(walkClock(EBB_LAST_SLOT, EBB_LAST_SLOT), '18:00');
  assert.equal(walkClock(4.5, EBB_LAST_SLOT), '15:00');
  assert.equal(walkClock(7), '12:00', 'the walk clock itself still stops at 12:00');
  for (let slot = 0; slot <= EBB_LAST_SLOT; slot++) assert.equal(walkHeight(tideSlot(slot)), tideHeight(slot), `the mirrored slot keeps the model tide at ${slot}`);
  const z = course.start.z, mids = course.low.map(stone => (stone.x0 + stone.x1) / 2);
  assert.ok(mids.every(x => stoneSunk(x, z, tideSlot(3))), 'at 12:00 every low stone is under');
  assert.ok(mids.every(x => !stoneSunk(x, z, tideSlot(EBB_LAST_SLOT))), 'by 18:00 every low stone is out again');
  const back = mids.map(x => { let slot = 3; while (stoneSunk(x, z, tideSlot(slot))) slot += 0.01; return slot; });
  for (let i = 1; i < back.length; i++) assert.ok(back[i] > back[i - 1] + 0.1, 'the landward stone comes out first, the seaward one last, each a moment apart');
});
