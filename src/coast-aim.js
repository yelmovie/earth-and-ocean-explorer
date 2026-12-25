import { terrains } from './data.js';
// 3장 비교 「특징 맞춰 찍기」(2026-12-25): 사진 위 카메라 틀을 그 지형의 특징(깎인 면·모래·입구·구멍)에 맞춰야 「찰칵」이 빛난다.
// 틀은 끌거나, 사진을 눌러 옮기거나, 화살표 단추로 옮긴다. 자리는 이번 방문에만 두고(저장 안 함), 찰칵하면 그 자리가 핀으로 저장된다.
export const AIM_SIZE = 36; // 틀 한 변, 사진 칸의 %
const STEP = 10;
let aim = null; // { id, x, y } 사진 칸 기준 %(틀 가운데)
const half = AIM_SIZE / 2, clamp = v => Math.max(half, Math.min(100 - half, v));
export const aimAt = t => (aim?.id === t.id ? aim : (aim = { id: t.id, x: t.aim.start[0], y: t.aim.start[1] }));
export const resetAim = () => { aim = null; };
// 사진 칸(960×720 그림을 cover로 채움)의 % 자리를 그림의 % 자리로 바꾼다. 칸 비율이 화면마다 달라도 같은 곳을 가리킨다.
export function toImage(p, w, h, iw = 960, ih = 720) {
  const s = Math.max(w / iw, h / ih), W = iw * s, H = ih * s;
  return { x: ((p.x / 100) * w - (w - W) / 2) / W * 100, y: ((p.y / 100) * h - (h - H) / 2) / H * 100 };
}
// shortcut: 예전 파노라마 조각 사진(photoVersion 1)은 특징 자리를 재지 않고 어디든 받는다. 새 앨범(2)만 잰다.
export function aimed(t, p, w, h, version = 2) {
  if (version !== 2) return true;
  const q = toImage(p, w, h), [x1, y1, x2, y2] = t.aim.box;
  return q.x >= x1 && q.x <= x2 && q.y >= y1 && q.y <= y2;
}
function place(app, d, x, y) {
  const view = app.querySelector('.coast-aim'), t = terrains.find(t => t.id === view?.dataset.aim);
  if (!t) return false;
  aim = { id: t.id, x: clamp(x), y: clamp(y) };
  const frame = view.querySelector('.coast-frame');
  frame.style.left = `${aim.x}%`; frame.style.top = `${aim.y}%`;
  return syncAim(app, d);
}
export function syncAim(app, d) {
  const view = app.querySelector('.coast-aim'), t = terrains.find(t => t.id === view?.dataset.aim);
  if (!t) return false;
  const r = view.getBoundingClientRect(), ok = aimed(t, aimAt(t), r.width, r.height, d.photoVersion);
  view.querySelector('.coast-frame')?.classList.toggle('is-ready', ok);
  app.querySelector('[data-action="aim-shot"]')?.classList.toggle('is-ready', ok);
  return ok;
}
export function nudgeAim(app, d, dir) {
  const t = terrains.find(t => t.id === app.querySelector('.coast-aim')?.dataset.aim);
  if (!t) return;
  const p = aimAt(t), [dx, dy] = { up: [0, -STEP], down: [0, STEP], left: [-STEP, 0], right: [STEP, 0] }[dir] ?? [0, 0];
  place(app, d, p.x + dx, p.y + dy);
}
// 찰칵: 맞았으면 핀 자리({x,y})를, 아니면 null을 돌려준다(막지 않고 다시 볼 곳만 알려 주는 것은 부르는 쪽이 한다).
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
