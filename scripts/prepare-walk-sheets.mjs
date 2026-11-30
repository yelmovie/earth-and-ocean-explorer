// 걷기 시트 가공(2026-11-30): assets/generated/20261130b/<이름>-walk.png(GPT 원본 4×4, Git 제외) → public/assets/map-walk/<이름>-walk.webp
// 행 = 정면(아래로)·왼쪽·오른쪽·뒷모습(위로), 열 = 걷기 4프레임. 칸마다 발바닥(불투명 맨 아래)을 같은 기준선에,
// 몸 중심(불투명 픽셀 가로 무게중심)을 칸 가운데에 두고, 같은 행은 같은 배율로 줄인다. hub.js의 WALK 값과 칸 크기를 맞춘다.
// usage: SHARP_FROM=<sharp가 있는 node_modules 폴더> node scripts/prepare-walk-sheets.mjs [이름…]
import { createRequire } from 'node:module';
import { existsSync, mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';
const sharp = createRequire(process.env.SHARP_FROM || '/Volumes/T7 Shield/DevCaches/tools/wrangler-4.154.0/node_modules/')('sharp');
const root = new URL('../', import.meta.url).pathname.replace(/%20/g, ' ');
const src = `${root}assets/generated/20261130b/`, out = `${root}public/assets/map-walk/`;
mkdirSync(out, { recursive: true });
// [이름, 칸 너비, 칸 높이, 발 기준선 y, 행 중간 키(px)]
const sheets = [['buri', 192, 224, 218, 204], ['moa', 160, 144, 140, 128]];
const only = process.argv.slice(2);
const SOLID = 96; // 이보다 흐린 가장자리는 키·발 위치 계산에서 뺀다.

for (const [name, cw, ch, base, tall] of sheets) {
  const file = `${src}${name}-walk.png`;
  if (only.length && !only.includes(name) || !existsSync(file)) continue;
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const cell = Math.floor(info.width / 4), cells = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    let top = cell, bottom = -1, left = cell, right = -1, sum = 0, weight = 0;
    for (let y = 0; y < cell; y++) for (let x = 0; x < cell; x++) {
      const a = data[((r * cell + y) * info.width + c * cell + x) * 4 + 3];
      if (a < SOLID) continue;
      top = Math.min(top, y); bottom = Math.max(bottom, y); left = Math.min(left, x); right = Math.max(right, x); sum += x * a; weight += a;
    }
    assert.ok(bottom > top, `${name} 칸 ${r},${c}가 비어 있어`);
    cells.push({ r, c, top, bottom, left, right, center: sum / weight });
  }
  const composites = [];
  for (let r = 0; r < 4; r++) {
    const row = cells.filter(k => k.r === r), heights = row.map(k => k.bottom - k.top + 1).sort((a, b) => a - b);
    // 같은 행은 같은 배율: 중간 키를 맞추되, 가장 크거나 넓은 칸도 칸 안(2px 여유)에 들어가게 한다.
    const widest = Math.max(...row.map(k => k.right - k.left + 1));
    const scale = Math.min(tall / ((heights[1] + heights[2]) / 2), (base - 2) / heights[3], (cw - 2) / widest);
    for (const k of row) {
      // 원본 칸을 잘라 줄인 뒤, 발바닥은 기준선에, 무게중심은 칸 가운데에 놓는다(칸 밖으로 나가면 안쪽으로 민다).
      const w = Math.max(1, Math.round(cell * scale)), h = w;
      const piece = await sharp(file).extract({ left: k.c * cell, top: k.r * cell, width: cell, height: cell }).resize(w, h).png().toBuffer();
      let dx = Math.round(cw / 2 - k.center * scale), dy = Math.round(base - (k.bottom + 1) * scale);
      dx = Math.min(Math.max(dx, -Math.floor(k.left * scale)), cw - Math.ceil((k.right + 1) * scale));
      const crop = { left: Math.max(0, -dx), top: Math.max(0, -dy) };
      crop.width = Math.min(w - crop.left, cw - Math.max(0, dx)); crop.height = Math.min(h - crop.top, ch - Math.max(0, dy));
      composites.push({ input: await sharp(piece).extract(crop).toBuffer(), left: k.c * cw + Math.max(0, dx), top: r * ch + Math.max(0, dy) });
    }
  }
  const atlas = `${out}${name}-walk.webp`;
  await sharp({ create: { width: cw * 4, height: ch * 4, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(composites).webp({ quality: 85, alphaQuality: 90, effort: 6 }).toFile(atlas);
  // 자체 확인: 모든 칸의 발바닥이 기준선 ±2px, 기준선 아래 여백은 비어 있어야 한다.
  const done = await sharp(atlas).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    let foot = -1;
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (done.data[((r * ch + y) * done.info.width + c * cw + x) * 4 + 3] >= SOLID) foot = Math.max(foot, y);
    assert.ok(Math.abs(foot + 1 - base) <= 2, `${name} 칸 ${r},${c} 발바닥 ${foot + 1} ≠ 기준선 ${base}`);
  }
  console.log(`${name}: ${done.info.width}×${done.info.height}, 칸 ${cw}×${ch}, 기준선 ${base}`);
}
