import { tideHeight } from './data.js';
import { hubDoors, hubDistance, canStandInHub } from './hub-world.js';

// 조사선 항로(2026-11-30). 좌표는 hub-world.js와 같은 960×540 섬 그림 위에서 눈으로 맞췄다.
// 부두는 문 앞(길 그래프 위)에서 계단·모래사장·잔교를 지나 배가 매인 물가까지 걸어가는 짧은 길이다.
// 항로는 섬을 위쪽만 빼고 서쪽 → 갯벌 수로 → 남쪽 바다 → 동쪽 바위 사이로 이어진다(위쪽 해안은 숲과 절벽이라 배가 닿지 않는다).
export const seaLane = [
  { x: 105, y: 255 }, { x: 55, y: 288 }, { x: 28, y: 345 }, { x: 24, y: 398 }, { x: 45, y: 418 },
  { x: 70, y: 405 }, { x: 120, y: 415 }, { x: 175, y: 428 }, { x: 215, y: 447 }, { x: 255, y: 470 },
  { x: 300, y: 486 }, { x: 360, y: 505 }, { x: 450, y: 528 }, { x: 560, y: 530 }, { x: 650, y: 515 },
  { x: 765, y: 500 }, { x: 820, y: 470 }, { x: 840, y: 420 }, { x: 835, y: 385 }, { x: 842, y: 352 }, { x: 858, y: 328 },
];
// door는 hubDoors 순서. 물 표본 실험실(1)은 숲 한가운데라 부두가 없고 걸어서만 간다.
export const docks = [
  { id: 'west', door: 0, lane: 0, steps: [{ x: 172, y: 160 }, { x: 145, y: 172 }, { x: 136, y: 198 }, { x: 140, y: 228 }] },
  { id: 'mudflat', door: 4, lane: 5, steps: [{ x: 232, y: 350 }, { x: 200, y: 322 }, { x: 160, y: 330 }, { x: 120, y: 345 }, { x: 92, y: 375 }] },
  { id: 'pier', door: 3, lane: 15, steps: [{ x: 605, y: 418 }, { x: 655, y: 440 }, { x: 700, y: 458 }, { x: 745, y: 478 }] },
  { id: 'east', door: 2, lane: 20, steps: [{ x: 800, y: 282 }, { x: 840, y: 292 }, { x: 868, y: 302 }] },
];
// 문 앞에서 이만큼(길 거리) 안에 있을 때만 배를 탄다. 섬 가운데에서는 걷는 편이 자연스럽다.
export const DOCK_REACH = 120;
export const SAIL_SPEED = 0.4, WALK_SPEED = 0.13;

const routeLength = route => route.reduce((sum, p, i) => i ? sum + hubDistance(route[i - 1], p) : 0, 0);
export const nearestDock = point => docks.reduce((best, dock, i) => hubDistance(point, hubDoors[dock.door]) < hubDistance(point, hubDoors[docks[best].door]) ? i : best, 0);
export const nearestLane = point => seaLane.reduce((best, p, i) => hubDistance(point, p) < hubDistance(point, seaLane[best]) ? i : best, 0);

/** 둥근 항로: 항로 점 사이를 Catmull-Rom으로 메운다. 첫 점과 끝 점은 그대로 지난다. */
export function smoothRoute(points, per = 5) {
  if (points.length < 3) return points.map(p => ({ x: p.x, y: p.y }));
  const out = [{ x: points[0].x, y: points[0].y }];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i], p1 = points[i], p2 = points[i + 1], p3 = points[i + 2] ?? p2;
    for (let k = 1; k <= per; k++) {
      const t = k / per, t2 = t * t, t3 = t2 * t;
      const f = (a, b, c, d) => .5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push({ x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y) });
    }
  }
  return out;
}
export function laneRoute(from, to) {
  const a = Math.min(from, to), b = Math.max(from, to), part = seaLane.slice(a, b + 1);
  return smoothRoute(from <= to ? part : part.reverse());
}

/**
 * 문(doorIndex)까지 조사선을 타는 길. 걷는 구간은 기존 길찾기(findPath) 그대로, 부두 길과 바닷길은 free 점이다.
 * board: 이 점(출발 부두의 배)에 닿으면 배에 탄다. unboard: 이 점(도착 부두의 배)에 닿으면 내린다.
 * 배를 탈 수 없으면(부두가 없는 문, 부두에서 먼 곳, 같은 부두) null을 돌려주고 원래처럼 걷는다.
 */
export function planVoyage(from, doorIndex, findPath) {
  const dest = docks.find(d => d.door === doorIndex);
  if (!dest) return null;
  let best = null;
  for (const origin of docks) {
    if (origin === dest) continue;
    const walk = findPath(from, hubDoors[origin.door]);
    if (!walk.length) continue;
    const length = routeLength(walk);
    if (length <= DOCK_REACH && (!best || length < best.length)) best = { origin, walk, length };
  }
  if (!best) return null;
  const { origin, walk } = best, sea = laneRoute(origin.lane, dest.lane), last = sea.length - 1;
  const door = hubDoors[dest.door];
  return {
    origin: docks.indexOf(origin), dest: docks.indexOf(dest),
    path: [
      ...walk,
      ...origin.steps.map(p => ({ ...p, free: true })),
      { ...sea[0], free: true, board: true, dock: docks.indexOf(origin) },
      ...sea.slice(1).map((p, i) => ({ ...p, free: true, sail: true, ...(i + 1 === last ? { unboard: true, dock: docks.indexOf(dest) } : {}) })),
      ...[...dest.steps].reverse().map(p => ({ ...p, free: true })),
      { x: door.x, y: door.y, free: true },
    ],
  };
}
/** 배를 타는 길 위에 있어서 다른 조작으로 끊으면 물 위에 남는 상태인가. */
export const midVoyage = (pos, path) => !!path[0]?.free || !canStandInHub(pos);

// ---------------- 물때(살아 있는 지도) ----------------
// data.js tideHeight와 같은 학습용 관측 모형(한 칸 2시간, 06:00~18:00). 6칸이 지나면 다시 06:00부터.
// 지도 연출일 뿐 이동·입장·저장에는 쓰지 않는다.
export const TIDE_SLOTS = 6;
const wrap = phase => ((phase % TIDE_SLOTS) + TIDE_SLOTS) % TIDE_SLOTS;
export function tideLevelAt(phase) {
  const p = wrap(phase), i = Math.floor(p);
  return tideHeight(i) + (tideHeight(i + 1) - tideHeight(i)) * (p - i);
}
const low = tideHeight(0), high = Math.max(...Array.from({ length: 7 }, (_, i) => tideHeight(i)));
export const tideFraction = phase => (tideLevelAt(phase) - low) / (high - low);
/** 물이 들어오는 중(밀물)인가. 모형에서 06:00~12:00은 높아지고 12:00~18:00은 낮아진다. */
export const tideRising = phase => tideLevelAt(phase + .01) > tideLevelAt(phase);
export function tideClock(phase) {
  const minutes = 6 * 60 + Math.floor(wrap(phase) * 12) * 10;
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}
// 지도에 들어올 때마다 물때가 한 칸 반씩 바뀐다(앱을 연 동안만 기억하고 저장하지 않는다).
let entryPhase = -.5;
export const nextEntryTide = () => (entryPhase = wrap(entryPhase + 1.5));

// 왼쪽 아래 갯벌. 물이 들어오면 이 구역이 얕은 물에 잠기고, 키 큰 갈대는 물 위로 보인다(tide-walk-rules.js와 같은 표현).
const mudflat = [[0, 288], [70, 294], [130, 318], [185, 310], [205, 332], [198, 365], [214, 404], [262, 420], [302, 442], [334, 470], [372, 492], [338, 516], [262, 540], [0, 540]];
// 썰물 때 드러나는 갯벌 길(잔교 끝에서 갯벌 안쪽으로)과 생물 구멍.
const mudTrail = [{ x: 92, y: 378 }, { x: 62, y: 425 }, { x: 105, y: 455 }, { x: 160, y: 478 }, { x: 215, y: 500 }];
const holes = [[58, 440], [126, 466], [184, 490], [232, 506], [86, 470]];
let mask = null;
function tideMask() {
  if (mask || typeof document === 'undefined') return mask;
  mask = document.createElement('canvas'); mask.width = 960; mask.height = 540;
  const g = mask.getContext('2d');
  if (!g) return (mask = null);
  g.filter = 'blur(7px)'; g.fillStyle = '#46c3d3';
  g.beginPath(); mudflat.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill();
  return mask;
}
const critterArt = {};
function critter(name) {
  if (critterArt[name] || typeof Image === 'undefined') return critterArt[name];
  const image = new Image(); image.decoding = 'async';
  image.src = `${import.meta.env?.BASE_URL ?? '/'}assets/illustrations/${name}.webp`;
  return (critterArt[name] = image);
}
export function drawTide(c, phase, t, reduced) {
  const level = tideFraction(phase), art = tideMask();
  if (art) { c.save(); c.globalAlpha = .1 + .52 * level; c.drawImage(art, 0, 0); c.restore(); }
  if (level > .2) { // 잔물결
    c.save(); c.beginPath(); mudflat.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.clip();
    c.strokeStyle = `rgba(235,252,255,${.45 * level})`; c.lineWidth = 1.2; c.lineCap = 'round';
    const drift = reduced ? 0 : (t / 90) % 40;
    for (let y = 300; y < 540; y += 22) for (let x = -40 + ((y / 22) % 2) * 20; x < 380; x += 40) {
      const px = x + drift; c.beginPath(); c.moveTo(px, y); c.quadraticCurveTo(px + 6, y - 3, px + 12, y); c.stroke();
    }
    c.restore();
  }
  const dry = Math.max(0, 1 - level / .38); // 썰물에 가까울수록 1
  if (!dry) return;
  c.save(); c.globalAlpha = dry;
  for (const [x, y] of holes) { c.fillStyle = '#4a3a2a'; c.beginPath(); c.ellipse(x, y, 3.2, 1.7, 0, 0, Math.PI * 2); c.fill(); }
  const sparkle = reduced ? 0 : (t / 120) % 12;
  for (let i = 1; i < mudTrail.length; i++) {
    const a = mudTrail[i - 1], b = mudTrail[i], length = hubDistance(a, b);
    for (let d = sparkle; d < length; d += 12) {
      const x = a.x + (b.x - a.x) * d / length, y = a.y + (b.y - a.y) * d / length;
      c.fillStyle = '#5b3f1466'; c.beginPath(); c.ellipse(x, y + 1, 3, 2, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffeaa0'; c.beginPath(); c.ellipse(x, y, 2.3, 1.5, 0, 0, Math.PI * 2); c.fill();
    }
  }
  const peek = reduced ? 0 : Math.sin(t / 700) * 1.2;
  for (const [name, x, y, h] of [['crab', 118, 470, 14], ['skipper', 196, 492, 12]]) {
    const image = critter(name);
    if (image?.complete && image.naturalWidth) { const w = h * image.naturalWidth / image.naturalHeight; c.drawImage(image, x - w / 2, y - h + peek, w, h); }
  }
  c.restore();
}

// ---------------- 조사선 그림 ----------------
let boatArt = null;
function boatImage() {
  if (boatArt || typeof Image === 'undefined') return boatArt;
  boatArt = new Image(); boatArt.decoding = 'async';
  boatArt.src = `${import.meta.env?.BASE_URL ?? '/'}assets/illustrations/tide-boat.webp`;
  return boatArt;
}
export const BOAT_WIDTH = 84;
/** 배 몸통. 배에 탄 인물을 먼저 그린 뒤 그려서 허리 아래를 가린다. festive: 카드 앨범 완성 장식(금빛 깃발). */
export function drawBoat(c, { x, y, facing = 1, moving = false, festive = false }, t, reduced) {
  const image = boatImage(), bob = reduced ? 0 : Math.sin(t / 320) * 1.1;
  if (moving && !reduced) { // 뱃머리 물결과 뒤로 남는 물길
    c.save(); c.strokeStyle = '#ffffffc0'; c.lineWidth = 1.6; c.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const back = 18 + i * 11 + (t / 40) % 11, spread = 4 + i * 3; c.globalAlpha = .7 - i * .2; c.beginPath(); c.moveTo(x - facing * back, y + 6 - spread); c.quadraticCurveTo(x - facing * (back + 5), y + 6, x - facing * back, y + 6 + spread); c.stroke(); }
    c.restore();
  }
  c.save(); c.fillStyle = '#0c4d5c40'; c.beginPath(); c.ellipse(x, y + 9, BOAT_WIDTH * .48, 4, 0, 0, Math.PI * 2); c.fill(); c.restore();
  c.save(); c.translate(x, y + bob); if (facing < 0) c.scale(-1, 1);
  if (festive) { // 돛대 위 금빛 깃발
    c.fillStyle = '#7b5a36'; c.fillRect(14, -40, 2, 30);
    const flap = reduced ? 0 : Math.sin(t / 160) * 2;
    c.fillStyle = '#ffd35a'; c.beginPath(); c.moveTo(16, -40); c.lineTo(30, -35 + flap); c.lineTo(16, -30); c.closePath(); c.fill();
    c.fillStyle = '#36bfd7'; c.beginPath(); c.arc(21, -35 + flap / 2, 2.2, 0, Math.PI * 2); c.fill();
  }
  if (image?.complete && image.naturalWidth) { const h = BOAT_WIDTH * image.naturalHeight / image.naturalWidth; c.drawImage(image, -BOAT_WIDTH / 2, 10 - h, BOAT_WIDTH, h); }
  else { c.fillStyle = '#e8d3a6'; c.beginPath(); c.moveTo(-32, -8); c.lineTo(32, -10); c.lineTo(24, 10); c.lineTo(-26, 10); c.closePath(); c.fill(); }
  c.restore();
}
// 카드 앨범 완성 장식: 남쪽 잔교에 축하 깃발 줄.
export function drawBunting(c, t, reduced) {
  const a = { x: 652, y: 418 }, b = { x: 748, y: 458 }, colors = ['#ffd35a', '#36bfd7', '#f2b2a6', '#aad692', '#ffffff'];
  c.save(); c.strokeStyle = '#6b4f33'; c.lineWidth = 1;
  c.beginPath(); c.moveTo(a.x, a.y); c.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + 9, b.x, b.y); c.stroke();
  for (let i = 1; i < 10; i++) {
    const k = i / 10, x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k + 9 * 4 * k * (1 - k) * .5, sway = reduced ? 0 : Math.sin(t / 260 + i) * 1.2;
    c.fillStyle = colors[i % colors.length]; c.beginPath(); c.moveTo(x - 3, y); c.lineTo(x + 3, y); c.lineTo(x + sway, y + 7); c.closePath(); c.fill();
  }
  c.restore();
}
