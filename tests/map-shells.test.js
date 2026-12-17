import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {MAP_SHELLS,SHELL_PICK,normalizeShells,shellInReach,shellNote,shellChipHtml,shellBookHtml} from '../src/map-shells.js';
import {hubMap,hubDoors,hubResidents,hubDistance,nearestHubRoad} from '../src/hub-world.js';
import {mapVillainStages} from '../src/map-villain-content.js';
import {freshState,normalize} from '../src/state.js';

test('ten shells, two for each chapter, each with a picture, a concept and a question that is not the concept',()=>{
  assert.equal(MAP_SHELLS.length,10);
  assert.equal(new Set(MAP_SHELLS.map(s=>s.id)).size,10);
  assert.equal(new Set(MAP_SHELLS.map(s=>s.name)).size,10);
  for(const chapter of [1,2,3,4,5])assert.equal(MAP_SHELLS.filter(s=>s.chapter===chapter).length,2,`chapter ${chapter}`);
  for(const s of MAP_SHELLS){
    assert.ok(existsSync(new URL(`../public/assets/shells/${s.id}.webp`,import.meta.url)),`${s.id}.webp`);
    assert.ok(s.concept.length>=10&&s.concept.length<=45,`${s.id} concept length`);
    assert.match(s.wonder,/까요\? .+요\.$/,`${s.id} wonder asks, then says where to find out`);
    assert.ok(!s.wonder.includes(s.concept),`${s.id} wonder must not give the concept away`);
  }
});

test('every shell lies where the hero walks, clear of buildings, doors, a waiting villain, residents, the starting party and other shells',()=>{
  const edge=hubMap.roadRadius-hubMap.radius; // 길 가운데에서 주인공이 벗어날 수 있는 거리
  const inBox=(p,[l,t,r,b])=>p.x>l&&p.x<r&&p.y>t&&p.y<b,half=8; // half: 조개 그림 반쪽
  for(const s of MAP_SHELLS){
    const road=nearestHubRoad(s).distance,plaza=hubDistance(s,hubMap.spawn)<=43;
    assert.ok(road<=edge||plaza,`${s.id} on a road or the plaza`);
    // 조개를 누르면 가장 가까운 길 위 점으로 걸어간다: 거기서 손이 닿아야 한다.
    assert.ok(road<SHELL_PICK-4,`${s.id} is reached by a tap, which walks to the nearest point on a road`);
    assert.ok(Math.min(...hubDoors.map(door=>hubDistance(s,door)))>=22,`${s.id} is picked before a door is entered`);
    // 건물 그림(이름표 포함) 위에 놓이면 벽에 붙은 것처럼 보이고, 누르면 건물로 들어가 버린다.
    for(const d of hubDoors)assert.ok(!inBox(s,[d.buildingX-54-half,d.buildingY-66-half,d.buildingX+54+half,d.y+10+half]),`${s.id} is not on building ${d.id}`);
    // 학습자가 다가가면 악당은 제자리에서 조금만 움직인다: 그 몸과 타격 표시에 가리지 않는다.
    for(const v of mapVillainStages)assert.ok(!inBox(s,[v.x-30-half,v.y-48-half,v.x+30+half,v.y+6+half]),`${s.id} is not under villain ${v.id}`);
    for(const r of hubResidents)assert.ok(!inBox(s,[r.x-13-half,r.y-51-half,r.x+13+half,r.y+2+half]),`${s.id} is not under ${r.name} or the chat mark`);
    assert.ok(hubDistance(s,hubMap.spawn)>=34,`${s.id} is not picked at the starting point`);
    for(const other of MAP_SHELLS)if(other!==s)assert.ok(hubDistance(s,other)>=40,`${s.id} and ${other.id} apart`);
  }
});

test('picking: only an uncollected shell within reach of the hero',()=>{
  const [first]=MAP_SHELLS;
  assert.equal(shellInReach({x:first.x+SHELL_PICK,y:first.y},[]),first);
  assert.equal(shellInReach({x:first.x+SHELL_PICK+1,y:first.y},[]),null);
  assert.equal(shellInReach({x:first.x,y:first.y},[first.id]),null);
  assert.equal(shellInReach(null,[]),null);
});

test('a shell asks a question before its chapter is finished and gives the concept after',()=>{
  const shell=MAP_SHELLS.find(s=>s.chapter===2);
  assert.deepEqual(shellNote(shell,()=>false),{label:'궁금해요',text:shell.wonder});
  assert.deepEqual(shellNote(shell,n=>n===2),{label:'개념',text:shell.concept});
});

test('saved shells keep known ids once, in pickup order; old saves start with none',()=>{
  assert.deepEqual(normalizeShells(['pearl','nope','scallop','pearl',7]),['pearl','scallop']);
  assert.deepEqual(normalizeShells(undefined),[]);
  assert.deepEqual(normalizeShells({pearl:true}),[]);
  assert.deepEqual(freshState().shells,[]);
  const saved=JSON.parse(JSON.stringify(freshState()));
  assert.deepEqual(normalize({...saved,shells:['oyster','x','oyster']}).shells,['oyster']);
  delete saved.shells;
  assert.deepEqual(normalize(saved).shells,[]);
});

test('the basket chip piles the collected shells and counts them; the book shows only what was found',()=>{
  assert.match(shellChipHtml([]),/조개 바구니 0\/10개/);
  const chip=shellChipHtml(['scallop','pearl'],true);
  assert.match(chip,/조개 바구니 2\/10개/);
  assert.equal(chip.match(/<img /g).length,2);
  assert.equal(chip.match(/is-new/g).length,1);
  assert.match(shellChipHtml(MAP_SHELLS.map(s=>s.id)),/is-complete/);
  const book=shellBookHtml(['scallop'],()=>false);
  assert.equal(book.match(/is-found/g).length,1);
  assert.equal(book.match(/아직 못 주운 조개/g).length,9);
  assert.ok(book.includes(MAP_SHELLS[0].wonder)&&!book.includes(MAP_SHELLS[0].concept));
  assert.ok(!book.includes(MAP_SHELLS[1].name),'an unfound shell stays unnamed');
  assert.ok(shellBookHtml(['scallop'],()=>true).includes(MAP_SHELLS[0].concept));
});
