import { terrains } from './data.js';
// 3장 비교 「특징 맞춰 찍기」(2026-12-25): 사진 위 카메라 틀을 그 지형의 특징(깎인 면·모래·입구·구멍)에 맞춰야 「찰칵」이 빛난다.
// 틀은 끌거나, 사진을 눌러 옮기거나, 화살표 단추로 옮긴다. 자리는 이번 방문에만 두고(저장 안 함), 찰칵하면 그 자리가 핀으로 저장된다.
export const AIM_SIZE = 36; // 틀 한 변, 사진 칸의 %
const STEP = 10;
let aim = null; // { id, x, y } 사진 칸 기준 %(틀 가운데)
const half = AIM_SIZE / 2, clamp = v => Math.max(half, Math.min(100 - half, v));
// 도전 문제의 새 사진(2026-12-25 고도화 3①): 틀 가운데가 놓인 곳을 기존 보기 번호로 바꾼다(절벽 면 '1' — 오른쪽은 위 끝까지 절벽이라 두 칸, 둥근 돌 바닷가 '2'). 바다·하늘이면 null.
export const AIM_CHALLENGES = { 'new-cliff': { start: [20, 30], iw: 1200, ih: 900, regions: [['1', [50, 6, 100, 66]], ['1', [32, 24, 100, 66]], ['2', [30, 66, 100, 84]]], look: '바다나 하늘 말고, 땅이 어떻게 생겼는지 보이는 곳을 찾아봐요.' } };
const targetOf = id => { const t = terrains.find(t => t.id === id); return t ? { ...t.aim, id, terrain: t } : AIM_CHALLENGES[id] && { ...AIM_CHALLENGES[id], id }; };
export const aimAt = t => (aim?.id === t.id ? aim : (aim = { id: t.id, x: (t.aim ?? t).start[0], y: (t.aim ?? t).start[1] }));
export const resetAim = () => { aim = null; };
// 사진 칸(960×720 그림을 cover로 채움)의 % 자리를 그림의 % 자리로 바꾼다. 칸 비율이 화면마다 달라도 같은 곳을 가리킨다.
export function toImage(p, w, h, iw = 960, ih = 720) {
  const s = Math.max(w / iw, h / ih), W = iw * s, H = ih * s;
  return { x: ((p.x / 100) * w - (w - W) / 2) / W * 100, y: ((p.y / 100) * h - (h - H) / 2) / H * 100 };
}
// shortcut: 예전 파노라마 조각 사진(photoVersion 1)은 특징 자리를 재지 않고 어디든 받는다. 새 앨범(2)만 잰다.
export function aimRegion(c, p, w, h) {
  const q = toImage(p, w, h, c.iw, c.ih);
  return c.regions.find(([, [x1, y1, x2, y2]]) => q.x >= x1 && q.x <= x2 && q.y >= y1 && q.y <= y2)?.[0] ?? null;
}
export function aimed(t, p, w, h, version = 2) {
  if (version !== 2) return true;
  const q = toImage(p, w, h), [x1, y1, x2, y2] = t.aim.box;
  return q.x >= x1 && q.x <= x2 && q.y >= y1 && q.y <= y2;
}
const hit = (t, p, r, d) => t.terrain ? aimed(t.terrain, p, r.width, r.height, d.photoVersion) : aimRegion(t, p, r.width, r.height);
function place(app, d, x, y) {
  const view = app.querySelector('.coast-aim'), t = targetOf(view?.dataset.aim);
  if (!t) return false;
  aim = { id: t.id, x: clamp(x), y: clamp(y) };
  const frame = view.querySelector('.coast-frame');
  frame.style.left = `${aim.x}%`; frame.style.top = `${aim.y}%`;
  return syncAim(app, d);
}
// 도전 사진은 맞았는지 미리 알려 주지 않는다(찰칵을 늘 켜 둔다). 지형 비교 사진만 특징에 맞으면 금빛이 된다.
export function syncAim(app, d) {
  const view = app.querySelector('.coast-aim'), t = targetOf(view?.dataset.aim);
  if (!t) return false;
  const ok = Boolean(hit(t, aimAt(t), view.getBoundingClientRect(), d));
  if (!t.terrain) return ok;
  view.querySelector('.coast-frame')?.classList.toggle('is-ready', ok);
  app.querySelector('[data-action="aim-shot"]')?.classList.toggle('is-ready', ok);
  return ok;
}
export function nudgeAim(app, d, dir) {
  const t = targetOf(app.querySelector('.coast-aim')?.dataset.aim);
  if (!t) return;
  const p = aimAt(t), [dx, dy] = { up: [0, -STEP], down: [0, STEP], left: [-STEP, 0], right: [STEP, 0] }[dir] ?? [0, 0];
  place(app, d, p.x + dx, p.y + dy);
}
// 찰칵: 맞았으면 핀 자리({x,y})를, 아니면 null을 돌려준다(막지 않고 다시 볼 곳만 알려 주는 것은 부르는 쪽이 한다).
// 도전 사진: 틀이 놓인 곳의 보기 번호(아무 데도 아니면 null)와 그때 다시 볼 곳.
export function shootRegion(app) {
  const view = app.querySelector('.coast-aim'), t = targetOf(view?.dataset.aim);
  if (!t || t.terrain) return null;
  const r = view.getBoundingClientRect();
  return { value: aimRegion(t, aimAt(t), r.width, r.height), look: t.look };
}
export function shootAim(app, d) {
  const view = app.querySelector('.coast-aim'), t = terrains.find(t => t.id === view?.dataset.aim);
  if (!t) return null;
  const r = view.getBoundingClientRect(), p = aimAt(t);
  return aimed(t, p, r.width, r.height, d.photoVersion) ? { x: Math.round(p.x), y: Math.round(p.y) } : null;
}
// 끌기와 「누르고 놓기」: 사진을 누르면 틀이 그 자리로 오고, 누른 채 움직이면 따라온다.
export function mountCoastAim(app, on, d) {
  if (!app.querySelector('.coast-aim')) return;
  let id = null;
  const at = e => { const r = app.querySelector('.coast-aim').getBoundingClientRect(); place(app, d, (e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100); };
  on(app, 'pointerdown', e => { const view = e.target.closest('.coast-aim'); if (!view || e.button !== 0 || id !== null) return; id = e.pointerId; view.setPointerCapture?.(id); e.preventDefault(); at(e); });
  on(app, 'pointermove', e => { if (e.pointerId === id) { e.preventDefault(); at(e); } });
  const end = e => { if (e.pointerId === id) id = null; };
  on(app, 'pointerup', end); on(app, 'pointercancel', end); on(app, 'lostpointercapture', end);
  syncAim(app, d);
}
