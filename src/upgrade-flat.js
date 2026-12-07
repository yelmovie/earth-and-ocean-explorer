// 5장 갯벌 관찰(2026-12-07): 돋보기가 고른 흔적 위로 날아가 그 자리를 확대해 보여 준다.
// 다시 그린 화면 위에서만 움직이고 저장 값은 건드리지 않는다.
import { illustration } from './illustrations.js';

export const LENS_HOME = { x: 78, y: 44 };
// 돋보기 자리: 흔적이 그림 가장자리에 있어도 돋보기와 손잡이가 그림 밖으로 잘리지 않게 안쪽으로 당긴다.
const inside = (v, tail = '0px') => `clamp(calc(var(--flat-lens) / 2 + 2px),${v}%,calc(100% - var(--flat-lens) / 2 - 2px - ${tail}))`;
export const lensSpot = ({ x, y }) => `left:${inside(x)};top:${inside(y, 'var(--flat-lens) / 5')};background-position:${x}% ${y}%`;
// 돋보기 속 그림: 예상하기 전에는 흔적 확대 그림만 보여 준다. 누구인지는 예상한 뒤(또는 기록한 뒤)에 드러난다.
export const lensPicture = (id, revealed) => revealed ? id : `trace-${id}`;
export const lensZoom = (id, revealed) => id
  ? `<i class="lens-zoom${revealed ? ' is-creature' : ''}" style="background-image:url('${illustration(lensPicture(id, revealed))}')"></i>`
  : '<i class="lens-zoom"></i>';

// 끄는 동안: 흔적 가까이 가면 돋보기 안에 그 흔적이 크게 보인다.
export function lensPeek(lens, near, found = []) {
  const zoom = lens.querySelector('.lens-zoom'), revealed = !!near && found.includes(near.id);
  lens.classList.toggle('has-trace', !!near);
  lens.classList.remove('is-hinting');
  if (!zoom) return;
  zoom.classList.toggle('is-creature', revealed);
  zoom.style.backgroundImage = near ? `url('${illustration(lensPicture(near.id, revealed))}')` : '';
}

export const lensRect = app => app.querySelector('.survey-lens')?.getBoundingClientRect();
// 다시 그린 뒤: 돋보기가 전 자리(from)에서 새 흔적 위로 미끄러져 온다. cue는 CSS가 쓰는 한 번짜리 연출 이름.
export function lensLand(app, from, cue = 'just-landed') {
  const lens = app.querySelector('.survey-lens');
  if (!lens) return;
  lens.classList.add(cue);
  if (!from || !lens.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const to = lens.getBoundingClientRect(), dx = from.left - to.left, dy = from.top - to.top, far = Math.hypot(dx, dy);
  if (far < 4) return;
  lens.animate([
    { transform: `translate(-50%,-50%) translate(${dx}px,${dy}px)` },
    { transform: 'translate(-50%,-50%)' },
  ], { duration: Math.min(560, 240 + far), easing: 'cubic-bezier(.3,.7,.2,1)' });
}

// 5장 비교에서 설명을 틀렸을 때(12-07 밤): 어긋난 물음에서 고른 보기만 한 번 흔들고, 다시 볼 도감 카드를 잠깐 빛낸다.
// 맞는 보기는 건드리지 않는다. 어느 물음이 어긋났는지는 아래 도움말(stageMistake)도 이미 알려 준다.
export function flatMiss(app, d) {
  const cue = (el, name) => { if (!el) return; el.classList.remove(name); void el.offsetWidth; el.classList.add(name); };
  cue(app.querySelector(`[data-field="${d.value !== 'habitat' ? 'value' : 'action'}"].selected`), 'flat-miss');
  cue(app.querySelector('.creature-cards'), 'flat-look');
}
