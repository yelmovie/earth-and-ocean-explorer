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

// 2026-12-25 고도화 1: 비교에서 사진 위 틀을 특징에 맞춰야 찰칵이 켜진다. 단추만 눌러서는 핀이 생기지 않는다.
test('the aim frame reads the same picture spot whatever the photo box shape', async () => {
  const { toImage, aimed } = await import('../src/coast-aim.js');
  for (const [w, h] of [[400, 250], [400, 300], [600, 200], [300, 300]]) {
    assert.deepEqual(toImage({ x: 50, y: 50 }, w, h), { x: 50, y: 50 });
    for (const t of terrains) {
      const [x1, y1, x2, y2] = t.aim.box, mid = { x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
      // 그림 % → 칸 %(cover)로 돌려 놓으면 특징 가운데로 맞는다.
      const s = Math.max(w / 960, h / 720), W = 960 * s, H = 720 * s;
      const box = { x: ((mid.x / 100) * W + (w - W) / 2) / w * 100, y: ((mid.y / 100) * H + (h - H) / 2) / h * 100 };
      assert.ok(aimed(t, box, w, h), `${t.id} ${w}×${h} 특징 가운데`);
      assert.ok(!aimed(t, { x: t.aim.start[0], y: t.aim.start[1] }, w, h), `${t.id} ${w}×${h} 처음 자리는 특징 밖`);
    }
  }
  // 예전 파노라마 조각 사진은 어디든 받는다.
  assert.ok(aimed(terrains[0], { x: 80, y: 20 }, 400, 250, 1));
});
test('the compare screen frames only the photo to aim at and has no tap-to-pin button', () => {
  const s = freshState(); s.route = 's3b'; s.drafts[3].photos = terrains.map(t => t.id);
  const html = learning(s, 3, 'b');
  assert.equal((html.match(/class="photo-image coast-aim"/g) ?? []).length, 1);
  assert.match(html, /data-aim="sand"[^>]*>.*class="coast-frame"/);
  assert.match(html, /data-action="aim-shot" data-value="sand"/);
  assert.equal((html.match(/data-action="aim-move"/g) ?? []).length, 4);
  assert.doesNotMatch(html, /data-action="pin"|data-awaiting-pin/);
  // 찍은 사진에는 맞춘 자리에 핀이 보이고, 다음 사진으로 틀이 넘어간다.
  s.drafts[3].pins.sand = { x: 30, y: 70 };
  const next = learning(s, 3, 'b');
  assert.match(next, /data-photo-of="sand"[^>]*><span class="photo-pin" style="left:30%;top:70%"/);
  assert.match(next, /<h2>모래사장 사진의 특징은\?<\/h2>/);
  s.drafts[3].features.sand = terrains[0].feature;
  assert.match(learning(s, 3, 'b'), /data-aim="cliff"/);
});
