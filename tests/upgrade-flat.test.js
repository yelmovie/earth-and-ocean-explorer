import test from 'node:test';
import assert from 'node:assert/strict';
import { creatures } from '../src/data.js';
import { lensPicture, lensZoom, lensSpot, LENS_HOME } from '../src/upgrade-flat.js';

test('the lens shows only the trace close-up until the learner has guessed', () => {
  for (const { id } of creatures) {
    assert.equal(lensPicture(id, false), `trace-${id}`);
    assert.equal(lensPicture(id, true), id);
    assert.match(lensZoom(id, false), new RegExp(`illustrations/trace-${id}\\.`));
    assert.doesNotMatch(lensZoom(id, false), new RegExp(`illustrations/${id}\\.|is-creature`));
    assert.match(lensZoom(id, true), new RegExp(`is-creature.*illustrations/${id}\\.`));
  }
  assert.equal(lensZoom(undefined, true), '<i class="lens-zoom"></i>');
});

test('the resting lens does not sit on any trace, so its place gives no hint', () => {
  for (const c of creatures) assert.ok(Math.hypot(c.x - LENS_HOME.x, c.y - LENS_HOME.y) > 20, c.id);
  assert.match(lensSpot(LENS_HOME), /^left:clamp\(.*78%.*\);top:clamp\(.*44%.*\);background-position:78% 44%$/);
});
