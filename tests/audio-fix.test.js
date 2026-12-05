// 2026-12-06 소리 마무리: iPad용 GainNode 크기 조절(media-gain.js)과 옛 기본 배경음 저장값 이전.
import test from 'node:test';
import assert from 'node:assert/strict';
import { audioContext, setLevel, getLevel, usesGain } from '../src/media-gain.js';
import { freshState, normalize } from '../src/state.js';

globalThis.location = new URL('https://earthsea.test/');
class FakeContext {
  constructor() { this.state = 'running'; this.currentTime = 0; this.made = 0; this.destination = {}; }
  createMediaElementSource(el) { if (el.broken) throw new Error('no'); if (el.linked) throw new Error('twice'); el.linked = true; this.made++; return { connect() {}, disconnect() {} }; }
  createGain() { return { gain: { value: 1, cancelScheduledValues() {}, setTargetAtTime(v) { this.value = v; } }, connect() {}, disconnect() {} }; }
  resume() { return Promise.resolve(); }
}
const media = src => ({ volume: 1, src });

test('volume falls back to el.volume until a running same-origin context exists, then a gain is linked once', () => {
  const early = media('/assets/audio/bgm/main-theme.mp3');
  setLevel(early, .4);
  assert.equal(early.volume, .4); assert.equal(usesGain(early), false);
  globalThis.AudioContext = FakeContext;
  const ctx = audioContext();
  ctx.state = 'suspended';
  setLevel(early, .45);
  assert.equal(early.volume, .45); assert.equal(ctx.made, 0);
  ctx.state = 'running';
  setLevel(early, .3);
  assert.equal(usesGain(early), true); assert.equal(early.volume, 1); assert.equal(getLevel(early), .3);
  setLevel(early, .5); setLevel(early, 2);
  assert.equal(ctx.made, 1); assert.equal(getLevel(early), 1);
  const other = media('https://cdn.example.com/a.mp3');
  setLevel(other, .2);
  assert.equal(usesGain(other), false); assert.equal(other.volume, .2);
  const broken = Object.assign(media('/assets/audio/retry.mp3'), { broken: true });
  setLevel(broken, .25); setLevel(broken, .35);
  assert.equal(usesGain(broken), false); assert.equal(broken.volume, .35);
});

test('a save still on the old 0.35 music default moves to 0.6 once; changed values stay', () => {
  const old = v => { const s = freshState(); delete s.settings.volumeMigrated; s.settings.volume = v; return JSON.parse(JSON.stringify(s)); };
  const moved = normalize(old(.35));
  assert.equal(moved.settings.volume, .6); assert.equal(moved.settings.volumeMigrated, true);
  assert.equal(normalize(old(.5)).settings.volume, .5);
  assert.equal(normalize(old(0)).settings.volume, 0);
  assert.deepEqual(normalize(JSON.parse(JSON.stringify(moved))).settings, moved.settings);
  const chosen = JSON.parse(JSON.stringify(moved)); chosen.settings.volume = .35;
  assert.equal(normalize(chosen).settings.volume, .35);
});
