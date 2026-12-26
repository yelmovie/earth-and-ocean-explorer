// 2026-12-27 지도 안내 말이 나오는 중에 악당에게 다가가도 악당 말이 목소리째 빠지지 않는다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mountMapEncounters } from '../src/map-encounters.js';

function stage(talking, speaking = () => false) {
  const node = () => Object.assign(new EventTarget(), { style: { setProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {} }, hidden: false, textContent: '', clientWidth: 1280, clientHeight: 800, append() {}, remove() {}, setAttribute() {}, getAttribute: () => null, closest: () => null, querySelector: () => null, querySelectorAll: () => [], getBoundingClientRect: () => ({ x: 0, y: 0, left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }) });
  const made = [], doc = Object.assign(node(), { createElement: () => { const el = Object.assign(node(), { ownerDocument: doc }); made.push(el); return el; }, createElementNS: () => node(), hidden: false, head: node() }), host = Object.assign(node(), { ownerDocument: doc });
  const said = [], game = mountMapEncounters({ host, stages: [{ id: 1, name: '바다', x: 0, y: 0, lines: ['다가왔구나', '또 왔네'] }], art: { left: 'x' }, reduced: () => true, say: text => said.push(text), talking: () => talking.now, speaking });
  return { said, bubble: () => !made.find(el => el.className === 'map-encounter-say').hidden, walk: (x, now) => game.update({ hero: { x, y: 0 }, project: p => ({ x: 600 + p.x, y: 400 }), now }), attack: () => made.find(el => el.className === 'map-encounter-attack') };
}

test('안내 말이 나오는 중에 다가가면, 그 말이 끝난 뒤 한 번 말한다', () => {
  const talking = { now: true }, { said, walk } = stage(talking);
  walk(300, 1000); walk(40, 1100); walk(40, 3500); assert.deepEqual(said, []);
  talking.now = false; walk(40, 5000); walk(40, 5100); assert.deepEqual(said, ['다가왔구나']);
  walk(300, 9000); walk(40, 9100); assert.deepEqual(said, ['다가왔구나', '또 왔네'], '안내 말이 없으면 다가가는 바로 그때');
});

test('안내 말이 끝나기 전에 떠나면 멀리서 말하지 않는다', () => {
  const talking = { now: true }, { said, walk } = stage(talking);
  walk(40, 1000); walk(300, 1500); talking.now = false; walk(300, 5000); assert.deepEqual(said, []);
});

test('말풍선은 목소리가 끝난 0.2초 뒤까지 남고, 목소리가 없으면 2.2초다', () => {
  let voice = true; const { walk, bubble } = stage({ now: false }, () => voice);
  const shown = now => { walk(40, now); return bubble(); };
  shown(1000); assert.ok(shown(3300)); assert.ok(shown(6900)); voice = false;
  assert.ok(shown(7050)); assert.ok(!shown(7150), '목소리가 끝나고 0.2초 뒤');
  walk(300, 8000); voice = true; shown(9000); assert.ok(shown(15400)); assert.ok(!shown(15600), '재생이 멈춰 있어도 6.5초까지만');
  walk(300, 20000); voice = false; shown(21000); assert.ok(shown(23100)); assert.ok(!shown(23300), '소리가 없으면 원래 시간');
});
