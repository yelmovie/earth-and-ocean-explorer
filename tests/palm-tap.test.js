import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// main.js는 화면을 띄우므로, 손바닥이 닿은 채 누르기를 맡은 부분만 떼어 가짜 문서에서 돌린다.
const src = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
const from = src.indexOf('const palmTaps=new Map()'), to = src.indexOf('// 단추가 눌리고 화면이 다시 그려졌으면', from);

test('a finger resting on a button while another touch is down does not press it, a quick tap does', () => {
  assert.ok(from > 0 && to > from, 'palm tap block found in main.js');
  const on = {}, clicks = [];
  const document = { addEventListener: (type, fn) => (on[type] ??= []).push(fn) };
  class MouseEvent { constructor(type, init) { Object.assign(this, init, { type }); } }
  new Function('document', 'window', 'MouseEvent', 'performance', src.slice(from, to))(document, {}, MouseEvent, { now: () => 0 });
  const button = { isConnected: true, disabled: false, closest() { return this; }, dispatchEvent(e) { clicks.push(e.type); } };
  const fire = (type, init) => { for (const fn of on[type] ?? []) fn({ type, pointerType: 'touch', isPrimary: false, defaultPrevented: false, pointerId: 2, target: button, ...init }); };
  const press = hold => { clicks.length = 0; fire('pointerdown', { clientX: 100, clientY: 100, timeStamp: 1000 }); fire('pointerup', { clientX: 105, clientY: 103, timeStamp: 1000 + hold }); return clicks.length; };
  assert.equal(press(3000), 0, 'a palm lying on the button for 3s and lifting does not press it');
  assert.equal(press(120), 1, 'a 0.12s tap with another finger down still presses');
});
