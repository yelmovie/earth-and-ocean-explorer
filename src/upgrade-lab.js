import { illustration } from './illustrations.js';

// 2장 가열 실험(s2a·s2b, 2026-12-07): 비커 속 물을 직접 끌어 양을 맞추고, 가열판 다이얼을 돌려 세기를 맞추거나 가열을 시작한다.
// 값은 숨은 range 입력이 그대로 갖는다(키보드·자동재생·저장 경로는 예전과 같다). 여기서는 손가락 끌기만 그 값으로 바꿔 준다.
export const HEAT_LABEL = { 1: '약하게', 2: '세게' };
export const LAB_MAX = 80; // 비커 눈금 끝(mL). 물은 20·40·60 mL 눈금에 맞는다.
export const snapLevel = raw => Math.min(60, Math.max(20, Math.round(raw / 20) * 20));
export const heatFromTwist = deg => (deg < 0 ? 1 : 2);
const REST = { 1: -40, 2: 40, off: -60 };
const TURN_ON = 30; // 가열 다이얼을 이만큼(도) 시계 방향으로 돌리면 켜진다.

const picture = (name, cls) => `<img class="${cls}" src="${illustration(name)}" alt="" decoding="async" draggable="false">`;
const many = n => '<i></i>'.repeat(n);

function station(key, name, d, mode) {
  const sea = key === 'sea', heatKey = sea ? 'heatSea' : 'heatFresh', amount = d[key], heat = d[heatKey], after = mode === 'after';
  const level = mode === 'set' ? `<div class="lab-reach"><span class="lab-grip" aria-hidden="true"></span><input class="lab-input lab-level" type="range" data-field="${key}" data-lab-drag="level" aria-label="${name} 양" aria-valuetext="${amount} mL" min="20" max="60" step="20" value="${amount}"></div>` : '';
  const dial = mode === 'set'
    ? `<span class="lab-mark" aria-hidden="true">약</span><span class="lab-dial"><span class="lab-knob" aria-hidden="true"></span><input class="lab-input" type="range" data-field="${heatKey}" data-lab-drag="dial" aria-label="${name} 가열 세기" aria-valuetext="${HEAT_LABEL[heat]}" min="1" max="2" step="1" value="${heat}"></span><span class="lab-mark" aria-hidden="true">세</span>`
    : `<span class="lab-mark" aria-hidden="true">끔</span><button type="button" class="lab-dial" data-action="heat" data-value="${key}" data-lab-drag="heat" aria-label="${name} 가열판 다이얼을 돌려 ${d.heated ? '다시 가열하기' : '가열하기'}"><span class="lab-knob" aria-hidden="true"></span></button><span class="lab-mark" aria-hidden="true">켬</span>`;
  // 가열 뒤 글자로 답을 말하지 않는다. 눈으로 보는 것과 같은 관찰만 화면 낭독용으로 적는다.
  const seen = sea ? '물이 모두 날아갔고, 바닥에 흰 알갱이가 두껍게 쌓여 있음' : '물이 모두 날아갔고, 바닥에 눈에 띄는 것이 없음';
  // 다르게 끓인 뒤 「무엇이 달랐나」를 물을 때는 「가열 후」 자리에 처음 양과 세기를 둔다(2026-12-25 점검 1, 가열 전 보기를 누르지 않아도 견줄 수 있게).
  const readout = after
    ? `<output class="lab-readout">${labDiff(d) ? `가열 전 ${amount} mL · ${HEAT_LABEL[heat]}` : '가열 후'}</output><p class="sr-only">${seen}</p>`
    : `<output class="lab-readout"><b data-lab-amount>${amount} mL</b><span data-lab-heat>${HEAT_LABEL[heat]}</span></output>`;
  return `<section class="lab-station ${sea ? 'lab-sea' : 'lab-fresh'}${after ? ' lab-dry' : ''}" data-heat="${heat}" style="--level:${amount}" aria-label="${name}">
    <h3 class="lab-name">${name}</h3>
    <div class="lab-glass">
      <span class="lab-steam" aria-hidden="true">${many(7)}</span>
      <div class="lab-fill" aria-hidden="true">
        <div class="lab-water"><i class="lab-surface"></i><span class="lab-bubbles">${many(11)}</span></div>
        ${sea ? `<span class="lab-rings">${many(3)}</span><span class="lab-crust">${picture('lab-salt', 'lab-salt')}</span>` : ''}
        <span class="lab-scale">${[60, 40, 20].map(v => `<i style="--at:${v}">${v}</i>`).join('')}</span><span class="lab-unit">mL</span>
      </div>
      ${picture('lab-beaker', 'lab-beaker')}
      ${level}${after ? `<span class="lab-lens" aria-hidden="true">${picture(sea ? 'residue-salt' : 'residue-clear', 'lab-lens-dish')}</span>` : ''}
    </div>
    <div class="lab-plate">
      <span class="lab-hot" aria-hidden="true"></span>
      <div class="lab-body"><span class="lab-lamps" aria-hidden="true">${many(2)}</span><span class="lab-control">${dial}</span></div>
    </div>
    ${readout}
  </section>`;
}

// 2장 「다르게 해 보기」(2026-12-25): 가열한 두 그릇에서 다른 조건. ''이면 공정한 비교다.
export const labDiff = d => d.fresh !== d.sea ? (d.heatFresh !== d.heatSea ? 'both' : 'amount') : d.heatFresh !== d.heatSea ? 'heat' : '';
export const LAB_DIFF = { amount: '물의 양을', heat: '가열 세기를', both: '물의 양과 가열 세기를' };
// 다르게 끓인 뒤 묻는 말. 무엇이 달랐는지는 말하지 않는다(그릇 아래 「가열 전」 글에서 아이가 찾는다, 2026-12-25 점검 1). 아래 줄과 같은 해요체.
export const labQuestion = () => '바닷물이라서 그럴까요, 다른 까닭도 있을까요?';
// 맞출 것을 잘못 골랐을 때: 답을 말하지 않고 견줄 곳만 말한다. 가열 뒤 그림에는 물 눈금이 없으니 그릇 아래 「가열 전」 글을 가리킨다.
export const LAB_LOOK = { amount: '그릇 아래 「가열 전」 물의 양을 견줘 봐요. 가열 세기는 같은가요?', heat: '그릇 아래 「가열 전」 가열 세기를 견줘 봐요. 물의 양은 같은가요?', both: '그릇 아래 「가열 전」 물의 양과 가열 세기를 하나씩 견줘 봐요.' };

// mode: 'set'(s2a, 물 양·세기 맞추기) · 'heat'(s2b 가열 전) · 'after'(s2b 가열 후)
export function labBench(d, mode) {
  return `<div class="lab-bench lab-${mode}" id="experiment-visual" data-heated="${Boolean(d.heated)}"${evenMarks(d.fresh === d.sea, d.heatFresh === d.heatSea)}>${station('fresh', '육지의 물', d, mode)}${station('sea', '바닷물', d, mode)}</div>`;
}

// 두 물의 양·세기가 같아지면 읽기 칸이 초록으로 맞았다는 표시를 한다(어느 값으로 맞출지는 정하지 않는다).
const evenMarks = (level, heat) => `${level ? ' data-same-level' : ''}${heat ? ' data-same-heat' : ''}`;
function markEven(bench) {
  const v = f => bench.querySelector(`input[data-field="${f}"]`)?.value;
  bench.toggleAttribute('data-same-level', v('fresh') === v('sea'));
  bench.toggleAttribute('data-same-heat', v('heatFresh') === v('heatSea'));
}
// 비교(s2b)에서 틀린 설명을 냈을 때: 고른 보기만 흔들고, 다시 볼 곳(바닥 돋보기 또는 가열 전·후 단추)을 빛낸다. 정답 보기는 건드리지 않는다.
export function labMistake(app, d) {
  const residue = d.residue !== 'sea', field = residue ? 'residue' : 'reason';
  const look = residue ? (d.view === 'after' ? '.lab-lens' : '[data-action="experiment-view"][data-value="after"]') : '[data-action="experiment-view"][data-value="before"]';
  app.querySelectorAll('.lab-shake, .lab-look').forEach(el => el.classList.remove('lab-shake', 'lab-look'));
  const picked = app.querySelector(`[data-field="${field}"].selected`);
  if (picked) { void picked.offsetWidth; picked.classList.add('lab-shake'); }
  app.querySelectorAll(look).forEach(el => el.classList.add('lab-look'));
}

// 숨은 입력의 값이 바뀌면(끌기·키보드·자동재생) 그림과 읽기 칸을 맞춘다.
export function syncLabStation(input) {
  const el = input.closest('.lab-station'); if (!el) return;
  const heat = input.dataset.field.startsWith('heat'), text = heat ? HEAT_LABEL[input.value] : `${input.value} mL`;
  input.setAttribute('aria-valuetext', text);
  if (heat) el.dataset.heat = input.value; else if (!el.classList.contains('is-dragging')) el.style.setProperty('--level', input.value);
  const out = el.querySelector(heat ? '[data-lab-heat]' : '[data-lab-amount]'); if (out) out.textContent = text;
  markEven(el.closest('.lab-bench'));
}

let drag = null, blockClick = 0;
const setValue = (input, value) => { if (String(value) === input.value) return; input.value = value; input.dispatchEvent(new Event('input', { bubbles: true })); };
const polar = (el, e) => { const r = el.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2); return [Math.atan2(x, -y) * 180 / Math.PI, Math.hypot(x, y)]; };
function down(e) {
  const el = e.target.closest?.('[data-lab-drag]'); if (!el || el.disabled || e.button > 0) return;
  if (drag) { if (drag.el.isConnected) return; drag = null; } // 한 번에 한 손가락만 따른다.
  const kind = el.dataset.labDrag, at = el.closest('.lab-station'), [angle, radius] = polar(el, e);
  drag = { el, kind, at, id: e.pointerId, x: e.clientX, y: e.clientY, px: e.clientX, angle, radius, moved: false, start: el.value, twist: kind === 'heat' ? REST.off : REST[at.dataset.heat] };
  drag.from = drag.twist;
  try { el.setPointerCapture(e.pointerId); } catch { /* 합성 이벤트에는 잡을 포인터가 없다 */ }
  if (kind !== 'heat') e.preventDefault();
  at.classList.add('is-dragging');
  if (kind === 'level') move(e);
}
function move(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const { el, kind, at } = drag;
  if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) drag.moved = true;
  if (kind === 'level') {
    const r = el.getBoundingClientRect(), raw = Math.min(66, Math.max(14, (r.bottom - e.clientY) / r.height * LAB_MAX));
    at.style.setProperty('--level', raw.toFixed(1)); setValue(el, snapLevel(raw));
    return;
  }
  // 손잡이 바깥쪽을 잡으면 도는 각도를, 한가운데를 잡으면 옆으로 민 거리를 따른다.
  const [angle, radius] = polar(el, e);
  const step = radius > 12 && drag.radius > 12 ? ((angle - drag.angle + 540) % 360) - 180 : (e.clientX - drag.px) * 1.6;
  Object.assign(drag, { angle, radius, px: e.clientX, twist: Math.max(-75, Math.min(75, drag.twist + step)) });
  if (!drag.moved) return;
  at.style.setProperty('--twist', `${drag.twist.toFixed(0)}deg`);
  if (kind === 'dial') setValue(el, heatFromTwist(drag.twist));
}
function up(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const { el, kind, at, moved, start, twist, from } = drag, cancelled = e.type === 'pointercancel'; drag = null;
  at.classList.remove('is-dragging'); at.style.removeProperty('--twist');
  if (kind === 'heat') {
    if (!moved || cancelled) return; // 그냥 누르면 버튼의 click이 가열을 켠다.
    blockClick = performance.now() + 400;
    if (twist - from >= TURN_ON) el.click();
    return;
  }
  if (kind === 'dial' && !moved && !cancelled) setValue(el, el.value === '1' ? 2 : 1);
  if (kind === 'level') at.style.setProperty('--level', el.value);
  if (el.value !== start) el.dispatchEvent(new Event('change', { bubbles: true }));
}
if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', down);
  document.addEventListener('pointermove', move);
  document.addEventListener('pointerup', up);
  document.addEventListener('pointercancel', up);
  // 돌리다 놓았을 때 따라오는 click은 막는다(돌린 양으로 이미 정했다). 키보드와 코드에서 부른 click은 detail이 0이라 지나간다.
  document.addEventListener('click', e => { if (e.detail > 0 && performance.now() < blockClick && e.target.closest?.('[data-lab-drag="heat"]')) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  // 숨은 막대 입력의 기본 끌기(가로)는 끄고 위의 끌기만 쓴다.
  for (const type of ['touchstart', 'mousedown']) document.addEventListener(type, e => { if (e.target.closest?.('input[data-lab-drag]')) e.preventDefault(); }, { passive: false });
}
