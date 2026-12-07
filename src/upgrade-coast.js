// 촬영 연출(2026-12-07): 셔터가 닫혔다 번쩍이고, 찍힌 사진이 그 자리에서 앨범 칸으로 날아가 현상된다.
// 다시 그린 화면 위에서만 움직이고 저장 값은 건드리지 않는다.
export function shutterPath(from, to) {
  return { dx: from.left + from.width / 2 - (to.left + to.width / 2), dy: from.top + from.height / 2 - (to.top + to.height / 2) };
}
export function playShutter(app, id) {
  const view = app.querySelector('.coast-view'), spot = view?.querySelector(`.hotspot[data-value="${id}"]`);
  const slot = app.querySelector(`.photo-slots [data-photo="${id}"]`), print = slot?.querySelector('.photo-print');
  if (!view || !spot || !print) return;
  view.classList.add('photo-captured'); spot.classList.add('just-shot');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !print.animate) return;
  const to = print.getBoundingClientRect(), { dx, dy } = shutterPath(spot.getBoundingClientRect(), to);
  const fly = print.cloneNode(); fly.className = 'photo-fly'; fly.setAttribute('aria-hidden', 'true');
  Object.assign(fly.style, { left: `${to.left}px`, top: `${to.top}px`, width: `${to.width}px`, height: `${to.height}px` });
  document.body.append(fly); slot.classList.add('is-developing');
  const start = `translate(${dx}px,${dy}px) rotate(-10deg)`;
  fly.animate([
    { transform: `${start} scale(.2)`, opacity: 0 },
    { transform: `${start} scale(.55)`, opacity: 1, offset: .3 },
    { transform: 'none', opacity: 1 },
  ], { duration: 760, delay: 220, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'backwards' }).onfinish = () => {
    fly.remove(); slot.classList.replace('is-developing', 'is-developed');
  };
}
