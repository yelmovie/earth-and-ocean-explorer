import test from 'node:test';
import assert from 'node:assert/strict';
import { hubDoors, findHubPath, canStandInHub, hubMap } from '../src/hub-world.js';
import { docks, seaLane, planVoyage, midVoyage, laneRoute, berthOf, LOW_TIDE, HIGH_TIDE, tideLevelAt, tideRising, tideClock, tideFraction, tideView, tideSceneAt, tideSceneTruth } from '../src/map-voyage.js';
import { tideHeight, timeLabel } from '../src/data.js';

const exitOf = i => ({ x: hubDoors[i].x, y: hubDoors[i].y + 21 }); // hub.js enter() saves this spot

test('the sea lane stays off the walkable island', () => {
  for (const p of seaLane) assert.equal(canStandInHub(p), false, JSON.stringify(p));
  for (const dock of docks) assert.equal(seaLane[dock.lane].x > 0, true);
});

test('a voyage walks to a dock, sails, and ends exactly at the chosen door', () => {
  for (const origin of docks) for (const dest of docks) {
    if (origin === dest) continue;
    const plan = planVoyage(exitOf(origin.door), dest.door, findHubPath);
    assert.ok(plan, `${origin.id} → ${dest.id}`);
    const { path } = plan, door = hubDoors[dest.door];
    assert.deepEqual({ x: path.at(-1).x, y: path.at(-1).y }, { x: door.x, y: door.y });
    assert.equal(path.filter(p => p.board).length, 1);
    assert.equal(path.filter(p => p.unboard).length, 1);
    const board = path.findIndex(p => p.board), land = path.findIndex(p => p.unboard);
    assert.ok(board < land);
    assert.equal(path[board].dock, docks.indexOf(origin));
    assert.equal(path[land].dock, docks.indexOf(dest));
    // Every point before the gangway is on the road graph, so the existing walking rules still hold there.
    path.slice(0, path.findIndex(p => p.free)).forEach(p => assert.ok(canStandInHub(p)));
    // Sailing points never touch the walkable island.
    path.slice(board + 1, land + 1).forEach(p => assert.equal(canStandInHub(p), false));
  }
});

test('at low tide the party walks the uncovered mudflat trail to the boat, and the dry west channel is walked instead', () => {
  const high = planVoyage(exitOf(3), 4, findHubPath, 1).path, low = planVoyage(exitOf(3), 4, findHubPath, 0).path;
  const mud = docks.find(d => d.id === 'mudflat');
  assert.deepEqual({ x: low.find(p => p.unboard).x, y: low.find(p => p.unboard).y }, seaLane[mud.low.lane]);
  assert.deepEqual({ x: high.find(p => p.unboard).x, y: high.find(p => p.unboard).y }, seaLane[mud.lane]);
  assert.ok(low.filter(p => p.free && !p.sail && !p.board).length > high.filter(p => p.free && !p.sail && !p.board).length, 'the low-tide walk is longer');
  assert.deepEqual({ x: low.at(-1).x, y: low.at(-1).y }, { x: hubDoors[4].x, y: hubDoors[4].y });
  assert.equal(berthOf(mud, .2), mud.low);
  assert.equal(berthOf(mud, LOW_TIDE), mud);
  // The channel beside the west dock is dry: no boat, the road walk stays available.
  assert.equal(planVoyage(exitOf(0), 4, findHubPath, 0), null);
  assert.equal(planVoyage(exitOf(3), 0, findHubPath, 0), null);
  assert.ok(planVoyage(exitOf(2), 3, findHubPath, 0));
});

test('places without a dock, the same dock, or a far start keep the old walk', () => {
  assert.equal(planVoyage(exitOf(0), 1, findHubPath), null); // the lab has no dock
  assert.equal(planVoyage(exitOf(3), 3, findHubPath), null); // same dock
  assert.equal(planVoyage(hubMap.spawn, 0, findHubPath), null); // the plaza is far from every dock
});

test('only the gangway and the sea count as mid-voyage', () => {
  const { path } = planVoyage(exitOf(3), 4, findHubPath);
  assert.equal(midVoyage(exitOf(3), path), false);
  const free = path.findIndex(p => p.free);
  assert.equal(midVoyage(path[free - 1], path.slice(free)), true);
  assert.equal(midVoyage(seaLane[10], []), true);
  assert.ok(laneRoute(15, 5).length > 10);
});

test('the dial words, the mudflat picture and the boat berth name the same water state', () => {
  const mud = docks.find(d => d.id === 'mudflat');
  for (let phase = 0; phase < 6; phase += .05) {
    const view = tideView(phase);
    assert.equal(view.level, tideFraction(phase));
    assert.equal(view.flow, tideRising(phase) ? '밀물' : '썰물');
    // Covered words appear exactly when the boat comes in to the steps and the low-tide picture is gone.
    assert.equal(view.covered, berthOf(mud, view.level) === mud, `phase ${phase}`);
    assert.equal(view.covered, view.level >= LOW_TIDE);
    assert.equal(view.water === '물 낮음', !view.covered);
    assert.equal(view.water === '물 높음', view.level >= HIGH_TIDE);
    assert.match(view.path, view.covered ? /잠겼어요/ : /드러났어요/);
  }
  // A tide that has only just turned is still low (or still high): direction and level are told apart.
  assert.deepEqual([tideView(.2).flow, tideView(.2).water], ['밀물', '물 낮음']);
  assert.deepEqual([tideView(3.2).flow, tideView(3.2).water], ['썰물', '물 높음']);
});

test('a prediction is checked only at a clearly low or clearly high scene', () => {
  assert.equal(tideSceneAt(tideFraction(0)), 'low');
  assert.equal(tideSceneAt(tideFraction(3)), 'high');
  assert.equal(tideSceneAt(tideFraction(5.99)), 'low');
  for (const phase of [1, 1.5, 2, 4, 5]) assert.equal(tideSceneAt(tideFraction(phase)), null, `phase ${phase}`);
  for (const [scene, phase] of [['low', 0], ['high', 3]]) {
    assert.equal(tideSceneTruth(scene), tideView(phase).covered ? 'covered' : 'open');
  }
});

test('the tide dial follows the same learning model as the tide stage', () => {
  for (let slot = 0; slot < 6; slot++) {
    assert.equal(tideLevelAt(slot), tideHeight(slot));
    assert.equal(tideClock(slot), timeLabel(slot));
  }
  assert.equal(tideRising(.5), true);   // 07:00 the water comes in (밀물)
  assert.equal(tideRising(2.9), true);
  assert.equal(tideRising(3.1), false); // after 12:00 it goes out (썰물)
  assert.equal(tideRising(5.5), false);
  assert.equal(tideFraction(0), 0);
  assert.equal(tideFraction(3), 1);
  assert.equal(tideLevelAt(6), tideLevelAt(0));
});
