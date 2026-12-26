// 2026-12-27 지도 안내 말이 나오는 중에 악당에게 다가가도 악당 말이 목소리째 빠지지 않는다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mountMapEncounters } from '../src/map-encounters.js';

function stage(talking) {
  const node = () => Object.assign(new EventTarget(), { style: { setProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {} }, hidden: false, textContent: '', clientWidth: 1280, clientHeight: 800, append() {}, remove() {}, setAttribute() {}, getAttribute: () => null, closest: () => null, querySelector: () => null, querySelectorAll: () => [], getBoundingClientRect: () => ({ x: 0, y: 0, left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }) });
  const made = [], doc = Object.assign(node(), { createElement: () => { const el = Object.assign(node(), { ownerDocument: doc }); made.push(el); return el; }, createElementNS: () => node(), hidden: false, head: node() }), host = Object.assign(node(), { ownerDocument: doc });
  const said = [], game = mountMapEncounters({ host, stages: [{ id: 1, name: '바다', x: 0, y: 0, lines: ['다가왔구나', '또 왔네'] }], art: { left: 'x' }, reduced: () => true, say: text => said.push(text), talking: () => talking.now });
  return { said, walk: (x, now) => game.update({ hero: { x, y: 0 }, project: p => ({ x: 600 + p.x, y: 400 }), now }), attack: () => made.find(el => el.className === 'map-encounter-attack') };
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
