// 다섯 편의 장면 데이터. 장면 경계(0 / 3.5 / 8 / 11.5 s)는 src/concept-data.js 의 자막 시간과 같다.
// 2026-12-11: 지금 게임 활동 화면(그림·순서·숫자·이름)에 맞춰 1·2·4·5편 장면을 다시 짰다(docs/reviews/CONCEPT-FIT-20261211.md).
import { tag, camera, C } from './kit.mjs';
import { conceptCues } from '../../src/concept-data.js';

export const scenes = Object.fromEntries(Object.entries(conceptCues).map(([n, cues]) => [n, cues.map(c => c[0])]));

// ── 1편 지구 표면: s1a 돌려 보는 지구(게임 3D 지구를 그대로 뜬 그림 + 게임 대기 사진) → s1b 넓이가 같은 칸 50개 칠하기 → 칸 세어 견주기.
const G1 = { cx: 800, cy: 520, img: 706 }; // globe.webp: 1081 px 그림 안 지구 지름 1072 px → 화면 지름 700
const onGlobe = (px, py) => [Math.round(G1.cx + (px - 280) / 560 * G1.img), Math.round(G1.cy + (py - 280) / 560 * G1.img)]; // 560 px 미리보기 좌표 → 화면
const AREA = 'S?LSS?LLLSSS?S?LLLSSSSSLSLSSSSSSSLS?SS?SSSSSSSSSSS'; // src/data.js AREA_GRID 와 같다
const M1 = { x: 240, y: 182, cell: 112 };
const cellXY = i => [M1.x + (i % 10) * M1.cell, M1.y + Math.floor(i / 10) * M1.cell];
const PAINT = [1, 2, 6, 7, 8, 17, 16, 15, 25, 23, 33, 38]; // 칠하는 순서: 육지 10칸(L) + 절반 넘게 육지인 칸 2개(1·38)
const LAND = PAINT.length, SEA = AREA.length - LAND; // 12칸 · 38칸
const R1 = { x: 192, a: 400, b: 590, pitch: 32 }; // 세는 줄: 타일 30 px
const tile = (cls, i, y) => `<i class="tl ${cls}" style="left:${R1.x + i * R1.pitch}px;top:${y}px"></i>`;
const key = (cls, id, texts) => `<span class="key ${cls}">${texts.map((t, k) => `<i id="${id}${k}">${t}</i>`).join('')}</span>`;
const paintAt = k => +(4.2 + k * 0.25).toFixed(2);

const film1 = {
  bg: 'observatory', ask: '지구 겉은 무엇이 더 넓을까?', end: '지구 겉은 바다가 더 넓어', accent: '바다', endX: 800,
  css: `#globe1{position:absolute;left:${G1.cx - G1.img / 2}px;top:${G1.cy - G1.img / 2}px;width:${G1.img}px;height:${G1.img}px;opacity:0}
        #halo1{position:absolute;left:${G1.cx - 480}px;top:${G1.cy - 480}px;width:960px;height:960px;mix-blend-mode:screen;opacity:0}
        #board{position:absolute;left:150px;top:152px;width:1300px;height:620px;background:${C.paper};border:4px solid ${C.ink};border-radius:26px;box-shadow:0 14px 26px rgba(23,63,75,.25);opacity:0}
        #map1{position:absolute;left:${M1.x}px;top:${M1.y}px;width:${M1.cell * 10}px;height:${M1.cell * 5}px;border-radius:14px;overflow:hidden;opacity:0;box-shadow:0 2px 0 #24617a33,0 6px 14px #173f4b22}
        #map1 img{position:absolute;inset:0;width:100%;height:100%}
        .ac{position:absolute;width:${M1.cell}px;height:${M1.cell}px;box-shadow:inset 0 0 0 2px rgba(255,253,245,.7)}
        .ac b{position:absolute;inset:0;background:#f2b33dad;box-shadow:inset 0 0 0 4px #fffdf5;opacity:0}
        #brush{position:absolute;left:0;top:0;margin:-30px 0 0 -30px;width:60px;height:60px;border-radius:50%;background:rgba(255,253,245,.9);border:5px solid ${C.ink};box-shadow:0 6px 12px rgba(23,63,75,.35);opacity:0;z-index:5}
        #keys{position:absolute;left:800px;top:812px;margin-left:-250px;width:500px;display:flex;gap:20px;justify-content:center;opacity:0}
        .key{position:relative;display:block;width:240px;height:64px;border-radius:999px;color:#fff;font-size:40px;font-weight:700}
        .key.sea{background:#1f6f8b} .key.land{background:#527a31}
        .key i{position:absolute;inset:0;font-style:normal;text-align:center;line-height:64px;opacity:0}
        .tl{position:absolute;width:30px;height:30px;border-radius:5px;border:2px solid ${C.paper};background:url('assets/img/area-tile-sea.webp') center/cover;opacity:0}
        .tl.land{background-image:url('assets/img/area-tile-land.webp');box-shadow:inset 0 0 0 3px #f2b33d}
        .chip{position:absolute;padding:0 22px;height:56px;line-height:56px;border-radius:999px;color:#fff;font-size:38px;font-weight:700;white-space:nowrap;opacity:0}
        #extra{position:absolute;left:${R1.x + 24 * R1.pitch - 6}px;top:${R1.a - 6}px;width:${14 * R1.pitch + 8}px;height:42px;border:5px solid ${C.accent};border-radius:10px;opacity:0}
        #guide1{position:absolute;inset:0;width:1920px;height:1080px}`,
  stage: `<img id="halo1" src="assets/img/earth-atmosphere.webp" alt="" /><img id="globe1" src="assets/img/globe.webp" alt="" />
        <div id="board"></div>
        <div id="map1"><img src="assets/img/area-world-map.webp" alt="" />${Array.from(AREA, (_, i) => { const [x, y] = cellXY(i); return `<i class="ac" id="ac${i}" style="left:${x - M1.x}px;top:${y - M1.y}px"><b></b></i>`; }).join('')}</div>
        <div id="brush"></div>
        <div id="keys">${key('sea', 'ks', Array.from({ length: LAND + 1 }, (_, k) => `바다 ${AREA.length - k}칸`))}${key('land', 'kl', Array.from({ length: LAND + 1 }, (_, k) => `육지 ${k}칸`))}</div>
        ${Array.from({ length: SEA }, (_, i) => tile('sea ta', i, R1.a)).join('')}
        ${Array.from({ length: LAND }, (_, i) => tile('land tb', i, R1.b)).join('')}${Array.from({ length: LAND }, (_, i) => tile('land tc', LAND + i, R1.b)).join('')}
        <svg id="guide1" viewBox="0 0 1920 1080"><line id="cut1" x1="${R1.x + 24 * R1.pitch - 1}" y1="${R1.a - 16}" x2="${R1.x + 24 * R1.pitch - 1}" y2="${R1.b + 46}" stroke="${C.ink}" stroke-width="4" stroke-dasharray="10 10" opacity="0"/></svg>
        <div id="extra"></div>
        <span class="chip" id="chipA" style="left:${R1.x}px;top:${R1.a - 74}px;background:#1f6f8b">바다 ${SEA}칸</span>
        <span class="chip" id="chipB" style="left:${R1.x}px;top:${R1.b - 74}px;background:#527a31">육지 ${LAND}칸</span>
        <span class="chip" id="chipX" style="left:${R1.x + LAND * R1.pitch + 10}px;top:${R1.b - 74}px;background:#527a31">× 2</span>`,
  tags: [
    tag({ id: 't-air', x: 300, y: 160, text: '대기', sub: '지구를 둘러싼 공기', to: [Math.round(G1.cx - 0.574 * 357), Math.round(G1.cy - 0.819 * 357)] }),
    tag({ id: 't-land', x: 330, y: 560, text: '육지', to: onGlobe(230, 250) }),
    tag({ id: 't-sea', x: 1250, y: 680, text: '바다', to: onGlobe(430, 300) }),
    tag({ id: 't-more', x: R1.x + 31 * R1.pitch, y: 494, text: '14칸 더', size: 40 }),
  ],
  timeline: `
      tl.fromTo('#globe1', { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'expo.out' }, 0.1);
      tl.fromTo('#halo1', { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'power2.out' }, 1.0);
      pop('t-air', 1.3); pop('t-land', 1.8); pop('t-sea', 2.1);
      hide('t-air', 3.3); hide('t-land', 3.3); hide('t-sea', 3.3);
      tl.to(['#globe1', '#halo1'], { opacity: 0, scale: 0.86, duration: 0.35, ease: 'power2.in' }, 3.4);
      tl.fromTo('#board', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.45, ease: 'expo.out' }, 3.55);
      tl.fromTo('#map1', { opacity: 0 }, { opacity: 1, duration: 0.35 }, 3.65);
      tl.fromTo('#keys', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, 3.9); tl.set(['#ks0', '#kl0'], { opacity: 1 }, 3.9);
      tl.set('#brush', { x: ${cellXY(PAINT[0])[0] + 56}, y: ${cellXY(PAINT[0])[1] + 56} }, 0);
      tl.fromTo('#brush', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.2, ease: 'back.out(2)' }, 4.0);
      ${PAINT.map((c, k) => { const [x, y] = cellXY(c), t = paintAt(k); return `tl.to('#brush', { x: ${x + 56}, y: ${y + 56}, duration: 0.14, ease: 'power2.inOut' }, ${t - 0.14}); tl.fromTo('#ac${c} b', { opacity: 0 }, { opacity: 1, duration: 0.1 }, ${t}); tl.set(['#ks${k}', '#kl${k}'], { opacity: 0 }, ${t}); tl.set(['#ks${k + 1}', '#kl${k + 1}'], { opacity: 1 }, ${t});`; }).join('\n      ')}
      tl.to('#brush', { opacity: 0, scale: 0.6, duration: 0.2 }, ${paintAt(LAND - 1) + 0.3});
      tl.to(['#map1', '#keys'], { opacity: 0, duration: 0.3, ease: 'power2.in' }, 7.95);
      tl.fromTo('.ta', { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.22, ease: 'back.out(2)', stagger: 0.02 }, 8.25);
      tl.fromTo('#chipA', { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, 9.0);
      tl.fromTo('.tb', { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.22, ease: 'back.out(2)', stagger: 0.03 }, 8.6);
      tl.fromTo('#chipB', { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, 9.25);
      tl.fromTo('.tc', { opacity: 0, x: -120 }, { opacity: 1, x: 0, duration: 0.3, ease: 'power2.out', stagger: 0.025 }, 9.75);
      tl.fromTo('#chipX', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, 10.15);
      tl.to('#cut1', { opacity: 1, duration: 0.25 }, 10.45);
      tl.fromTo('#extra', { opacity: 0 }, { opacity: 1, duration: 0.25 }, 10.55);
      pop('t-more', 10.65);`,
  sfx: [[1.32, 'scan', 0.6], ...PAINT.map((_, k) => [paintAt(k), 'paint', 0.55]), [9.02, 'reveal', 0.6], [9.77, 'pickup', 0.6], [10.67, 'scan', 0.7], [11.67, 'success', 0.8]],
};

// ── 2편 실험실: 게임 실험대(src/upgrade-lab.js station, upgrade-lab.css)를 그대로 키움. s2a 같은 양 40 mL·같은 세기 → s2b 가열(끔→켬) → 가열 후 돋보기.
const S2 = { y: 230, glassW: 336, glassH: 456, fillL: 30, fillT: 64, fillW: 276, fillH: 365, plateW: 608 };
const LEVEL = 183; // 40 mL = 채움 높이의 40/80
const BUB = [[8, 25], [22, 17], [34, 33], [47, 19], [58, 28], [70, 17], [82, 30], [15, 14], [41, 14], [64, 22], [88, 14]]; // 게임 거품 자리(%)·크기(채움 폭 276 px × 게임 비율)
const station = (key, cx, sea) => {
  const gx = cx - S2.glassW / 2, py = S2.y + S2.glassH - 27;
  const many = (n, cls = '') => Array.from({ length: n }, (_, i) => `<i class="${cls}" id="${key}-${cls || 'i'}${i}"></i>`).join('');
  return `<div class="glass" id="${key}" style="left:${gx}px;top:${S2.y}px">
          <span class="steam" id="${key}-steam">${many(7, 'puff')}</span>
          <div class="fill"><div class="water" id="${key}-water"><i class="surface"></i>${BUB.map(([x, d], i) => `<i class="bub" id="${key}-bub${i}" style="left:${x}%;width:${d}px;height:${d}px"></i>`).join('')}</div>
            ${sea ? `${[0.72, 0.46, 0.24].map((k, i) => `<i class="ring" id="sea-ring${i}" style="bottom:${Math.round(LEVEL * k)}px"></i>`).join('')}<span class="crust" id="sea-crust"><img src="assets/img/lab-salt.webp" alt="" /></span>` : ''}
            <span class="fog" id="${key}-fog"></span>
            <span class="scale">${[60, 40, 20].map(v => `<i style="bottom:${Math.round(v / 80 * S2.fillH)}px">${v}</i>`).join('')}</span><span class="unit">mL</span></div>
          <img class="beaker" src="assets/img/lab-beaker.webp" alt="" />
        </div>
        <div class="lens" id="${key}-lens" style="left:${gx - 152}px;top:${S2.y + 73}px">${sea ? '<img src="assets/img/lab-salt.webp" alt="" />' : ''}</div>
        <div class="plate" style="left:${cx - S2.plateW / 2}px;top:${py}px"><span class="hot"><i class="glow" id="${key}-glow"></i></span>
          <div class="body"><span class="lamps"><i class="lamp"></i><i class="lamp"></i></span><span class="control"><span class="mark"><i class="m1">약</i><i class="m2">끔</i></span><span class="dial"><span class="knob"></span></span><span class="mark"><i class="m1">세</i><i class="m2">켬</i></span></span></div></div>
        <div class="readout" style="left:${cx}px;top:${py + 57 + 152 + 18}px"><span class="r1"><b>40 mL</b> · 약하게</span><span class="r2">가열 후</span></div>`;
};
const steam = (key, t0, t1) => [2.1, 2.6, 2.3, 2.8, 2.4, 1.9, 2.2].map((p, i) => {
  const out = []; for (let t = t0 + (i * 0.31) % p; t + p <= t1 + 0.001; t += p) out.push(`tl.fromTo('#${key}-puff${i}', { xPercent: 0, yPercent: 30, scale: 0.45, opacity: 0 }, { xPercent: 14, yPercent: -130, scale: 1.6, duration: ${p}, ease: 'power1.out' }, ${t.toFixed(2)}); tl.to('#${key}-puff${i}', { keyframes: [{ opacity: 1, duration: ${(p * 0.22).toFixed(2)} }, { opacity: 0, duration: ${(p * 0.78).toFixed(2)} }] }, ${t.toFixed(2)});`);
  return out.join(' ');
}).join('\n      ');
const bubbles = (key, t0, t1) => [1.05, 0.8, 1.25, 0.9, 1.15, 0.75, 1.3, 0.7, 0.65, 1.0, 0.85].map((p, i) => {
  const out = []; for (let t = t0 + (i * 0.17) % p; t + p <= t1 + 0.001; t += p) out.push(`tl.fromTo('#${key}-bub${i}', { y: 0, xPercent: 0, scale: 0.35 }, { y: -170, xPercent: 30, scale: 1.25, duration: ${p}, ease: 'power2.in' }, ${t.toFixed(2)}); tl.fromTo('#${key}-bub${i}', { opacity: 0 }, { keyframes: [{ opacity: 1, duration: ${(p * 0.14).toFixed(2)} }, { opacity: 0.95, duration: ${(p * 0.66).toFixed(2)} }, { opacity: 0, duration: ${(p * 0.2).toFixed(2)} }] }, ${t.toFixed(2)});`);
  return out.join(' ');
}).join('\n      ');
const HEAT = { on: 3.7, start: 4.0, end: 7.4 };
const boilAt = b => +(HEAT.start + b * (HEAT.end - HEAT.start)).toFixed(2);
const film2 = {
  bg: 'lab', ask: '물이 증발하면 무엇이 남을까?', end: '바닷물에는 소금 등이 녹아 있어', accent: '소금',
  css: `#lab-veil{position:absolute;inset:0;background:rgba(255,253,245,.28)}
        #bench{position:absolute;left:130px;top:160px;width:1360px;height:790px;border-radius:26px;border:4px solid ${C.ink};background:linear-gradient(to bottom,#8fbcc4 0,#b4d6d6 62%,#c9b48c 62%,#dccaa6 66%,#d2bf99 100%);box-shadow:0 14px 26px rgba(23,63,75,.25),inset 0 -40px 50px -30px #7c6a4640}
        .glass{position:absolute;width:${S2.glassW}px;height:${S2.glassH}px;z-index:2}
        .beaker{position:absolute;inset:0;width:100%;height:100%;z-index:3;filter:drop-shadow(0 8px 12px #123f4b26)}
        .fill{position:absolute;left:${S2.fillL}px;top:${S2.fillT}px;width:${S2.fillW}px;height:${S2.fillH}px;overflow:hidden;border-radius:0 0 14% 14%/0 0 7% 7%;z-index:1}
        .water{position:absolute;left:0;right:0;top:0;height:${S2.fillH}px;overflow:hidden;background:linear-gradient(to bottom,#9fdcf0d9 0,#62b9e0e0 ${Math.round(LEVEL * 0.55)}px,#3f98cfe6 ${LEVEL}px,#3f98cfe6 100%)}
        .surface{position:absolute;left:0;right:0;top:-7px;height:14px;border-radius:50%;background:linear-gradient(#f4fdffee,#bfeaf8cc)}
        .bub{position:absolute;top:${LEVEL - 12}px;border-radius:50%;border:2px solid #fffffff0;background:radial-gradient(circle at 32% 30%,#ffffffe6 0 18%,#ffffff33 55%,#ffffff0d 100%);opacity:0}
        .ring{position:absolute;left:0;right:0;height:9px;border-radius:50%;background:linear-gradient(90deg,#fffffff2 0,#ffffff73 14%,#ffffff40 50%,#ffffff73 86%,#fffffff2 100%);opacity:0}
        .crust{position:absolute;left:0;right:0;bottom:0;height:95px;opacity:0;transform-origin:50% 100%}
        .crust:before{content:'';position:absolute;left:0;right:0;bottom:0;height:44px;border-radius:40% 40% 0 0/60% 60% 0 0;background:radial-gradient(ellipse at 50% 100%,#fff 0,#f4f8fb 60%,#dfe9f0 100%);box-shadow:0 -2px 6px #ffffffcc}
        .crust img{position:absolute;left:3%;bottom:6%;width:94%}
        .fog{position:absolute;inset:0;background:linear-gradient(to bottom,#ffffffb3,#fff0 55%);opacity:0}
        .scale i{position:absolute;right:7%;margin-bottom:-16px;padding-right:38px;font-style:normal;font-size:30px;line-height:32px;font-weight:700;color:#1b4050}
        .scale i:after{content:'';position:absolute;right:0;top:50%;width:28px;border-top:3px solid #1b4050}
        .unit{position:absolute;right:7%;top:3%;font-size:26px;font-weight:700;color:#1b4050}
        .steam{position:absolute;left:0;right:0;bottom:82%;height:228px;z-index:4;opacity:0}
        .puff{position:absolute;bottom:0;width:42%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,#fff 0,#ffffffd9 34%,#ffffff66 55%,#fff0 72%);opacity:0}
        ${[4, 24, 42, 58, 62, 14, 50].map((x, i) => `.puff:nth-child(${i + 1}){left:${x}%}`).join(' ')}
        .plate{position:absolute;width:${S2.plateW}px;z-index:1}
        .hot{position:relative;display:block;height:57px;margin:0 4%;border-radius:30px 30px 6px 6px/100% 100% 6px 6px;background:repeating-radial-gradient(ellipse at 50% 70%,#0000 0 9%,#ffffff1f 9% 11%),linear-gradient(#5d6a73,#2a333b);box-shadow:inset 0 3px 0 #ffffff33;overflow:hidden}
        .glow{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 70%,#ffd27a 0,#ff7a2f 35%,#e2462388 62%,#0000 82%);opacity:0}
        .body{position:relative;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;height:152px;padding:0 5%;border-radius:10px 10px 26px 26px;background:linear-gradient(#f6f9f8 0,#dbe4e6 55%,#b9c6cb 100%);border:2px solid #8fa1a8;box-shadow:0 10px 18px #123f4b33,inset 0 3px 0 #ffffffcc}
        .lamps{display:flex;gap:10px;justify-self:start} .lamp{width:24px;height:24px;border-radius:50%;background:#8d9ca2;box-shadow:inset 0 2px 3px #0005}
        .control{grid-column:2;display:flex;align-items:center;gap:18px}
        .mark{position:relative;width:44px;height:44px;font-size:38px;line-height:44px;font-weight:700;color:#34494f;text-align:center} .mark i{position:absolute;inset:0;font-style:normal} .mark .m2{opacity:0}
        .dial{position:relative;display:grid;place-items:center;width:129px;height:129px}
        .dial:before{content:'';position:absolute;inset:-5%;border-radius:50%;border:3px dashed #5d7078;border-bottom-color:#0000;opacity:.7}
        .knob{position:relative;width:84%;height:84%;border-radius:50%;background:radial-gradient(circle at 35% 28%,#fff 0,#e3e9eb 42%,#9aabb2 100%);border:3px solid #55686f;box-shadow:0 5px 10px #0005}
        .knob:after{content:'';position:absolute;left:43%;top:7%;width:14%;height:36%;border-radius:99px;background:#e2562b}
        .readout{position:absolute;height:52px;margin:-26px 0 0 -170px;width:340px;z-index:2}
        .readout span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:8px;border-radius:999px;background:rgba(255,253,245,.92);border:2px solid #b9d1c6;font-size:32px;font-weight:700;color:${C.ink};white-space:nowrap;opacity:0}
        .readout b{padding:0 12px;border-radius:99px}
        .lens{position:absolute;width:274px;height:274px;border-radius:50%;border:11px solid #2f5560;background:radial-gradient(circle at 50% 120%,#d8ecf2 0 48%,#b7d6e0 49% 56%,#6fa3b4 57% 100%);box-shadow:0 8px 20px #123f4b59,inset 0 0 0 5px #ffffff80;z-index:6;opacity:0}
        .lens:after{content:'';position:absolute;left:78%;top:84%;width:12%;height:44%;border-radius:99px;background:#2f5560;transform:rotate(-42deg);transform-origin:50% 0;z-index:-1}
        .lens img{position:absolute;left:7%;bottom:20%;width:86%}`,
  stage: `<div id="lab-veil"></div><div id="bench"></div>${station('fresh', 520, false)}${station('sea', 1160, true)}`,
  tags: [
    tag({ id: 'n-fresh', x: 520, y: 196, text: '육지의 물', size: 40 }),
    tag({ id: 'n-sea', x: 1160, y: 196, text: '바닷물', size: 40 }),
    tag({ id: 't-none', x: 360, y: 104, text: '이번 표본은 적게 남음', to: [337, 303] }),
    tag({ id: 't-salt', x: 990, y: 104, text: '흰 물질이 남음', to: [977, 303] }),
  ],
  timeline: `
      tl.set('.knob', { rotation: -40 }, 0); tl.set('.water', { y: ${S2.fillH} }, 0);
      pop('n-fresh', 0.35); pop('n-sea', 0.5);
      tl.to('#fresh-water', { y: ${S2.fillH - LEVEL}, duration: 1.1, ease: 'power2.out' }, 0.6);
      tl.to('#sea-water', { y: ${S2.fillH - LEVEL}, duration: 1.1, ease: 'power2.out' }, 0.75);
      tl.fromTo('.r1', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, 1.6);
      tl.to('.r1 b', { backgroundColor: '#d4f1e3', color: '#0b6a4c', duration: 0.3 }, 2.3);
      tl.to('.mark .m1', { opacity: 0, duration: 0.2 }, 3.45); tl.to('.mark .m2', { opacity: 1, duration: 0.2 }, 3.45);
      tl.to('.knob', { rotation: -60, duration: 0.2 }, 3.45);
      tl.to('.knob', { rotation: 60, duration: 0.35, ease: 'back.out(2)' }, ${HEAT.on});
      tl.to('.lamp', { backgroundColor: '#ff8a3d', boxShadow: '0 0 10px #ff8a3d', duration: 0.2 }, ${HEAT.on + 0.05});
      tl.to('.glow', { opacity: 1, duration: 0.5 }, ${HEAT.on + 0.1});
      tl.to('.water', { y: ${S2.fillH + 10}, duration: ${(boilAt(1) - boilAt(0.12)).toFixed(2)}, ease: 'none' }, ${boilAt(0.12)});
      tl.to('.steam', { opacity: 1, duration: 0.5 }, ${boilAt(0.06)});
      tl.to('.fog', { opacity: 0.8, duration: ${(boilAt(0.77) - boilAt(0.2)).toFixed(2)}, ease: 'none' }, ${boilAt(0.2)});
      ${[0.4, 0.62, 0.8].map((on, i) => `tl.to('#sea-ring${i}', { opacity: 0.95, duration: 0.45 }, ${boilAt(on)});`).join(' ')}
      tl.fromTo('#sea-crust', { opacity: 0, scaleY: 0.55 }, { opacity: 1, scaleY: 1, duration: ${(HEAT.end - boilAt(0.55)).toFixed(2)}, ease: 'none' }, ${boilAt(0.55)});
      ${bubbles('fresh', HEAT.start + 0.1, boilAt(0.92))}
      ${bubbles('sea', HEAT.start + 0.1, boilAt(0.92))}
      ${steam('fresh', HEAT.start + 0.2, HEAT.end + 0.6)}
      ${steam('sea', HEAT.start + 0.2, HEAT.end + 0.6)}
      tl.to('.knob', { rotation: -60, duration: 0.3, ease: 'back.out(2)' }, ${HEAT.end + 0.05});
      tl.to('.lamp', { backgroundColor: '#8d9ca2', boxShadow: '0 0 0 #0000', duration: 0.2 }, ${HEAT.end + 0.05});
      tl.to('.glow', { opacity: 0.18, duration: 0.4 }, ${HEAT.end + 0.05});
      tl.to('.steam', { opacity: 0.3, duration: 0.4 }, ${HEAT.end + 0.2});
      tl.to('.fog', { opacity: 0.28, duration: 0.4 }, ${HEAT.end + 0.2});
      tl.to('.r1', { opacity: 0, duration: 0.2 }, 7.7); tl.to('.r2', { opacity: 1, duration: 0.25 }, 7.75);
      tl.fromTo('#fresh-lens', { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.8)' }, 8.1);
      tl.fromTo('#sea-lens', { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.8)' }, 8.5);
      pop('t-none', 9.0); pop('t-salt', 9.5);
      hide('t-none', 11.3); hide('t-salt', 11.3); hide('n-fresh', 11.3); hide('n-sea', 11.3);`,
  sfx: [[0.62, 'water', 0.6], [0.77, 'water', 0.5], [HEAT.on + 0.02, 'heat', 0.7], [4.1, 'boil', 0.45], [5.3, 'boil', 0.4], [6.5, 'boil', 0.4], [8.12, 'reveal', 0.6], [8.52, 'reveal', 0.6], [9.52, 'scan', 0.7], [11.67, 'success', 0.8]],
};

// ── 3편 해안: 게임 해안 사진(coast)과 같은 위치값(src/data.js terrains)으로 카메라가 찾아감.
const at = (px, py) => [Math.round(px / 100 * 1920), Math.round(py / 100 * 1080)];
const T = { sand: at(72, 82), cliff: at(77, 25), cave: at(90, 38), arch: at(48.5, 37) };
const S = 1.7, cams = Object.fromEntries(Object.entries(T).map(([k, p]) => [k, camera(p, S)]));
const shot = (k, t) => `tl.to('#cam', { x: ${cams[k].x}, y: ${cams[k].y}, scale: ${S}, duration: 0.55, ease: 'power2.inOut' }, ${t}); tl.set('#finder', { x: ${cams[k].at[0]}, y: ${cams[k].at[1]} }, ${t + 0.4});`;
const finder = t => `tl.fromTo('#finder', { opacity: 0, scale: 1.15 }, { opacity: 1, scale: 1, duration: 0.25, ease: 'power2.out' }, ${t}); tl.to('#finder', { opacity: 0, duration: 0.2 }, ${t + 0.5});`;
const near = (k, dy) => ({ x: cams[k].at[0], y: cams[k].at[1] + dy, to: cams[k].at });
const film3 = {
  bg: 'coast', ask: '해안에는 어떤 모습의 땅이 있을까?', end: '해안에는 여러 모습의 지형이 있어', accent: '지형', endX: 760,
  css: `#finder{position:absolute;left:-260px;top:-210px;width:520px;height:420px;opacity:0;z-index:5} #finder i{position:absolute;width:90px;height:90px;border:0 solid #fffdf5}
        #finder i:nth-child(1){left:0;top:0;border-left-width:10px;border-top-width:10px} #finder i:nth-child(2){right:0;top:0;border-right-width:10px;border-top-width:10px}
        #finder i:nth-child(3){left:0;bottom:0;border-left-width:10px;border-bottom-width:10px} #finder i:nth-child(4){right:0;bottom:0;border-right-width:10px;border-bottom-width:10px}`,
  overlay: `<div id="finder"><i></i><i></i><i></i><i></i></div>`,
  tags: [
    tag({ id: 't-sand', ...near('sand', -200), text: '모래사장' }),
    tag({ id: 't-cliff', ...near('cliff', 230), text: '절벽' }),
    tag({ id: 't-cave', ...near('cave', -250), text: '동굴' }),
    tag({ id: 't-arch', ...near('arch', 250), text: '구멍 난 바위' }),
    tag({ id: 'w-sand', x: T.sand[0] - 230, y: T.sand[1] - 40, text: '모래사장', size: 36, to: T.sand }),
    tag({ id: 'w-cliff', x: T.cliff[0] - 20, y: T.cliff[1] + 150, text: '절벽', size: 36, to: T.cliff }),
    tag({ id: 'w-cave', x: T.cave[0] - 30, y: T.cave[1] + 170, text: '동굴', size: 36, to: T.cave }),
    tag({ id: 'w-arch', x: T.arch[0], y: T.arch[1] + 170, text: '구멍 난 바위', size: 36, to: T.arch }),
  ],
  timeline: `
      ${shot('sand', 3.5)} ${finder(3.95)} pop('t-sand', 4.0); hide('t-sand', 5.45);
      ${shot('cliff', 5.6)} ${finder(6.05)} pop('t-cliff', 6.1); hide('t-cliff', 7.85);
      ${shot('cave', 8.0)} ${finder(8.45)} pop('t-cave', 8.5); hide('t-cave', 9.4);
      ${shot('arch', 9.5)} ${finder(9.95)} pop('t-arch', 10.0); hide('t-arch', 11.35);
      tl.to('#cam', { x: 0, y: 0, scale: 1, duration: 0.8, ease: 'power2.inOut' }, 11.45);
      pop('w-sand', 12.3); pop('w-cliff', 12.42); pop('w-cave', 12.54); pop('w-arch', 12.66);`,
  sfx: [[3.97, 'camera', 0.7], [6.07, 'camera', 0.7], [8.47, 'camera', 0.7], [9.97, 'camera', 0.7], [11.67, 'success', 0.8]],
};

// ── 4편 밀물·썰물: 게임 관측 화면(src/screens.js tideScene + src/upgrade-tide.js 해 길·시각)을 4배로 그대로 옮김.
// 시각 0~6 = 06:00~18:00(2시간 간격), 물 높이는 src/data.js tideHeight 와 같은 값. 06:00에 A 사진, 12:00에 B 사진(게임 순서).
const tideH = [28, 45, 66, 83, 66, 45, 28];
const timeLabel = t => `${String(6 + t * 2).padStart(2, '0')}:00`;
const sunPoint = t => { const u = t / 6; return [40 + 400 * u, +(62 - 176 * u * (1 - u)).toFixed(1)]; };
const tideLight = t => { const g = Math.abs(t - 3) / 3; return +(g * g * 0.3).toFixed(2); };
const gauge = 'M321 91h17m-17 25h17m-17 25h17m-17 25h17m-17 25h17m-17 25h17';
const UP = [3.6, 4.75, 5.9], DOWN = [8.1, 9.15, 10.2]; // 시각 한 칸씩 넘어가는 때(1~3, 4~6)
const step = (t, at, dur) => { const [sx, sy] = sunPoint(t); return `tl.to(['#water', '#boat'], { y: ${83 - tideH[t]}, duration: ${dur}, ease: 'power1.inOut' }, ${at}); tl.to('#sun', { x: ${sx}, y: ${sy}, duration: ${dur}, ease: 'power1.inOut' }, ${at}); tl.to('#warm-a', { opacity: ${t < 3 ? tideLight(t) : 0}, duration: ${dur} }, ${at}); tl.to('#warm-b', { opacity: ${t >= 3 ? tideLight(t) : 0}, duration: ${dur} }, ${at}); tl.set('#c${t - 1}', { opacity: 0 }, ${+(at + dur / 2).toFixed(2)}); tl.set('#c${t}', { opacity: 1 }, ${+(at + dur / 2).toFixed(2)});`; };
const shutter = (id, at) => `tl.set('#flash', { opacity: 0.85 }, ${at}); tl.to('#flash', { opacity: 0, duration: 0.4, ease: 'power2.out' }, ${at}); tl.fromTo('#${id}', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, ${+(at + 0.1).toFixed(2)});`;
const film4 = {
  bg: 'tide-foreshore', ask: '같은 곳의 물 높이는 늘 같을까?', end: '물이 들어오면 밀물, 빠지면 썰물', accent: '밀물', endX: 640,
  css: `#tide{position:absolute;inset:0;width:1920px;height:1080px}
        #hud{position:absolute;left:40px;top:28px;display:flex;gap:16px;align-items:center;z-index:6;opacity:0}
        #clock{position:relative;display:flex;align-items:baseline;gap:14px;padding:6px 28px 8px;border-radius:999px;background:rgba(23,63,75,.82);color:${C.paper};font-size:40px;font-weight:700;white-space:nowrap}
        #clock b{position:relative;display:inline-block;width:150px;height:60px;line-height:60px;font-size:50px;color:#ffe9b0}
        #clock b span{position:absolute;left:0;top:0;opacity:0;font-variant-numeric:tabular-nums}
        .shot{padding:6px 22px 8px;border-radius:999px;background:${C.paper};border:4px solid ${C.ink};font-size:36px;font-weight:700;white-space:nowrap;opacity:0}
        #flash{position:absolute;inset:0;background:#fff;opacity:0;z-index:7}
        #note-wrap{position:absolute;left:150px;top:920px;z-index:6}
        #note{background:${C.paper};border:3px solid ${C.ink};border-radius:14px;padding:4px 18px 6px;font-size:30px;opacity:0} .arrow{opacity:0}`,
  stage: `<svg id="tide" viewBox="0 0 480 270" preserveAspectRatio="none">
        <image href="assets/img/tide-rock.webp" x="92" y="136" width="160" height="74"/>
        <image href="assets/img/tide-pole.webp" x="319" y="66" width="21" height="168" preserveAspectRatio="none"/>
        <path d="${gauge}" stroke="#2a3f3a" stroke-width="5.5" opacity=".55"/><path d="${gauge}" stroke="#fff4d2" stroke-width="3"/>
        <g id="water"><path d="M-30 157Q240 117 510 137V360H-30Z" fill="#258caa" opacity=".84"/><path d="M-30 157Q240 117 510 137" fill="none" stroke="#e1ffff" stroke-width="4"/><path d="M-30 166Q240 126 510 146" fill="none" stroke="#82d0d2" stroke-width="2" opacity=".75"/></g>
        <path d="M28 246h40m23-16h38m96 22h55m112-15h47" stroke="#b2e3dd" stroke-width="3" stroke-linecap="round"/><path d="M28 258h21m106-13h28m145-4h27m75 16h22" stroke="#70bfc6" stroke-width="2" stroke-linecap="round"/>
        <g id="boat"><image href="assets/img/tide-boat.webp" x="206" y="102" width="88" height="35"/></g>
        <rect id="warm-a" width="480" height="270" fill="#ffc48f" opacity="${tideLight(0)}"/><rect id="warm-b" width="480" height="270" fill="#ff9460" opacity="0"/>
        <path d="M40 62Q240 -26 440 62" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="2 8" stroke-linecap="round" opacity=".9"/>
        ${[0, 1, 2, 3, 4, 5, 6].map(t => { const [cx, cy] = sunPoint(t); return `<circle cx="${cx}" cy="${cy}" r="5" fill="#fff" stroke="${C.ink}" stroke-width="1.5"/>`; }).join('')}
        ${[[0, 40, 96], [3, 240, 52], [6, 440, 96]].map(([t, x, y]) => `<text x="${x}" y="${y}"${t === 3 ? ' data-layout-allow-occlusion data-layout-allow-overlap' : ''} text-anchor="middle" font-size="14" font-weight="700" fill="#fff" stroke="${C.ink}" stroke-width="3.5" paint-order="stroke" stroke-linejoin="round">${timeLabel(t)}</text>`).join('')}
        <g id="sun"><circle r="24" fill="#ffe38a" opacity=".5"/><circle r="14" fill="#ffd04f" stroke="#fff" stroke-width="3"/></g>
        <g id="up" class="arrow"><path d="M88 150V96m-16 18 16-18 16 18" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>
        <g id="down" class="arrow"><path d="M88 96v54m-16-18 16 18 16-18" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`,
  overlay: `<div id="hud"><span id="clock">지금 <b>${[0, 1, 2, 3, 4, 5, 6].map(t => `<span id="c${t}">${timeLabel(t)}</span>`).join('')}</b></span><span class="shot" id="shotA">A · ${timeLabel(0)}</span><span class="shot" id="shotB">B · ${timeLabel(3)}</span></div>
        <div id="flash"></div>
        <div id="note-wrap"><div id="note">관측 모형 · 실제 시각과 달라요</div></div>`,
  tags: [
    tag({ id: 't-pole', x: 1080, y: 360, text: '기둥', sub: '움직이지 않는 기준', to: [1306, 400] }),
    tag({ id: 't-rock', x: 640, y: 470, text: '바위', to: [640, 600] }),
    tag({ id: 't-in', x: 560, y: 300, text: '밀물', sub: '물이 들어와 높아져' }),
    tag({ id: 't-out', x: 560, y: 300, text: '썰물', sub: '물이 빠져 낮아져' }),
  ],
  timeline: `
      tl.set(['#water', '#boat'], { y: ${83 - tideH[0]} }, 0); tl.set('#sun', { x: ${sunPoint(0)[0]}, y: ${sunPoint(0)[1]} }, 0);
      tl.fromTo('#hud', { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, 0.3); tl.set('#c0', { opacity: 1 }, 0.3);
      tl.fromTo('#note', { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.6);
      pop('t-pole', 1.4); pop('t-rock', 1.8); hide('t-rock', 3.3);
      ${shutter('shotA', 2.7)}
      ${UP.map((at, i) => step(i + 1, at, 1.0)).join('\n      ')}
      tl.fromTo('#up', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4, ease: 'expo.out' }, 4.0); pop('t-in', 4.3);
      ${shutter('shotB', 7.2)}
      hide('t-in', 7.8); tl.to('#up', { opacity: 0, duration: 0.2 }, 7.8);
      ${DOWN.map((at, i) => step(i + 4, at, 0.95)).join('\n      ')}
      tl.fromTo('#down', { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.4, ease: 'expo.out' }, 8.4); pop('t-out', 8.7);
      hide('t-out', 11.3); tl.to('#down', { opacity: 0, duration: 0.2 }, 11.3); hide('t-pole', 11.3);`,
  sfx: [[1.42, 'scan', 0.6], [2.72, 'camera', 0.7], [4.32, 'scan', 0.6], [7.22, 'camera', 0.7], [8.72, 'scan', 0.6], [11.67, 'success', 0.8]],
};

// ── 5편 갯벌: 게임 s5a(흔적 표시 세 곳 + 끌어 쓰는 돋보기, src/screens.js · field-stages.css)를 갯벌 그림 같은 자리에.
// 게임 상자(약 830×580, 갯벌 그림 cover)의 생물 자리(src/data.js creatures x·y %)를 1920×1080 화면 좌표로 옮긴 값.
const P5 = { crab: [555, 670], skipper: [1069, 788], reed: [291, 421] };
const LABEL5 = { crab: '구멍과 발자국', skipper: '물가의 움직임', reed: '가느다란 잎' };
const HOME5 = [1364, 486];
const LENS_DY5 = { skipper: -60 }; // 짱뚱어 흔적은 화면 아래쪽이라 돋보기를 조금 위에서 대 자막 상자와 겹치지 않게
const ORDER5 = ['crab', 'skipper', 'reed'];
const AT5 = { crab: 3.55, skipper: 5.6, reed: 7.9 }; // 돋보기가 출발하는 때(0.55초 뒤 도착)
const search = '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6" fill="none" stroke="#fff4d8" stroke-width="2.6"/><path d="m15 15 5 5" stroke="#fff4d8" stroke-width="2.8" stroke-linecap="round"/></svg>';
const film5 = {
  bg: 'mudflat', ask: '갯벌에는 무엇이 살고 있을까?', end: '갯벌은 생물의 집이야', accent: '생물의 집', endX: 760,
  css: `.trace{position:absolute;width:120px;height:120px;margin:-60px 0 0 -60px;z-index:3}
        .trace .dot,.trace .got{position:absolute;inset:0;border-radius:50%;display:grid;place-items:center}
        .trace .dot{border:6px solid #fff4d8;background:#234d48e8;box-shadow:0 0 0 10px #fffdf555,0 6px 16px rgba(23,63,75,.33)} .trace .dot svg{width:60%;height:60%}
        .trace .got{border:6px solid #d5efbd;background:#267355;box-shadow:0 0 0 10px #fffdf555,0 6px 16px rgba(23,63,75,.33);opacity:0} .trace .got img{width:86%;height:86%;object-fit:contain}
        .trace small{position:absolute;left:50%;bottom:calc(100% + 26px);margin-left:-170px;width:340px;padding:12px 10px;border:2px solid #d1bb8c;border-radius:18px;background:#fffaf0f5;color:#234d48;font-size:36px;font-weight:700;line-height:1.2;text-align:center;box-shadow:0 6px 16px #173f4b1a}
        .tw{position:absolute;inset:0;opacity:0}
        #lens{position:absolute;left:0;top:0;width:250px;height:250px;margin:-125px 0 0 -125px;border-radius:50%;border:14px solid #f7dfac;box-shadow:0 0 0 7px #234d48,0 10px 0 #234d4833,0 16px 36px #173f4b55;z-index:5;opacity:0}
        #lens:after{content:'';position:absolute;width:34px;height:88px;right:-4px;bottom:-62px;transform:rotate(-35deg);border-radius:14px;background:#234d48;z-index:-1}
        #lens .lz{position:absolute;inset:0;border-radius:50%;background:center/cover no-repeat;opacity:0}
        #lens .lz.who{background-color:#fffdf5;background-size:contain;background-origin:content-box;padding:20px}`,
  stage: ORDER5.map(id => `<div class="trace" style="left:${P5[id][0]}px;top:${P5[id][1]}px"><div class="tw" id="tr-${id}"><span class="dot" id="dot-${id}">${search}</span><span class="got" id="got-${id}"><img src="assets/img/${id}.webp" alt="" /></span><small id="lb-${id}">${LABEL5[id]}</small></div></div>`).join('\n        ')
    + `\n        <div id="lens">${ORDER5.map(id => `<i class="lz" id="lz-${id}" style="background-image:url('assets/img/trace-${id}.webp')"></i><i class="lz who" id="who-${id}" style="background-image:url('assets/img/${id}.webp')"></i>`).join('')}</div>`,
  tags: [
    tag({ id: 't-crab', x: P5.crab[0], y: P5.crab[1] - 210, text: '게', sub: '집게와 여러 다리' }),
    tag({ id: 't-skip', x: P5.skipper[0], y: P5.skipper[1] - 270, text: '짱뚱어', sub: '위로 솟은 눈' }),
    tag({ id: 't-reed', x: P5.reed[0] + 40, y: P5.reed[1] - 210, text: '갈대', sub: '진흙에 뿌리를 내려' }),
  ],
  timeline: `
      ${ORDER5.map((id, i) => `tl.fromTo('#tr-${id}', { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' }, ${0.3 + i * 0.18});`).join(' ')}
      tl.set('#lens', { x: ${HOME5[0]}, y: ${HOME5[1]} }, 0);
      tl.fromTo('#lens', { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, 3.3);
      ${ORDER5.map((id, i) => { const t = AT5[id], [x, y0] = P5[id], y = y0 + (LENS_DY5[id] || 0), tagId = { crab: 't-crab', skipper: 't-skip', reed: 't-reed' }[id], prev = ORDER5[i - 1];
        return `tl.to('#lens', { x: ${x}, y: ${y}, duration: 0.55, ease: 'power2.inOut' }, ${t}); tl.to('#lb-${id}', { opacity: 0, duration: 0.15 }, ${+(t + 0.3).toFixed(2)});${prev ? ` tl.to('#lb-${prev}', { opacity: 1, duration: 0.2 }, ${+(t + 0.1).toFixed(2)}); tl.to(['#lz-${prev}', '#who-${prev}'], { opacity: 0, duration: 0.15 }, ${t}); tl.to('#dot-${prev}', { opacity: 0, duration: 0.15 }, ${+(t + 0.1).toFixed(2)}); tl.to('#got-${prev}', { opacity: 1, duration: 0.2 }, ${+(t + 0.1).toFixed(2)});` : ''}
      tl.to('#lz-${id}', { opacity: 1, duration: 0.18 }, ${+(t + 0.55).toFixed(2)}); tl.to('#who-${id}', { opacity: 1, duration: 0.25 }, ${+(t + 1.2).toFixed(2)}); pop('${tagId}', ${+(t + 1.35).toFixed(2)}); hide('${tagId}', ${i < 2 ? +(AT5[ORDER5[i + 1]] - 0.1).toFixed(2) : 10.45});`; }).join('\n      ')}
      tl.to(['#lz-reed', '#who-reed'], { opacity: 0, duration: 0.15 }, 10.55); tl.to('#dot-reed', { opacity: 0, duration: 0.15 }, 10.65); tl.to('#got-reed', { opacity: 1, duration: 0.2 }, 10.65); tl.to('#lb-reed', { opacity: 1, duration: 0.2 }, 10.65);
      tl.to('#lens', { x: ${HOME5[0]}, y: ${HOME5[1]}, opacity: 0, scale: 0.5, duration: 0.5, ease: 'power2.in' }, 10.55);
      tl.fromTo(['#got-crab', '#got-skipper', '#got-reed'], { scale: 1 }, { scale: 1.12, duration: 0.2, yoyo: true, repeat: 1, stagger: 0.12 }, 10.95);`,
  sfx: [[0.32, 'drop', 0.5], [3.32, 'pickup', 0.6], [4.12, 'scan', 0.6], [4.77, 'reveal', 0.6], [6.17, 'scan', 0.6], [6.82, 'reveal', 0.6], [8.47, 'scan', 0.6], [9.12, 'reveal', 0.6], [11.67, 'success', 0.8]],
};

export const films = { 1: film1, 2: film2, 3: film3, 4: film4, 5: film5 };
