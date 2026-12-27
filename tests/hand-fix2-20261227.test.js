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

test('안내 중 연타해도 마지막 인사를 한 번만 하고 그 뒤에 퇴장한다', t => {
  t.mock.timers.enable({apis:['setTimeout']});
  let now=1000, playing=false;
  t.mock.method(performance,'now',()=>now);
  const guide={now:true};
  const {walk,attack,said,bubble}=stage(guide,()=>playing);
  const step=ms=>{now+=ms;t.mock.timers.tick(ms);walk(40,now)};
  step(0);
  for(const ms of [0,550,550]){step(ms);attack().dispatchEvent(new Event('click'));}
  step(400); step(2400); step(1000);
  assert.deepEqual(said,[]);assert.ok(bubble());
  guide.now=false;step(20);playing=true;step(20);
  assert.deepEqual(said,['앗, 물러날게!']);
  for(let i=0;i<40;i++)step(100);
  assert.ok(bubble());playing=false;step(30);step(170);assert.ok(bubble());
  step(50);assert.ok(!bubble());assert.equal(said.length,1);
});

test('안내 음성이 멈춰도 무한히 기다리거나 뒤늦게 말하지 않는다', t => {
  t.mock.timers.enable({apis:['setTimeout']});
  let now=1000;t.mock.method(performance,'now',()=>now);
  const guide={now:true}, {walk,attack,said,bubble}=stage(guide);
  for(let i=0;i<3;i++){now+=500;walk(40,now);attack().dispatchEvent(new Event('click'));}
  for(let i=0;i<90;i++){now+=100;t.mock.timers.tick(100);walk(40,now);}
  guide.now=false;walk(40,now+10);assert.ok(!bubble());assert.deepEqual(said,[]);
});

test('안내가 끝날 때 화면에 남은 가장 최근 타격 대사만 읽는다', t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  let now=1000;
  t.mock.method(performance,'now',()=>now);
  const guide={now:true}, {walk,attack,said,bubble}=stage(guide);
  const step=ms=>{now+=ms;t.mock.timers.tick(ms);walk(40,now);};
  step(0);attack().dispatchEvent(new Event('click'));
  step(500);attack().dispatchEvent(new Event('click'));
  step(200);assert.deepEqual(said,[]);assert.ok(bubble());
  guide.now=false;step(10);step(10);
  assert.deepEqual(said,['이번 건 제법인데!']);
});

test('안내가 길어져 이미 사라진 타격 대사는 다시 시작하지 않는다', t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  let now=1000;
  t.mock.method(performance,'now',()=>now);
  const guide={now:true}, {walk,attack,said,bubble}=stage(guide);
  walk(40,now);attack().dispatchEvent(new Event('click'));
  now+=1900;t.mock.timers.tick(1900);walk(40,now);
  guide.now=false;walk(40,now+50);
  assert.deepEqual(said,[]);assert.ok(!bubble());
});
