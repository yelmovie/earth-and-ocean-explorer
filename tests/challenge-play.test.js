// 2026-12-07 고도화: 카드 놀이(선 잇기·분류·순서 맞추기)의 새 조작.
import test from 'node:test';
import assert from 'node:assert/strict';
import { challenges, correctResponse } from '../src/challenge-data.js';
import { handleChallenge, challengeScreen, slotsOf, linkBins } from '../src/challenges.js';
import { dropAction } from '../src/upgrade-challenge.js';
import { freshState, normalize } from '../src/state.js';

function session(route,index=0){
 const state=freshState(),sounds=[];state.route=route;
 const ctx={state,save(){},render(){},feedback(){},navigate(){},finishChapter(){},sound:name=>sounds.push(name)};
 const send=(action,value,extra={})=>handleChallenge({...ctx,...extra,action,value});
 send('challenge-task',index);
 return {state,send,sounds,screen:()=>challengeScreen(state,+route[1],route[2])};
}
const order=challenges[2][0],photos=challenges[4][0];

test('order cards fill the first empty slot, leave a hole when taken out, and swap when dropped on a filled slot',()=>{
 const run=session('s2c'),answer=()=>run.state.research[2].answers[order.id],slots=()=>slotsOf(order,answer(),'2-'+order.id);
 run.send('challenge-order','d');run.send('challenge-order','b');run.send('challenge-order','a');
 assert.deepEqual(slots(),['d','b','a',null]);
 run.send('challenge-unplace','d');
 assert.deepEqual(slots(),[null,'b','a',null],'the other cards keep their slots');
 assert.deepEqual(answer(),['b','a'],'the saved answer keeps the old format: placed ids in order, no holes');
 run.send('challenge-order','c');
 assert.deepEqual(slots(),['c','b','a',null],'the next card goes into the first empty slot');
 run.send('challenge-place','a',{index:0});
 assert.deepEqual(slots(),['a','b','c',null],'dropping on a filled slot swaps the two cards');
 run.send('challenge-place','d',{index:3});
 assert.ok(run.state.research[2].solved.includes(order.id));
 assert.deepEqual(normalize(JSON.parse(JSON.stringify(run.state))).research[2].answers[order.id],['a','b','c','d']);
 run.send('challenge-place','zzz',{index:0});run.send('challenge-place','a',{index:9});
 assert.deepEqual(slots(),['a','b','c','d'],'unknown cards and slots change nothing');
 assert.ok(run.sounds.includes('drop')&&run.sounds.includes('pickup'));
});

test('the order board shows numbered slots and moves a placed card out of the pile',()=>{
 const run=session('s2c');
 let html=run.screen();
 assert.equal((html.match(/data-order-slot=/g)??[]).length,order.items.length);
 assert.equal((html.match(/data-action="challenge-order"/g)??[]).length,order.items.length);
 assert.match(html,/class="order-slot next" data-order-slot="0"/);
 run.send('challenge-order','b');html=run.screen();
 assert.match(html,/data-order-slot="0"><b class="order-num" aria-hidden="true">1<\/b><button class="order-card placed" data-action="challenge-unplace" data-value="b"/);
 assert.doesNotMatch(html,/data-action="challenge-order" data-value="b"/);
 assert.match(html,/class="order-slot next" data-order-slot="1"/);
});

test('the tide records are the cards themselves: no separate picture, each photo carries its time',()=>{
 const run=session('s4c'),html=run.screen();
 assert.doesNotMatch(html,/challenge-observation|challenge-tide-pair/);
 assert.match(html,/class="challenge-layout is-solo"/);
 for(const item of photos.items)assert.match(html,new RegExp('data-action="challenge-order" data-value="'+item.id+'" aria-label="'+item.label+'"><span class="photo-shot"><svg[^>]*aria-hidden="true"><image class="tide-foreshore"'));
 for(const time of ['06:00','12:00','18:00'])assert.ok(html.includes('<span class="photo-time">'+time+'</span>'));
});

test('unanswered card boards do not show where a card belongs',()=>{
 for(const [route,index] of [['s1c',1],['s3c',0],['s4c',1],['s5c',0],['s5c',1],['s5d',1]]){
  const state=freshState();state.settings.unlockAll=true;state.route=route;state.research[+route[1]][route[2]]=index;
  const html=challengeScreen(state,+route[1],route[2]);
  assert.match(html,/class="challenge-play play-(link|sort)"/,route);
  assert.doesNotMatch(html,/data-link=|data-in=|class="[^"]*\b(placed|linked|recheck)\b/,route);
 }
});

test('matching words are never listed in the same order as their descriptions',()=>{
 for(const task of Object.values(challenges).flat().filter(task=>task.type==='match'))for(let i=0;i<200;i++){
  const bins=linkBins(task,'key'+i);
  assert.deepEqual(bins.map(bin=>bin.id).sort(),task.bins.map(bin=>bin.id).sort());
  assert.ok(!task.items.every((item,row)=>bins[row].id===item.answer),task.id);
 }
});

test('a drop means: card to basket or word, order card to a slot, placed card back to the pile',()=>{
 const el=(dataset,hits={})=>({dataset,closest:selector=>Object.entries(hits).find(([key])=>selector.includes(key))?.[1]??null,contains:other=>hits.self===other});
 const bin=el({value:'rock'}),card=el({challengeItem:'a',in:'sand'});
 assert.deepEqual(dropAction(card,el({}, {'challenge-bin':bin})),{action:'challenge-drop',value:'rock',extra:{itemId:'a'}});
 assert.deepEqual(dropAction(card,el({}, {'.sort-card[data-in]':el({in:'rock'})})),{action:'challenge-drop',value:'rock',extra:{itemId:'a'}},'a card lying in a basket stands for that basket');
 assert.equal(dropAction(card,el({}, {'challenge-bin':el({value:'sand'})})),null,'the basket it is already in');
 const pile=el({action:'challenge-order',value:'b'}),placed=el({action:'challenge-unplace',value:'c'}),slot=el({orderSlot:'2'});
 assert.deepEqual(dropAction(pile,el({}, {'data-order-slot':slot})),{action:'challenge-place',value:'b',extra:{index:2}});
 assert.deepEqual(dropAction(placed,el({}, {'.order-pile':el({})})),{action:'challenge-unplace',value:'c'});
 assert.equal(dropAction(pile,el({}, {'.order-pile':el({})})),null);
 assert.equal(dropAction(card,null),null);
});

test('solving every card task by drops and slot placement still passes the same judge',()=>{
 for(const [chapter,tasks] of Object.entries(challenges))for(const [index,task] of tasks.entries()){
  if(!['sort','match','order'].includes(task.type))continue;
  const n=+chapter,run=session('s'+n+(index<2?'c':'d'),index%2);run.state.settings.unlockAll=true;
  if(task.type==='order')[...task.answer].reverse().forEach(id=>run.send('challenge-place',id,{index:task.answer.indexOf(id)}));
  else task.items.forEach(item=>run.send('challenge-drop',item.answer,{itemId:item.id}));
  assert.ok(correctResponse(task,run.state.research[n].answers[task.id]),task.id);
  assert.ok(run.state.research[n].solved.includes(task.id),task.id);
  assert.match(run.screen(),/class="challenge-play play-[a-z -]*is-done"/,task.id);
 }
});

test('while cards are left, a finger tap on a card inside a basket puts the waiting card in that basket; the keyboard still picks the card',()=>{
 const sort=challenges[3][0],run=session('s3c'),answer=()=>run.state.research[3].answers[sort.id],[a,b,c]=sort.items,tap={event:{detail:1}},key={event:{detail:0}};
 run.send('challenge-bin',a.answer);
 run.send('challenge-pick',a.id,tap);
 assert.equal(answer()[b.id],a.answer,'the waiting card went into the basket that holds the tapped card');
 run.send('challenge-pick',a.id,key);run.send('challenge-bin',b.answer===a.answer?sort.bins.find(bin=>bin.id!==a.answer).id:b.answer);
 assert.notEqual(answer()[a.id],a.answer,'picked by keyboard, the placed card itself moves');
 assert.equal(answer()[c.id],undefined);
});

test('four challenge boards put the observation picture on the baskets and words themselves',()=>{
 for(const [route,index,count,folded] of [['s1c',1,3,false],['s3c',0,2,false],['s4c',1,2,true],['s5c',0,3,true],['s5c',1,0,false]]){
  const state=freshState();state.settings.unlockAll=true;state.route=route;state.research[+route[1]].c=index;
  const html=challengeScreen(state,+route[1],'c');
  assert.equal((html.match(/class="target-photo" aria-hidden="true"/g)??[]).length,count,route+index);
  assert.equal(html.includes(' art-in-targets'),folded,route+index);
 }
});
