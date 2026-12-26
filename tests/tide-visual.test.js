import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tideScene, learning } from '../src/screens.js';
import { tideHeight } from '../src/data.js';
import { freshState, tideIntervalDirection } from '../src/state.js';
import { tideShotTarget, tideObserve, mountTide } from '../src/upgrade-tide.js';
import { challengeScreen } from '../src/challenges.js';
import { PAGE_SIZE } from '../src/challenge-data.js';

test('tide illustration is static while all seven water levels remain model-driven',()=>{
  const scenes=Array.from({length:7},(_,t)=>tideScene(t));
  for(let t=0;t<7;t++){
    assert.match(scenes[t],/tide-foreshore\.webp/);
    assert.ok(scenes[t].includes(`data-water-height="${tideHeight(t)}"`));
    // The water is drawn once at the highest level and lowered by the model height, so the live view can move it smoothly.
    assert.ok(scenes[t].includes(`class="tide-water" style="transform:translateY(${83-tideHeight(t)}px)"><path d="M-30 157Q240 117 510 137V360H-30Z"`));
    assert.ok(scenes[t].includes(`class="tide-boat" style="transform:translateY(${83-tideHeight(t)}px)"`));
    // The rock and the pole are fixed painted references; only the water line moves.
    assert.match(scenes[t],/tide-rock\.webp" x="92" y="136" width="160" height="74"/);
    assert.match(scenes[t],/tide-pole\.webp" x="319" y="66" width="21" height="168"/);
    assert.ok(scenes[t].indexOf('tide-foreshore')<scenes[t].indexOf('tide-rock'));
    assert.ok(scenes[t].indexOf('tide-pole')<scenes[t].indexOf('class="tide-water"'),'water is drawn over the pole');
  }
  assert.equal(tideHeight(0),tideHeight(6));
  assert.ok(tideHeight(3)>tideHeight(0));
});
test('tide evidence challenges reuse the terrain without baking water or labels into the asset',()=>{
  const s=freshState();s.settings.unlockAll=true;
  for(const step of ['c','d'])for(let index=0;index<PAGE_SIZE;index++){
    s.route=`s4${step}`;s.research[4][step]=index;
    const html=challengeScreen(s,4,step);
    if(html.includes('challenge-tide-pair')){
      assert.match(html,/tide-foreshore\.webp/);
      assert.match(html,/<figcaption>/);
      assert.match(html,/fill="#3299ad"/);
    }
  }
});


test('tide states are distinct from the incoming and outgoing processes and official field guidance',()=>{
 assert.match(tideScene(0),/data-tide-state="물이 가장 낮은 상태"/);
 assert.match(tideScene(3),/data-tide-state="물이 가장 높은 상태"/);
 const s=freshState(),html=learning(s,4,'b');
 assert.doesNotMatch(html,/밀물은 물이 들어오며 높아지는 과정|썰물은 빠지며 낮아지는 과정/);
 assert.match(html,/같은 기둥의 눈금에 물이 닿는 위치/);
 assert.match(html,/1. 물 높이가 어떻게 됐어\?/);
 assert.match(learning(s,4,'a'),/해당 장소·날짜의 국립해양조사원 공식 물때/);
});

test('the tide camera names the exact time for the next photo and never a dead end',()=>{
 const d=freshState().drafts[4];
 assert.deepEqual(tideShotTarget(d),{slot:'a',time:0});
 for(let a=0;a<6;a++){
  const shot=tideShotTarget({...d,a});
  assert.equal(shot.slot,'b');
  assert.ok(tideIntervalDirection(a,shot.time),`B at ${shot.time} after A at ${a} changes one way`);
 }
 // A at the last time leaves no later moment, so A is taken again.
 assert.deepEqual(tideShotTarget({...d,a:6}),{slot:'a',time:0});
 const s=freshState(),first=learning(s,4,'a');
 assert.match(first,/A 사진 · 06:00에 찍어요/);
 assert.match(first,/class="tide-shutter" data-action="tide-save" data-value="a"/);
 s.drafts[4].a=0;s.drafts[4].time=3;
 const second=learning(s,4,'a');
 assert.match(second,/B 사진 · 12:00에 찍어요/);
 assert.match(second,/class="tide-live is-ready"/);
 // The observation screen tells when to shoot, never whether the water rose or which tide it is.
 assert.doesNotMatch(tideObserve(s.drafts[4],tideScene,''),/밀물|썰물|높아졌|낮아졌/);
 assert.doesNotMatch(learning(s,4,'b'),/class="compare-slider"/);
});

// 막 눌러 통과 막기(2026-12-12): 기둥과 바위를 직접 견준 뒤에만 답 보기가 열리고, 틀리면 견준 표시가 지워져 다시 견줘야 한다.
test('tide comparison answers stay locked until both the pole and the rock are compared',()=>{
 const s=freshState();Object.assign(s.drafts[4],{a:0,b:3});
 assert.match(learning(s,4,'b'),/<aside class="work-panel is-locked">/);
 s.drafts[4].markers=['pole'];assert.match(learning(s,4,'b'),/work-panel is-locked/);
 s.drafts[4].markers=['pole','rock'];assert.doesNotMatch(learning(s,4,'b'),/is-locked/);
 const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
 assert.match(main,/state\.route==='s4b'&&d\.markers\.length<2\)\{feedback\(stageGuide\(state\)\[0\]\);return;\}/);
 assert.match(main,/if\(n===4\)\{[^}]*d\.concept='';d\.markers=\[\];\}/);
});

// 12-12 오후: 교사 설정 자동재생은 비교선만 움직여 보여 주고, 기둥·바위 견주기를 대신 기록하지 않는다.
test('autoplay moves the tide compare line without recording the comparison',()=>{
 const flow=readFileSync(new URL('../src/activity-flow.js',import.meta.url),'utf8'),inter=readFileSync(new URL('../src/interactions.js',import.meta.url),'utf8');
 assert.doesNotMatch(flow,/markers\.push/);
 assert.match(flow,/new CustomEvent\('input',\{bubbles:true,detail:\{auto:true\}\}\)/);
 assert.match(inter,/if\(!e\.detail\?\.auto\)markCompared/);
});

// 12-12 오후: 5장 비교는 틀리면 보기가 잠기고 「살펴보고 다시 고르기」를 눌러야 새 순서로 열린다.
test('chapter 5 comparison locks after a wrong check and reopens in a new order after looking again',()=>{
 const s=freshState();Object.assign(s.drafts[5],{value:'empty',action:'collect'});
 // 근거 한 가지(2026-12-22): 어떤 곳인지 고른 뒤, 약속보다 먼저 내 도감에서 근거 하나를 남긴다. 남긴 근거는 쪽지로 남아 누르면 다시 고른다.
 const asking=learning(s,5,'b');
 assert.match(asking,/지켜야 하는 근거 한 가지는\?/);assert.doesNotMatch(asking,/지킬 약속은\?|flat-reason/);
 assert.equal([...asking.matchAll(/data-field="reason" data-value="(\w+)"/g)].map(m=>m[1]).join(),'crab,skipper,reed');
 s.drafts[5].reason='crab';
 assert.match(learning(s,5,'b'),/class="choices flat-reason"><button class="choice selected" data-action="choose" data-field="reason" data-value=""[^>]*><span class="choice-dot"><\/span><span><small>내가 남긴 근거<\/small>게의 구멍과 발자국을 봤어</);
 // 12-22 이전에 완료한 장을 다시 볼 때는 근거를 묻지 않고 약속을 그대로 보여 준다.
 const done=freshState();Object.assign(done.drafts[5],{value:'habitat',action:'observe'});done.completed.push(5);
 assert.match(learning(done,5,'b'),/지킬 약속은\?/);assert.doesNotMatch(learning(done,5,'b'),/지켜야 하는 근거|flat-reason/);
 const open=learning(s,5,'b'),locked=learning(s,5,'b',{flatLock:true}),again=learning(s,5,'b',{flatLooks:1});
 assert.doesNotMatch(open,/look-again|is-locked|data-action="choose"[^>]*disabled>/);
 assert.match(locked,/class="look-again next-target" data-action="flat-look"/);
 assert.equal((locked.match(/data-action="choose"[^>]*disabled>/g)??[]).length,6,'the two value choices, the evidence note and the three promises');
 // 2026-12-26 막기: 다시 열 때 한 칸 밀지 않고 두 물음을 따로 섞는다. 두 답의 자리가 함께 움직이지 않는다.
 const order=html=>[...html.matchAll(/data-field="(value|action)" data-value="(\w+)"/g)].map(m=>m[2]);
 assert.deepEqual(order(open).sort(),['collect','empty','habitat','observe','pave']);
 const spots=new Set(Array.from({length:40},(_,k)=>{const o=order(learning(s,5,'b',{flatLooks:k}));return `${o.indexOf('habitat')}:${o.indexOf('observe')-2}`;}));
 assert.ok(spots.size>=3,`answer spots vary on their own: ${[...spots]}`);
 assert.doesNotMatch(again,/look-again|is-locked|data-action="choose"[^>]*disabled>/);
});

// 2026-12-22: 4장 비교는 물 높이 → 드러난 갯벌 → 변화의 이름 순서로 하나씩 열리고, 관찰에서 한 예상을 위에 되짚는다.
test('chapter 4 comparison asks about the exposed flat between the water height and the name',()=>{
 const s=freshState();Object.assign(s.drafts[4],{a:0,b:3,markers:['pole','rock']});
 const opened=html=>[...html.matchAll(/<details class="question-step" name="tide-result" (open)?><summary>(\d)\. ([^<]+?) </g)].map(m=>(m[1]?'*':'')+m[2]+m[3]).join('|');
 assert.equal(opened(learning(s,4,'b')),'*1물 높이가 어떻게 됐어?|2드러난 갯벌은 어떻게 됐어?|3이 변화의 이름은?');
 s.drafts[4].direction='up';
 assert.equal(opened(learning(s,4,'b')),'1물 높이가 어떻게 됐어?|*2드러난 갯벌은 어떻게 됐어?|3이 변화의 이름은?');
 for(const value of ['less','more'])assert.ok(learning(s,4,'b').includes(`data-field="flat" data-value="${value}"`));
 s.drafts[4].flat='less';
 assert.equal(opened(learning(s,4,'b')),'1물 높이가 어떻게 됐어?|2드러난 갯벌은 어떻게 됐어?|*3이 변화의 이름은?');
 assert.doesNotMatch(learning(s,4,'b'),/prediction-recall/);
 assert.match(learning(s,4,'b',{predicted:{text:'물 높이: 높아져 · 드러난 갯벌: 좁아져',hits:[true,true]}}),/<p class="prediction-recall">내 예상 · <b>물 높이: 높아져 · 드러난 갯벌: 좁아져<\/b><\/p>/);
 // 12-22 이전에 완료한 장을 다시 볼 때는 그때 없던 물음을 끼워 넣지 않는다.
 const done=freshState();Object.assign(done.drafts[4],{a:0,b:3,markers:['pole','rock'],direction:'up',concept:'in'});done.completed.push(4);
 assert.equal(opened(learning(done,4,'b')),'1물 높이가 어떻게 됐어?|*2이 변화의 이름은?');
});

test('a second finger or palm on the tide picture does not move the time the first finger is dragging',()=>{
 const listeners={},sent=[];
 const input={value:'0',setPointerCapture(){},addEventListener(type,fn){(listeners[type]??=[]).push(fn);},dispatchEvent(e){sent.push(e.type);}};
 const scene={getBoundingClientRect:()=>({left:0,width:480,height:270})};
 const app={querySelector:css=>css==='.tide-live [data-field="time"]'?input:css==='.tide-live .tide-scene'?scene:null};
 mountTide(app,(target,type,fn)=>target.addEventListener(type,fn));
 const fire=(type,pointerId,clientX)=>{for(const fn of listeners[type]??[])fn({type,pointerId,clientX,button:0,preventDefault(){}});};
 fire('pointerdown',1,40);assert.equal(input.value,'0');
 fire('pointermove',1,240);assert.equal(input.value,'3');
 fire('pointerdown',2,440);fire('pointermove',2,400);fire('pointerup',2,400);
 assert.equal(input.value,'3','the palm must not pull the time to where it touched');
 assert.ok(!sent.includes('change'),'lifting the palm must not end the drag');
 fire('pointermove',1,373);assert.equal(input.value,'5');
 fire('pointerup',1,373);assert.deepEqual(sent.filter(t=>t==='change'),['change']);
 fire('pointerdown',2,40);assert.equal(input.value,'0','after the drag any finger can grab the sun again');
});

test('a finger can drag the time while a palm rests on the tide picture first',()=>{
 const listeners={},sent=[];
 const input={value:'0',setPointerCapture(){},addEventListener(type,fn){(listeners[type]??=[]).push(fn);},dispatchEvent(e){sent.push(e.type);}};
 const scene={getBoundingClientRect:()=>({left:0,width:480,height:270})};
 const app={querySelector:css=>css==='.tide-live [data-field="time"]'?input:css==='.tide-live .tide-scene'?scene:null};
 mountTide(app,(target,type,fn)=>target.addEventListener(type,fn));
 const fire=(type,pointerId,clientX,timeStamp)=>{for(const fn of listeners[type]??[])fn({type,pointerId,clientX,timeStamp,button:0,preventDefault(){}});};
 fire('pointerdown',1,40,0);fire('pointermove',1,44,50);assert.equal(input.value,'0');
 fire('pointerdown',2,100,400);fire('pointermove',2,240,420);assert.equal(input.value,'3','the dragging finger takes over from the resting palm');
 fire('pointermove',1,60,450);assert.equal(input.value,'3','the palm that slides afterwards does not take it back at once');
 fire('pointerup',2,240,500);assert.deepEqual(sent.filter(t=>t==='change'),['change']);
});
