// 1장 비교(s1b) 그림 만들기: 넓이가 같은 칸 지도와 바다·육지 칸 무늬.
// 실행: node scripts/prepare-area-compare.mjs
// 지도는 land.geojson을 원통 정적도법(가로:세로 2:1, y=sin 위도)으로 그린다. 그래서 같은 크기로 자른 칸은 지구 위 넓이도 모두 같다.
// 칸마다 육지 비율을 재서 data.js의 AREA_GRID.cells에 넣을 문자열을 출력한다(L 육지가 65% 넘음, S 35% 아래, ? 해안이 걸쳐 어느 쪽도 인정).
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const sharp = createRequire('/Volumes/T7 Shield/DevCaches/tools/wrangler-4.154.0/node_modules/')('sharp');
const root = new URL('../', import.meta.url);
const out = name => fileURLToPath(new URL(`public/assets/illustrations/${name}`, root));

const [W, H, COLS, ROWS] = [1200, 600, 10, 5]; // data.js AREA_GRID와 같은 칸 수
const x = lon => ((lon + 180) / 360 * W).toFixed(1), y = lat => ((1 - Math.sin(lat * Math.PI / 180)) / 2 * H).toFixed(1);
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

const mask = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}"/><path d="${d}" fill="#fff"/></svg>`;
const { data: px } = await sharp(Buffer.from(mask)).greyscale().raw().toBuffer({ resolveWithObject: true });
let cells = '', all = 0;
for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
  const [x0, x1, y0, y1] = [c * W / COLS, (c + 1) * W / COLS, r * H / ROWS, (r + 1) * H / ROWS];
  let n = 0; for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) n += px[j * W + i] > 127;
  const share = n / ((x1 - x0) * (y1 - y0)); all += share;
  cells += share > .65 ? 'L' : share < .35 ? 'S' : '?';
}
console.log(`AREA_GRID.cells '${cells}' · 육지 ${(all / COLS / ROWS * 100).toFixed(1)}%`);

// 칸 무늬는 1단계 관찰 그림(같은 그림체)에서 바다·풀밭 한 조각씩 잘라 쓴다.
const scenes = out('earth-observation-scenes.webp');
await sharp(scenes).extract({ left: 680, top: 142, width: 120, height: 120 }).resize(96).webp({ quality: 80 }).toFile(out('area-tile-sea.webp'));
await sharp(scenes).extract({ left: 250, top: 146, width: 120, height: 120 }).resize(96).webp({ quality: 80 }).toFile(out('area-tile-land.webp'));

console.log('ok');
