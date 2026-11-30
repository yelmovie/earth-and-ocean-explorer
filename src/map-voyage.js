import { tideHeight } from './data.js';
import { hubDoors, hubDistance, canStandInHub } from './hub-world.js';

// 조사선 항로(2026-11-30). 좌표는 hub-world.js와 같은 960×540 섬 그림 위에서 눈으로 맞췄다.
// 부두는 문 앞(길 그래프 위)에서 계단·모래사장·잔교를 지나 배가 매인 물가까지 걸어가는 짧은 길이다.
// 항로는 섬을 위쪽만 빼고 서쪽 → 갯벌 수로 → 남쪽 바다 → 동쪽 바위 사이로 이어진다(위쪽 해안은 숲과 절벽이라 배가 닿지 않는다).
export const seaLane = [
  { x: 105, y: 255 }, { x: 55, y: 288 }, { x: 28, y: 345 }, { x: 24, y: 398 }, { x: 45, y: 418 },
  { x: 70, y: 405 }, { x: 120, y: 415 }, { x: 175, y: 428 }, { x: 230, y: 440 }, { x: 255, y: 470 },
  { x: 300, y: 488 }, { x: 336, y: 524 }, { x: 450, y: 528 }, { x: 560, y: 530 }, { x: 650, y: 515 },
  { x: 765, y: 500 }, { x: 815, y: 478 }, { x: 838, y: 440 }, { x: 836, y: 404 }, { x: 818, y: 378 },
];
// door는 hubDoors 순서. 물 표본 실험실(1)은 숲 한가운데라 부두가 없고 걸어서만 간다.
// steps는 문 앞에서 배까지 걸어가는 길(계단·모래사장·잔교), lane은 배가 서는 항로 점이다.
export const docks = [
  { id: 'west', door: 0, lane: 0, steps: [{ x: 172, y: 160 }, { x: 145, y: 172 }, { x: 136, y: 198 }, { x: 140, y: 228 }] },
  // 갯벌 탐사구역은 물때를 탄다. 밀물이면 배가 건물 앞 계단 밑까지 들어오고,
  // 썰물이면 물이 빠져 드러난 갯벌 돌길을 걸어 바다 끝에 선 배까지 간다(low).
  { id: 'mudflat', door: 4, lane: 8, steps: [{ x: 268, y: 396 }, { x: 258, y: 405 }, { x: 248, y: 422 }],
    low: { lane: 11, steps: [{ x: 268, y: 396 }, { x: 258, y: 405 }, { x: 248, y: 422 }, { x: 236, y: 440 }, { x: 232, y: 462 }, { x: 246, y: 486 }, { x: 278, y: 496 }, { x: 308, y: 506 }, { x: 322, y: 515 }] } },
  { id: 'pier', door: 3, lane: 15, steps: [{ x: 605, y: 418 }, { x: 655, y: 440 }, { x: 700, y: 458 }, { x: 745, y: 478 }] },
  // 해안 조사구역은 건물 앞 돌계단으로 내려가 모래사장 끝 얕은 물에서 탄다(동쪽 잔교 밑은 바위라 배를 댈 자리가 없다).
  { id: 'east', door: 2, lane: 19, steps: [{ x: 752, y: 292 }, { x: 753, y: 314 }, { x: 760, y: 340 }, { x: 780, y: 360 }, { x: 797, y: 371 }] },
];
// 문 앞에서 이만큼(길 거리) 안에 있을 때만 배를 탄다. 섬 가운데에서는 걷는 편이 자연스럽다.
export const DOCK_REACH = 120;
export const SAIL_SPEED = 0.4, WALK_SPEED = 0.13;
// 물 높이가 이보다 낮으면(0~1) 갯벌이 드러난 썰물로 본다. 그림(drawTide)에서 갯벌 길이 보이기 시작하는 값과 같다.
export const LOW_TIDE = .45;
/** 지금 물때에서 이 부두의 배 자리와 걸어갈 길. */
export const berthOf = (dock, level = 1) => (level < LOW_TIDE && dock.low) || dock;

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
 * level은 지금 물 높이(0~1). 썰물이면 서쪽 갯벌 수로가 말라 서쪽 부두로는 배가 다니지 못한다.
 * 배를 탈 수 없으면(부두가 없는 문, 부두에서 먼 곳, 같은 부두, 마른 수로) null을 돌려주고 원래처럼 걷는다. 걸어서는 언제나 갈 수 있다.
 */
export function planVoyage(from, doorIndex, findPath, level = 1) {
  const dest = docks.find(d => d.door === doorIndex), dry = level < LOW_TIDE;
  if (!dest || dry && dest.id === 'west') return null;
  let best = null;
  for (const origin of docks) {
    if (origin === dest || dry && origin.id === 'west') continue;
    const walk = findPath(from, hubDoors[origin.door]);
    if (!walk.length) continue;
    const length = routeLength(walk);
    if (length <= DOCK_REACH && (!best || length < best.length)) best = { origin, walk, length };
  }
  if (!best) return null;
  const { origin, walk } = best, start = berthOf(origin, level), end = berthOf(dest, level);
  const sea = laneRoute(start.lane, end.lane), last = sea.length - 1, door = hubDoors[dest.door];
  return {
    origin: docks.indexOf(origin), dest: docks.indexOf(dest),
    path: [
      ...walk,
      ...start.steps.map(p => ({ ...p, free: true })),
      { ...sea[0], free: true, board: true, dock: docks.indexOf(origin) },
      ...sea.slice(1).map((p, i) => ({ ...p, free: true, sail: true, ...(i + 1 === last ? { unboard: true, dock: docks.indexOf(dest) } : {}) })),
      ...[...end.steps].reverse().map(p => ({ ...p, free: true })),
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
// 물 높이가 이 이상이면(0~1) 밀물 그림이 완전히 덮인다(drawTide).
export const HIGH_TIDE = .85;
/**
 * 다이얼·안내 문구가 읽는 관측 상태(2026-11-30). 갯벌 그림(drawTide)·배 자리(berthOf)와 같은 문턱값을 쓴다.
 * 밀물·썰물은 물이 움직이는 방향이고, 물 높이와 길이 잠겼는지는 따로 말한다(막 들어오기 시작한 밀물은 아직 물이 낮다).
 */
export function tideView(phase) {
  const level = tideFraction(phase), rising = tideRising(phase), covered = level >= LOW_TIDE;
  return {
    level, rising, covered, flow: rising ? '밀물' : '썰물',
    water: level >= HIGH_TIDE ? '물 높음' : covered ? '물 중간' : '물 낮음',
    path: covered ? '갯벌 길이 물에 잠겼어요' : '갯벌 길이 드러났어요',
  };
}
/** 예측을 확인할 수 있는 장면: 물이 충분히 높거나 낮을 때만 그 장면에 닿았다고 본다. */
export const tideSceneAt = level => level >= HIGH_TIDE ? 'high' : level <= .15 ? 'low' : null;
/** 그 장면에서 갯벌 길의 실제 모습(예측 보기와 같은 값). */
export const tideSceneTruth = scene => scene === 'high' ? 'covered' : 'open';
// 지도에 들어올 때마다 물때가 한 칸 반씩 바뀐다(앱을 연 동안만 기억하고 저장하지 않는다).
let entryPhase = -.5;
export const nextEntryTide = () => (entryPhase = wrap(entryPhase + 1.5));

// ---------------- 그림(2026-11-30 2차) ----------------
// 눈에 보이는 요소는 전부 그림이다(public/assets/map-ui, 원본·프롬프트는 docs/MAP-UPGRADE-20261130.md). 코드는 배치·움직임·빛만 맡는다.
const arts = {};
export function mapArt(name) {
  if (arts[name] || typeof Image === 'undefined') return arts[name];
  const image = new Image(); image.decoding = 'async';
  image.src = `${import.meta.env?.BASE_URL ?? '/'}assets/map-ui/${name}.webp`;
  return (arts[name] = image);
}
const ready = image => !!image && image.complete && image.naturalWidth > 0;
/** 그림을 발 기준(가운데 아래)으로 그린다. width는 지도 좌표 폭. */
export function stamp(c, name, x, y, width, { alpha = 1, flip = false, rotate = 0, anchorY = 1, scale = 1 } = {}) {
  const image = mapArt(name);
  if (!ready(image) || alpha <= 0) return false;
  const w = width * scale, h = w * image.naturalHeight / image.naturalWidth;
  c.save(); c.globalAlpha *= alpha; c.translate(x, y); if (rotate) c.rotate(rotate); if (flip) c.scale(-1, 1);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.drawImage(image, -w / 2, -h * anchorY, w, h); c.restore();
  return true;
}
export function preloadMapArt() { ['boat-crew', 'boat-empty', 'tide-high', 'tide-low', 'fx-buoy', 'fx-shell', 'fx-splash', 'fx-sparkle', 'fx-post', 'fx-wake', 'badge-pin', 'party-bunting', 'party-pennant'].forEach(mapArt); }

// 왼쪽 아래 갯벌. 지도 그림의 이 조각(0,270 ~ 405,540)을 같은 구도로 다시 그린 밀물·썰물 그림을 물때에 따라 겹친다.
// 밀물: 얕은 물에 잠기고 키 큰 갈대는 물 위로 보인다(tide-walk-rules.js와 같은 표현). 썰물: 젖은 갯벌 길과 게·조개가 드러난다.
const mudflat = [[0, 286], [72, 292], [132, 316], [188, 308], [207, 331], [199, 366], [215, 404], [262, 420], [303, 442], [336, 470], [376, 492], [342, 518], [268, 540], [0, 540]];
const TIDE_BOX = { x: 0, y: 270, w: 405, h: 270 };
const tideLayers = {};
// 그림 가장자리가 지도와 부드럽게 이어지도록 갯벌 모양으로 한 번만 오려 둔다.
function tideLayer(name) {
  if (tideLayers[name] || typeof document === 'undefined') return tideLayers[name];
  const image = mapArt(name);
  if (!ready(image)) return null;
  const layer = document.createElement('canvas'); layer.width = TIDE_BOX.w * 2; layer.height = TIDE_BOX.h * 2;
  const g = layer.getContext('2d');
  if (!g) return null;
  g.scale(2, 2); g.translate(-TIDE_BOX.x, -TIDE_BOX.y);
  // 흐림 필터가 없는 브라우저에서도 가장자리가 부드럽도록 선 굵기를 줄여 가며 겹쳐 칠한다.
  g.lineJoin = 'round'; g.fillStyle = g.strokeStyle = '#000';
  const trace = () => { g.beginPath(); mudflat.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  g.globalAlpha = .22; for (const width of [18, 13, 8, 4]) { trace(); g.lineWidth = width; g.stroke(); g.fill(); }
  g.globalAlpha = 1; trace(); g.fill();
  g.globalCompositeOperation = 'source-in'; g.imageSmoothingQuality = 'high';
  g.drawImage(image, TIDE_BOX.x, TIDE_BOX.y, TIDE_BOX.w, TIDE_BOX.h);
  return (tideLayers[name] = layer);
}
export function drawTide(c, phase, t, reduced) {
  const level = tideFraction(phase), dry = Math.max(0, 1 - level / LOW_TIDE), wet = Math.min(1, level / HIGH_TIDE);
  c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  const lowArt = dry > 0 && tideLayer('tide-low'), highArt = wet > 0 && tideLayer('tide-high');
  if (lowArt) { c.globalAlpha = dry; c.drawImage(lowArt, TIDE_BOX.x, TIDE_BOX.y, TIDE_BOX.w, TIDE_BOX.h); }
  if (highArt) { c.globalAlpha = wet; c.drawImage(highArt, TIDE_BOX.x, TIDE_BOX.y, TIDE_BOX.w, TIDE_BOX.h); }
  c.restore();
  if (dry > .5 && !reduced) { // 젖은 갯벌 위 반짝임이 길을 따라 차례로 켜진다
    for (const [i, [x, y]] of [[86, 396], [70, 432], [112, 458], [162, 480], [214, 500]].entries()) {
      const glint = Math.max(0, Math.sin(t / 420 - i * 1.1));
      stamp(c, 'fx-sparkle', x, y, 9, { alpha: glint * (dry - .5) * 2, anchorY: .5, scale: .6 + glint * .5 });
    }
  }
}

// ---------------- 조사선 ----------------
export const BOAT_WIDTH = 104;
/** 조사선. crew: 부리와 모아가 탄 그림. festive: 카드 앨범 완성 장식(금빛 깃발). dip: 타고 내릴 때 살짝 잠겼다 뜨는 정도(0~1). */
export function drawBoat(c, { x, y, facing = 1, moving = false, crew = false, festive = false, dip = 0 }, t, reduced) {
  const bob = reduced ? 0 : Math.sin(t / 320) * 1.1, sink = dip * 3;
  if (moving && !reduced) { // 배 뒤로 퍼지는 물살(그림은 뾰족한 쪽이 아래라 뱃머리 쪽으로 돌린다)
    const pulse = (t / 260) % 1;
    stamp(c, 'fx-wake', x - facing * 46, y + 6, 46, { alpha: .85, rotate: facing > 0 ? -Math.PI / 2 : Math.PI / 2, anchorY: .5, scale: .9 + pulse * .25 });
    stamp(c, 'fx-wake', x - facing * 70, y + 6, 46, { alpha: .5 * (1 - pulse), rotate: facing > 0 ? -Math.PI / 2 : Math.PI / 2, anchorY: .5, scale: 1.1 + pulse * .4 });
  }
  if (!stamp(c, crew ? 'boat-crew' : 'boat-empty', x, y + 14 + bob + sink, BOAT_WIDTH, { flip: facing < 0 })) return;
  if (festive) stamp(c, 'party-pennant', x - facing * 30, y - 16 + bob + sink, 22, { flip: facing < 0 });
}
// 타고 내릴 때: 물보라가 튀고(1단계) 반짝임이 남는다(2단계). start는 시작 시각(ms).
export function drawSplash(c, { x, y, start }, t, reduced) {
  const age = (t - start) / 620;
  if (age < 0 || age > 1.6) return false;
  if (age <= 1) stamp(c, 'fx-splash', x, y + 10, 62, { alpha: reduced ? .9 * (1 - age) : Math.min(1, 2.4 * (1 - age)), scale: reduced ? 1 : .5 + age * .75 });
  if (age > .35) stamp(c, 'fx-sparkle', x + 20, y - 22 - (age - .35) * 14, 22, { alpha: Math.max(0, 1 - (age - .35) / 1.25), anchorY: .5, scale: reduced ? 1 : .6 + (age - .35) * .5 });
  return true;
}
// 부두마다 밧줄 말뚝과 등불: 배가 닿는 곳이라는 표시.
export function drawDockPosts(c) {
  for (const dock of docks) { const p = dock.steps.at(-1); stamp(c, 'fx-post', p.x + (dock.id === 'pier' ? 10 : -9), p.y + 2, 17); }
}
// 남은 길: 뭍은 조개 표식, 바다는 부표. 가는 동안 출렁인다.
export function drawRoute(c, route, t, reduced) {
  let offset = reduced ? 0 : (t / 70) % 22, walked = 0, index = 0;
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1], b = route[i], length = hubDistance(a, b), sea = !!(b.sail || b.board), gap = sea ? 22 : 16;
    let d = offset;
    for (; d < length; d += gap) {
      if (walked + d < 24) continue;
      const x = a.x + (b.x - a.x) * d / length, y = a.y + (b.y - a.y) * d / length, wave = reduced ? 0 : Math.sin(t / 300 + index++) * 1;
      stamp(c, sea ? 'fx-buoy' : 'fx-shell', x, y + 4 + (sea ? wave : 0), sea ? 12 : 9);
    }
    offset = d - length; walked += length;
  }
}
// 도착 표시: 목적지 문 앞에 금빛 핀이 통통 뛴다.
export function drawPin(c, point, t, reduced) {
  const hop = reduced ? 0 : Math.abs(Math.sin(t / 380)) * 5;
  stamp(c, 'badge-pin', point.x, point.y - 8 - hop, 26);
}
// 카드 앨범 완성 장식: 남쪽 잔교에 축하 깃발 줄.
export function drawBunting(c, t, reduced) {
  stamp(c, 'party-bunting', 700, 452, 104, { rotate: .4 + (reduced ? 0 : Math.sin(t / 900) * .012), anchorY: .5 });
}
