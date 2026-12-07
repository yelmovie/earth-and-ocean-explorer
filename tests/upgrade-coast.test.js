import test from 'node:test';
import assert from 'node:assert/strict';
import { freshState } from '../src/state.js';
import { learning } from '../src/screens.js';
import { terrains } from '../src/data.js';
import { shutterPath } from '../src/upgrade-coast.js';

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
