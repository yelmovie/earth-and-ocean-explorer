import { tideHeight, timeLabel } from './data.js';
import { tideIntervalDirection } from './state.js';
import { icon } from './icons.js';

// 4장 관찰·비교(2026-12-07): 그림 위에서 해를 끌어 시간을 바꾸고, 셔터로 A·B 사진을 찍고, 그림 위 손잡이로 두 장면을 견준다.

// 다음에 찍을 사진과 권하는 시각. 물이 한 방향으로만 변하는 가장 먼 순간을 권하고, 그 사이의 다른 시각도 그대로 받는다.
export function tideShotTarget(d) {
  if (!Number.isInteger(d.a) || d.a === 6) return { slot: 'a', time: 0 };
  return { slot: 'b', time: d.a < 3 ? 3 : 6 };
}
export const tideShotAt = d => timeLabel(tideShotTarget(d).time);
export const tideShotsDone = d => Number.isInteger(d.b) && Boolean(tideIntervalDirection(d.a, d.b));

export function tideParts(t) {
  const h = tideHeight(t), glow = Math.abs(t - 3) / 3;
  const level = h === 83 ? '물이 가장 높은 상태' : h === 28 ? '물이 가장 낮은 상태' : '중간 물 높이';
  // light: 아침·저녁 햇빛의 세기. 물 높이와는 상관없는 꾸밈이다.
  return { h, drop: 83 - h, level, label: `${timeLabel(t)}, ${level}. 같은 기둥과 바위에 닿는 물 높이를 비교하는 해안 관측 모형`, light: (glow * glow * .3).toFixed(2), warm: t < 3 ? '#ffc48f' : '#ff9460' };
}
// 해가 지나는 길(장면 좌표 480×270). 06:00 왼쪽, 12:00 가운데 위, 18:00 오른쪽.
export function sunPoint(t) { const u = t / 6; return [40 + 400 * u, +(62 - 176 * u * (1 - u)).toFixed(1)]; }

// 장면을 새로 그리지 않고 물·배·햇빛만 옮겨서 물 높이가 부드럽게 변한다.
function moveTide(svg, t) {
  const p = tideParts(t);
  svg.dataset.waterHeight = p.h; svg.setAttribute('aria-label', p.label);
  svg.querySelectorAll('.tide-water,.tide-boat').forEach(g => { g.style.transform = `translateY(${p.drop}px)`; });
  const light = svg.querySelector('.tide-light'); light.setAttribute('fill', p.warm); light.style.setProperty('--light', p.light);
  const state = svg.querySelector('[data-tide-state]'); state.dataset.tideState = p.level; state.querySelector('text').textContent = p.level;
}
export function showTideTime(app, t) {
  const live = app.querySelector('.tide-live'); if (!live) return;
  moveTide(live.querySelector('.tide-scene'), t);
  const [x, y] = sunPoint(t); live.querySelector('.tide-sun').style.transform = `translate(${x}px,${y}px)`;
  live.querySelector('.tide-clock output').textContent = timeLabel(t);
  const input = live.querySelector('[data-field="time"]'); input.value = t; input.setAttribute('aria-valuetext', timeLabel(t));
  live.classList.toggle('is-ready', live.dataset.targetTime === String(t));
  app.querySelectorAll('.tide-photo [data-action="tide-save"]').forEach(button => { button.disabled = button.dataset.shotTime === String(t); });
}
// 셔터를 누른 직후의 번쩍임과 새 사진이 나타나는 움직임.
export function tideShot(app, slot) {
  app.querySelector('.tide-live')?.classList.add('is-flash');
  app.querySelector(`.tide-photo[data-slot="${slot}"]`)?.classList.add('is-new');
  // 찍은 뒤 누른 버튼이 사라지면(셔터가 다음 사진용으로 바뀜) 키보드 초점을 시간 조작면으로 옮긴다.
  if (document.activeElement === document.body) app.querySelector('.tide-live [data-field="time"]')?.focus({ preventScroll: true });
}
// 한 번만 도는 효과: 클래스를 지웠다가 다시 붙여 같은 효과를 이어서 눌러도 다시 돈다.
// 안쪽 요소들의 animationend가 버블링되므로 끝나는 시각은 시간으로 정한다.
const timers = new WeakMap();
function replay(el, name, ms) { if (!el) return; clearTimeout(timers.get(el)); el.classList.remove(name); void el.getBoundingClientRect(); el.classList.add(name); timers.set(el, setTimeout(() => el.classList.remove(name), ms)); }
// 셔터가 받지 않은 시각: 셔터를 흔들고 찍을 시각의 점을 빛낸다(시각은 이미 안내하고 있으니 답을 새로 알려 주지 않는다).
export const tideMiss = app => replay(app.querySelector('.tide-live'), 'is-miss', 1600);
// 비교에서 틀렸을 때: 손잡이를 흔들고 바위·기둥 이름표를 다시 빛내 그림을 다시 보게 한다.
export const tideLook = app => replay(app.querySelector('.tide-wipe'), 'is-look', 2500);

export function tideObserve(d, scene, note) {
  const target = tideShotTarget(d), done = tideShotsDone(d), at = timeLabel(target.time), [x, y] = sunPoint(d.time), name = target.slot.toUpperCase();
  const mission = done ? '두 사진을 모두 찍었어요' : `${name} 사진 · ${at}에 ${Number.isInteger(d[target.slot]) ? '다시 ' : ''}찍어요`;
  // 빈 사진 칸은 카메라 그림만 둔다. 언제 찍을지는 위 임무 줄 하나로 알린다(같은 말 반복 없앰, 2026-12-11).
  const photo = (slot, title) => {
    const t = d[slot], caption = shot => `<figcaption><b>${slot.toUpperCase()} · ${title}</b><span>${shot}</span></figcaption>`;
    if (Number.isInteger(t)) return `<figure class="tide-photo filled" data-slot="${slot}"><div class="tide-print">${scene(t)}</div>${caption(timeLabel(t))}<button type="button" class="secondary" data-action="tide-save" data-value="${slot}" data-shot-time="${t}" aria-label="${slot.toUpperCase()} 사진 다시 찍기" ${t === d.time ? 'disabled' : ''}>${icon('camera')}<span>다시 찍기</span></button></figure>`;
    return `<figure class="tide-photo" data-slot="${slot}"><div class="tide-print tide-print-empty">${icon('camera')}</div>${caption('')}</figure>`;
  };
  return `<div class="work-panel tide-work"><div class="tide-live${!done && d.time === target.time ? ' is-ready' : ''}" data-slot="${target.slot}" data-target-time="${done ? '' : target.time}"><div class="tide-hud"><p class="tide-clock">지금 <output>${timeLabel(d.time)}</output></p><p class="tide-mission">${icon(done ? 'check' : 'camera')}<span>${mission}</span></p></div><div class="tide-stage"><div class="tide-screen">${scene(d.time)}<svg class="tide-sky" viewBox="0 0 480 270" aria-hidden="true"><path class="sun-path" d="M40 62Q240 -26 440 62"/>${[0, 1, 2, 3, 4, 5, 6].map(t => { const [cx, cy] = sunPoint(t); return `<circle class="tide-stop${!done && t === target.time ? ' is-target' : ''}" cx="${cx}" cy="${cy}" r="5"/>`; }).join('')}${[[0, 40, 96], [3, 240, 52], [6, 440, 96]].map(([t, tx, ty]) => `<text class="sun-time" x="${tx}" y="${ty}" text-anchor="middle">${timeLabel(t)}</text>`).join('')}<g class="tide-sun" style="transform:translate(${x}px,${y}px)"><circle class="sun-glow" r="24"/><circle class="sun-core" r="14"/><path class="sun-grip" d="M-31 0l8-6v12zM31 0l-8-6v12z"/></g></svg><input class="tide-time" type="range" min="0" max="6" step="1" value="${d.time}" data-field="time" aria-label="관측 시각. 해를 좌우로 끌어 시간을 바꿔요" aria-valuetext="${timeLabel(d.time)}"><button type="button" class="tide-shutter" data-action="tide-save" data-value="${target.slot}" aria-label="${name} 사진 찍기">${icon('camera')}</button></div></div></div></div><aside class="work-panel tide-album"><h2>두 순간의 기록</h2><div class="tide-photos">${photo('a', '앞선 시각')}${photo('b', '나중 시각')}</div>${note}</aside>`;
}

// 장면 그림은 상자 안에서 16:9로 가운데 맞춰진다. 손가락 위치와 비교선은 그림 기준으로 계산한다.
function picture(svg) { const r = svg.getBoundingClientRect(), width = Math.min(r.width, r.height * 480 / 270); return { left: r.left + (r.width - width) / 2, width }; }
export function setWipe(app, value) {
  const wipe = app.querySelector('.tide-wipe'); if (!wipe) return;
  const p = picture(wipe.querySelector('.tide-wipe-before .tide-scene')), box = wipe.querySelector('.tide-wipe-after').getBoundingClientRect();
  wipe.style.setProperty('--wipe', box.width ? `${((p.left + p.width * value / 100 - box.left) / box.width * 100).toFixed(2)}%` : `${value}%`);
}
// 그림 위에 투명하게 덮인 range가 조작면이다. 누른 자리로 바로 값이 가도록 기본 끌기를 막고 손가락 위치로 값을 정한다
// (iPad 사파리는 막대의 손잡이가 아닌 곳을 눌러도 값이 바뀌지 않는다). 키보드 조작은 range 그대로다.
// 처음 잡은 손가락 하나만 따라간다. 끄는 동안 다른 손가락이나 손바닥이 그림에 닿아도 값이 그쪽으로 튀지 않는다(12-26).
// 다만 잡은 쪽이 0.25초 넘게 가만히 있는데(먼저 닿아 쉬는 손바닥) 다른 손가락이 닿은 자리에서 40px 넘게 끌면 그 손가락이 이어받는다.
function scrub(on, input, valueAt) {
  let active = null; const down = new Map(); // 닿은 손가락마다 마지막으로 8px 넘게 움직인 자리와 때
  const set = e => { const value = String(valueAt(e)); if (value === input.value) return; input.value = value; input.dispatchEvent(new Event('input', { bubbles: true })); };
  // 이어받을 때는 잡기를 다시 걸지 않는다: 손가락은 이미 이 그림에 잡혀 있고, 다시 걸면 크롬이 잡기를 놓았다 잡아 끌기가 끝나 버린다.
  const take = e => { active = e.pointerId; set(e); };
  on(input, 'pointerdown', e => { if (e.button !== 0) return; e.preventDefault(); down.set(e.pointerId, { x: e.clientX, x0: e.clientX, at: e.timeStamp }); if (active === null) { input.setPointerCapture?.(e.pointerId); take(e); } });
  on(input, 'pointermove', e => {
    const p = down.get(e.pointerId); if (!p) return;
    if (Math.abs(e.clientX - p.x) > 8) { p.x = e.clientX; p.at = e.timeStamp; if (active !== null && active !== e.pointerId && Math.abs(e.clientX - p.x0) > 40 && e.timeStamp - down.get(active)?.at >= 250) take(e); }
    if (active === e.pointerId) set(e);
  });
  const end = e => { down.delete(e.pointerId); if (active !== e.pointerId) return; active = null; input.dispatchEvent(new Event('change', { bubbles: true })); };
  on(input, 'pointerup', end); on(input, 'pointercancel', end); on(input, 'lostpointercapture', end);
  on(input, 'mousedown', e => e.preventDefault()); on(input, 'touchstart', e => e.preventDefault(), { passive: false });
}
const clamp = (value, max) => Math.max(0, Math.min(max, Math.round(value)));
let wipeUsed = false;
export function mountTide(app, on) {
  const time = app.querySelector('.tide-live [data-field="time"]');
  if (time) scrub(on, time, e => { const p = picture(app.querySelector('.tide-live .tide-scene')); return clamp(((e.clientX - p.left) / p.width * 480 - 40) / 400 * 6, 6); });
  const compare = app.querySelector('.tide-wipe [data-compare]'); if (!compare) return;
  const wipe = compare.closest('.tide-wipe');
  scrub(on, compare, e => { const p = picture(wipe.querySelector('.tide-wipe-before .tide-scene')); return clamp((e.clientX - p.left) / p.width * 100, 100); });
  setWipe(app, +compare.value); on(window, 'resize', () => setWipe(app, +compare.value));
  // 한 번 움직여 보기 전까지 손잡이가 좌우로 흔들려 끄는 방향을 알려 준다.
  wipe.classList.toggle('is-hinting', !wipeUsed);
  on(compare, 'input', () => { wipeUsed = true; wipe.classList.remove('is-hinting'); });
  // 비교선이 지나간 곳(기록된 바위·기둥 단추)을 그림 속 이름표에도 표시한다. 새로 지나간 곳의 이름표는 한 번 튀어 오른다.
  const seen = () => [...app.querySelectorAll('[data-action="marker"].selected')].map(b => b.dataset.value);
  wipe.dataset.seen = seen().join(' ');
  on(compare, 'change', () => {
    const now = seen(), before = wipe.dataset.seen.split(' ');
    wipe.dataset.seen = now.join(' ');
    now.filter(tag => !before.includes(tag)).forEach(tag => wipe.querySelectorAll(`.tide-tag[data-tag="${tag}"]`).forEach(el => replay(el, 'is-pop', 600)));
  });
}
