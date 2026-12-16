// 2026-12-16: 인트로·파이널 이야기 영상 중에 배경음이 멈춰 대사만 들리던 것을 되돌리지 않게 잠근다.
import test from 'node:test';
import assert from 'node:assert/strict';

const players = [];
globalThis.Audio = class {
  constructor(src) { this.src = src; this.paused = true; this.volume = 1; this.currentTime = 0; this.dataset = {}; players.push(this); }
  play() { this.paused = false; return Promise.resolve(); }
  pause() { this.paused = true; }
  addEventListener() {}
};
globalThis.document = { hidden: false, addEventListener() {} };
globalThis.window = { addEventListener() {} };
const { createAudio } = await import('../src/audio.js');
// 크기는 0.25초에 걸쳐 바뀐다.
const settle = () => new Promise(done => setTimeout(done, 340));
const playing = () => players.filter(p => !p.paused).map(p => p.src.split('/').pop());
const near = (value, want, what) => assert.ok(Math.abs(value - want) < .005, `${what}: ${value} (want ${want})`);

test('the intro film plays over the main theme and the finale film over the final theme, both under the dialogue', async () => {
  const audio = createAudio(() => ({ muted: false, bgmEnabled: true, sfxEnabled: true, volume: .6, sfxVolume: 1 }));
  audio.start();
  await settle();
  assert.deepEqual(playing(), ['main-theme.mp3']);
  const main = players.find(p => p.src.endsWith('main-theme.mp3'));
  near(main.volume, .48, 'main theme on the map');

  audio.video(true); audio.music('main');
  await settle();
  assert.deepEqual(playing(), ['main-theme.mp3'], 'the intro film must not silence the main theme');
  near(main.volume, .48 * .67, 'main theme under the intro dialogue');

  audio.video(false);
  await settle();
  near(main.volume, .48, 'main theme after the intro closes');

  audio.video(true); audio.music('final');
  await settle();
  assert.deepEqual(playing(), ['final-theme.mp3'], 'the finale film plays over the final theme');
  const final = players.find(p => p.src.endsWith('final-theme.mp3'));
  near(final.volume, .48 * 1.1 * .67, 'final theme under the finale dialogue');

  audio.video(false);
  await settle();
  assert.deepEqual(playing(), ['final-theme.mp3'], 'the final theme carries on into the ending');
  near(final.volume, .48 * 1.1, 'final theme on the ending');
});
