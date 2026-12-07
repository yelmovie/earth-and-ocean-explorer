import test from 'node:test';
import assert from 'node:assert/strict';
import { freshState } from '../src/state.js';
import { learning } from '../src/screens.js';
import { terrains } from '../src/data.js';
import { shutterPath, coastMiss } from '../src/upgrade-coast.js';

test('the coast screen has no pan bar and the album holds one print per terrain', () => {
  const s = freshState(); s.route = 's3a'; s.drafts[3].photos = ['sand'];
  const html = learning(s, 3, 'a');
  assert.doesNotMatch(html, /pan-control|data-field="pan"|type="range"/);
  for (const t of terrains) assert.match(html, new RegExp(`data-photo="${t.id}"`));
  assert.equal(html.match(/class="filled/g).length, 1);
  // Only a taken photo carries a picture; an empty print shows the camera mark.
  assert.match(html, /data-photo="sand"[^>]*><i class="photo-print" style="background-image/);
  assert.match(html, /data-photo="cliff"[^>]*><i class="photo-print" style=""><svg/);
});

test('a print starts its flight at the tapped mark', () => {
  const mark = { left: 100, top: 50, width: 54, height: 54 }, print = { left: 400, top: 300, width: 200, height: 100 };
  assert.deepEqual(shutterPath(mark, print), { dx: 127 - 500, dy: 77 - 350 });
});

test('a wrong feature pick is counted for this visit only and never shown as checked', () => {
  const local = {}, sand = terrains.find(t => t.id === 'sand'), cliff = terrains.find(t => t.id === 'cliff');
  assert.equal(coastMiss(local, 'features.sand', sand.feature), 0);
  assert.equal(coastMiss(local, 'features.sand', ''), 0);
  assert.equal(coastMiss(local, 'compare', 'same'), 0);
  assert.equal(coastMiss(local, 'features.sand', cliff.feature), 1);
  assert.equal(coastMiss(local, 'features.sand', cliff.feature), 2);
  const s = freshState(); s.route = 's3b';
  Object.assign(s.drafts[3], { photos: terrains.map(t => t.id), pins: { sand: { x: 50, y: 50 } }, features: { sand: cliff.feature } });
  const two = learning(s, 3, 'b', { coastMissed: local.coastMissed });
  // The wrong choice is not marked as picked, and nothing is marked before the third miss.
  assert.doesNotMatch(two, /class="choice[^"]*selected"[^>]*data-field="features\.sand"/);
  assert.doesNotMatch(two, /option-recheck/);
  coastMiss(local, 'features.sand', cliff.feature);
  const three = learning(s, 3, 'b', { coastMissed: local.coastMissed });
  assert.equal(three.match(/option-recheck/g).length, 1);
  // The right feature is never marked or singled out.
  assert.doesNotMatch(three, new RegExp(`recheck"[^>]*data-value="${sand.feature}"`));
  assert.deepEqual(Object.keys(s.drafts[3]).sort(), Object.keys(freshState().drafts[3]).sort());
});
