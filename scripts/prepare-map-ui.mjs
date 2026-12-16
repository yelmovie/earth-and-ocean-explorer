// 지도 고도화(2026-11-30) 그림 가공: assets/generated/20261130/*.png(GPT 원본, Git 제외) → public/assets/map-ui/*.webp
// 시트는 칸으로 자르고 투명 여백을 잘라 낸 뒤 쓰는 크기로 줄인다. sharp는 프로젝트 의존성이 아니라 외장 SSD의 도구 폴더 것을 빌려 쓴다.
// usage: SHARP_FROM=<sharp가 있는 node_modules 폴더> node scripts/prepare-map-ui.mjs [원본 이름…]
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, statSync } from 'node:fs';
const sharp = createRequire(process.env.SHARP_FROM || '/Volumes/T7 Shield/DevCaches/tools/wrangler-4.154.0/node_modules/')('sharp');
const root = new URL('../', import.meta.url).pathname.replace(/%20/g, ' ');
const src = `${root}assets/generated/20261130/`, out = `${root}public/assets/map-ui/`;
mkdirSync(out, { recursive: true });
const only = process.argv.slice(2);
// [원본, 결과 이름, 열 수, 행 수, 열, 행, 긴 변 px, 품질]
const sheet = (file, cols, rows, size, names, quality = 90) => names.map((name, i) => [file, name, cols, rows, i % cols, Math.floor(i / cols), size, quality]);
const jobs = [
  ...sheet('boats', 1, 2, 440, ['boat-crew', 'boat-empty']),
  ...sheet('dial', 2, 2, 240, ['dial-ring', 'dial-back', 'dial-water', 'tide-arrow']),
  // 손·지도·공격 메달은 2026-12-16에 뺐다(오른쪽 아래 아이콘 단추로 바뀜). 시트의 그 세 칸은 건너뛴다.
  ...sheet('hud', 3, 2, 144, ['btn-boat', '', '', '', 'btn-camera', 'btn-probe']).filter(job => job[1]),
  ...sheet('badges', 2, 2, 128, ['badge-pin', 'badge-check', 'badge-lock', 'badge-chat']),
  ...sheet('route', 3, 2, 128, ['fx-buoy', 'fx-shell', 'fx-splash', 'fx-sparkle', 'fx-post', 'fx-wake']),
  ...sheet('album', 1, 1, 1200, ['album-book'], 86),
  ...sheet('party', 2, 2, 520, ['party-ribbon', 'party-bunting']), ...sheet('party', 2, 2, 150, ['', '', 'party-pennant']).slice(2), ...sheet('party', 2, 2, 400, ['', '', '', 'party-confetti']).slice(3),
  ...sheet('plank', 1, 1, 480, ['plank']),
];
for (const [file, name, cols, rows, c, r, size, quality] of jobs) {
  if (only.length && !only.includes(file) || !existsSync(`${src}${file}.png`)) continue;
  const meta = await sharp(`${src}${file}.png`).metadata(), w = Math.floor(meta.width / cols), h = Math.floor(meta.height / rows);
  const cell = await sharp(`${src}${file}.png`).extract({ left: w * c, top: h * r, width: w, height: h }).png().toBuffer();
  // 알파 12 이하의 흐린 가장자리는 여백으로 본다.
  const trimmed = await sharp(cell).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 12 }).toBuffer({ resolveWithObject: true });
  await sharp(trimmed.data).resize({ width: size, height: size, fit: 'inside', withoutEnlargement: true }).webp({ quality, alphaQuality: 92, effort: 6 }).toFile(`${out}${name}.webp`);
  const done = await sharp(`${out}${name}.webp`).metadata();
  console.log(`${name} ${done.width}x${done.height} ${statSync(`${out}${name}.webp`).size}B (원본 칸 ${w}x${h} → ${trimmed.info.width}x${trimmed.info.height})`);
}
// 갯벌 밀물·썰물 그림은 지도 왼쪽 아래(960×540 기준 0,270 ~ 405,540) 조각과 같은 구도다. 자르지 않고 줄이기만 한다.
for (const file of ['hightide', 'lowtide']) {
  if (only.length && !only.includes(file) || !existsSync(`${src}${file}.png`)) continue;
  const name = `tide-${file.replace('tide', '')}`;
  await sharp(`${src}${file}.png`).resize({ width: 810, height: 540, fit: 'fill' }).webp({ quality: 84, effort: 6 }).toFile(`${out}${name}.webp`);
  console.log(`${name} ${statSync(`${out}${name}.webp`).size}B`);
}
