// iPad 사파리는 HTMLMediaElement.volume을 무시한다(2026-12-06). 같은 출처 소리는 공용 AudioContext의
// createMediaElementSource → GainNode → destination으로 연결해 gain으로 크기를 바꾼다. 요소 하나는 한 번만 연결한다.
// 컨텍스트가 없거나 아직 멈춰 있거나(첫 터치 전) 다른 출처이거나 연결이 실패하면 지금처럼 el.volume을 쓴다.
let context = null;
const links = new WeakMap();
export function audioContext() {
  if (!context) {
    const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Ctx) return null;
    try { context = new Ctx(); } catch { return null; }
  }
  return context;
}
// 연결된 소리는 컨텍스트가 멈추면 소리가 안 나므로, 터치·클릭과 화면 복귀 때마다 다시 깨운다.
export function wake() { if (context && context.state !== 'running') context.resume().catch(() => {}); }
function sameOrigin(el) {
  try {
    const src = el.currentSrc || el.src || el.querySelector?.('source')?.src;
    return !!src && new URL(src, location.href).origin === location.origin;
  } catch { return false; }
}
function link(el) {
  if (links.has(el)) return links.get(el);
  if (!context || context.state !== 'running' || !sameOrigin(el)) return null; // 나중에 다시 시도한다
  let made = null;
  try {
    const source = context.createMediaElementSource(el), gain = context.createGain();
    gain.gain.value = el.volume;
    source.connect(gain); gain.connect(context.destination);
    el.volume = 1;
    made = { source, gain, value: gain.gain.value };
  } catch { made = null; }
  links.set(el, made);
  return made;
}
// 크기 바꾸기. 호출하는 쪽(배경음 글라이드, 개념 영상 덕킹)이 25~50 ms 간격으로 0.2~0.3초에 걸쳐 나눠 부른다.
export function setLevel(el, value) {
  value = Math.max(0, Math.min(1, Number(value) || 0));
  const made = link(el);
  if (!made) { el.volume = value; return; }
  made.value = value;
  const t = context.currentTime;
  made.gain.gain.cancelScheduledValues(t);
  made.gain.gain.setTargetAtTime(value, t, 0.012);
}
export const getLevel = el => links.get(el)?.value ?? el.volume;
export const usesGain = el => !!links.get(el);
// 영상처럼 한 번 쓰고 버리는 요소는 닫을 때 연결을 끊는다.
export function release(el) {
  const made = links.get(el);
  if (!made) return;
  try { made.source.disconnect(); made.gain.disconnect(); } catch {}
}
if (typeof document !== 'undefined') {
  for (const type of ['pointerdown', 'keydown']) document.addEventListener(type, wake, true);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  globalThis.addEventListener?.('pageshow', wake);
}
