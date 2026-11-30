// 1장 비교(s1b) 그림 만들기: 위치 지도(가)와 바다·육지 칸 무늬(나).
// 실행: node scripts/prepare-area-compare.mjs [GPT 원본 PNG]
// 지도는 land.geojson을 등장방형으로 그려 핀 자리(경도·위도)가 정확히 맞는다. 지도 범위를 바꾸면 screens.js의 MAP_LAT도 같이 바꾼다.
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const sharp = createRequire('/Volumes/T7 Shield/DevCaches/tools/wrangler-4.154.0/node_modules/')('sharp');
const root = new URL('../', import.meta.url);
const out = name => fileURLToPath(new URL(`public/assets/illustrations/${name}`, root));

const [W, H, TOP, BOTTOM] = [1200, 600, 80, -70]; // 세로를 조금 늘려 2:1로 그린다(패널 높이를 더 쓴다).
const x = lon => ((lon + 180) / 360 * W).toFixed(1), y = lat => ((TOP - lat) / (TOP - BOTTOM) * H).toFixed(1);
const land = JSON.parse(await readFile(new URL('public/assets/land.geojson', root)));
const rings = land.features.flatMap(f => f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).flat();
const d = rings.map(r => 'M' + r.map(([lo, la]) => `${x(lo)} ${y(la)}`).join('L') + 'Z').join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
<defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb3cb"/><stop offset="1" stop-color="#2c84a3"/></linearGradient>
<linearGradient id="land" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9c77c"/><stop offset="1" stop-color="#7fa458"/></linearGradient></defs>
<rect width="${W}" height="${H}" fill="url(#sea)"/>
<path d="${d}" fill="#24617a" opacity=".35" transform="translate(0 4)"/>
<path d="${d}" fill="url(#land)" stroke="#f4f0d8" stroke-width="2.5" stroke-linejoin="round"/>
</svg>`;
await sharp(Buffer.from(svg)).resize(900).webp({ quality: 82 }).toFile(out('area-world-map.webp'));

// 칸 무늬는 1단계 관찰 그림(같은 그림체)에서 바다·풀밭 한 조각씩 잘라 쓴다.
const scenes = out('earth-observation-scenes.webp');
await sharp(scenes).extract({ left: 680, top: 142, width: 120, height: 120 }).resize(96).webp({ quality: 80 }).toFile(out('area-tile-sea.webp'));
await sharp(scenes).extract({ left: 250, top: 146, width: 120, height: 120 }).resize(96).webp({ quality: 80 }).toFile(out('area-tile-land.webp'));

const gpt = process.argv[2];
// GPT 원본(지구본 → 같은 크기 칸)에서 지구본과 화살표만 잘라 쓰고, 크림색 바탕은 투명하게 한다. 칸은 화면에서 20칸으로 그린다.
if (gpt) {
  const { data, info } = await sharp(gpt).extract({ left: 20, top: 170, width: 920, height: 660 }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const [r0, g0, b0] = [data[0], data[1], data[2]];
  for (let i = 0; i < data.length; i += 4) {
    const dist = Math.hypot(data[i] - r0, data[i + 1] - g0, data[i + 2] - b0);
    const px = (i / 4) % info.width, py = Math.floor(i / 4 / info.width);
    // 원본의 칸 줄(오른쪽 아래)은 지운다.
    data[i + 3] = px >= 645 && py >= 272 ? 0 : Math.max(0, Math.min(255, (dist - 14) * 9));
  }
  await sharp(data, { raw: info }).trim().resize({ height: 300 }).webp({ quality: 84, alphaQuality: 90 }).toFile(out('area-globe-tiles.webp'));
}
console.log('ok');
