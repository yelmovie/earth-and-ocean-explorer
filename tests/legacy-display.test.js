import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { freshState, completeStage, linkEvidence, normalize, allLinked } from '../src/state.js';
import { sites, terrains, creatures, finalCases } from '../src/data.js';
import { challenges } from '../src/challenge-data.js';
import { certificate, link, learning } from '../src/screens.js';
import { stageGuide, stageRecap } from '../src/activity-flow.js';

function completedState() {
  const state=freshState();
  Object.assign(state.drafts[1],{samples:['asia','pacific','africa'],atmosphere:true,conclusion:'global'});
  state.drafts[1].classifications=Object.fromEntries(state.drafts[1].samples.map(id=>[id,sites.find(site=>site.id===id).type]));
  Object.assign(state.drafts[2],{fresh:40,sea:40,heatFresh:1,heatSea:1,prediction:'same',prepared:true,heated:true,seenBefore:true,seenAfter:true,residue:'sea',reason:'dissolved'});
  Object.assign(state.drafts[3],{photos:terrains.map(terrain=>terrain.id),pins:Object.fromEntries(terrains.map(terrain=>[terrain.id,{x:50,y:50}])),features:Object.fromEntries(terrains.map(terrain=>[terrain.id,terrain.feature])),compare:'through'});
  Object.assign(state.drafts[4],{a:0,b:3,markers:['pole','rock'],direction:'up',concept:'in'});
  Object.assign(state.drafts[5],{found:creatures.map(creature=>creature.id),features:Object.fromEntries(creatures.map(creature=>[creature.id,creature.feature])),value:'habitat',action:'observe'});
  for(let chapter=1;chapter<=5;chapter++){
    for(const task of challenges[chapter]){
      state.research[chapter].answers[task.id]=['choice','multi','order'].includes(task.type)?structuredClone(task.answer):Object.fromEntries(task.items.map(item=>[item.id,item.answer]));
      state.research[chapter].solved.push(task.id);
    }
    assert.equal(completeStage(state,chapter),true);
  }
  finalCases.forEach((item,index)=>linkEvidence(state,index,item.stage,item.answer));
  return state;
}

function legacyState(chapters=[1,2,3,4,5]) {
  const raw=completedState();
  delete raw.finalDraft;
  for(const chapter of chapters){
    raw.evidence[chapter].contentVersion=2;
    delete raw.evidence[chapter].research;
    delete raw.research[chapter];
  }
  return normalize(raw);
}

const mainSource=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
const restoreSource=mainSource.slice(mainSource.indexOf('function restoreLinkDraft(){'),mainSource.indexOf('\nfunction syncLinkGuidance(){'));
function restoreDraft(state) {
  // main.js imports CSS and mounts the app. Run its actual restoration function
  // independently so this regression remains a Node test without a browser.
  runInNewContext(restoreSource+'\nrestoreLinkDraft();',{state});
}

test('certificates omit numeric progress while preserving archived extension records',()=>{
  for(const [state,count] of [[completedState(),20],[legacyState(),0],[legacyState([1,3]),12]]){
    assert.equal(allLinked(state),true);
    const output=certificate(state);
    assert.match(output,/푸른행성 조사원 인증서/);
    assert.doesNotMatch(output,/확장 활동 \d+개|기록 5묶음|증거 연결 5개 완성/);
    assert.equal(Object.values(state.evidence).reduce((sum,evidence)=>sum+(evidence.research?.solved.length??0),0),count);
  }
});

// 2026-12-24: 인증서 단추는 다른 번호와 같이 [인쇄 / PDF 저장][PNG 저장][닫기]. 닫기는 탐사 지도로 가고, 인쇄·PNG가 찍는 종이 안에는 없다.
test('the certificate closes to the map with a 닫기 button outside the printed paper',()=>{
  for(const state of [completedState(),freshState()]){
    const output=certificate(state),[paper,controls]=output.split('<footer class="cert-controls">');
    assert.match(controls,/data-action="go" data-value="hub">닫기<\/button>/);
    assert.doesNotMatch(output,/탐사 지도<\/button>/);
    assert.doesNotMatch(paper,/닫기/);
  }
});

test('an old completed link reentry restores its saved answer before rendering',()=>{
  const state=legacyState(),evidence=structuredClone(state.evidence),issuedAt=state.issuedAt;
  assert.deepEqual(state.finalDraft,{caseIndex:0,stage:null,reason:null});
  restoreDraft(state);
  assert.deepEqual(state.finalDraft,{caseIndex:0,...state.links[0]});
  const output=link(state,{caseIndex:0,linkStage:state.finalDraft.stage,linkReason:state.finalDraft.reason});
  // 두 걸음(2026-12-25): 고른 기록은 빈칸에 끼워져 보이고, 기록 카드 대신 이유가 열린다.
  assert.match(output,/lk-slot lk-slot-record filled/);
  assert.doesNotMatch(output,/lk-records-step/);
  assert.match(output,/class="choice selected"/);
  assert.deepEqual(state.evidence,evidence);
  assert.equal(state.issuedAt,issuedAt);
  assert.match(mainSource,/if\(r==='link'\)restoreLinkDraft\(\);/,'normal render entry restores the draft');
});

test('partial or deliberately changed final choices survive reentry',()=>{
  for(const draft of [{caseIndex:0,stage:2,reason:null},{caseIndex:0,stage:null,reason:0},{caseIndex:0,stage:2,reason:0}]){
    const state=legacyState();
    state.finalDraft=structuredClone(draft);
    restoreDraft(state);
    assert.deepEqual(state.finalDraft,draft);
  }
  const fresh=freshState();
  restoreDraft(fresh);
  assert.deepEqual(fresh.finalDraft,{caseIndex:0,stage:null,reason:null});
});

test('a chapter 1 save from before the cell painting never reports 0 land cells, and invites painting',()=>{
  const s=legacyState();
  assert.equal(s.drafts[1].conclusion,'global');assert.equal(s.drafts[1].cells.length,0);
  assert.equal(stageRecap(s,1).endsWith('바다가 육지보다 넓어.'),true);
  assert.doesNotMatch(stageRecap(s,1),/칸/);
  s.route='s1b';
  const html=learning(s,1,'b');
  assert.doesNotMatch(html,/육지 0칸|육지 칸 0개/);
  assert.match(html,/칠한 칸이 아직 없어요/);
  assert.doesNotMatch(html,/data-field="(conclusion|areaReason)"/,'no unanswered question with nothing painted');
  assert.deepEqual(stageGuide(s),['지도 칸을 칠해 바다와 육지 넓이를 견줘 봐요.','.area-grid']);
  s.drafts[1].cells=['6'];
  assert.match(learning(s,1,'b'),/data-field="conclusion"/);
  assert.equal(stageGuide(s)[1],'[data-field="conclusion"]');
});

test('links made before stars were counted do not claim 0 stars',()=>{
  const s=legacyState();
  delete s.achievement.linkFirst;delete s.achievement.linkMissed;
  const html=link(s,{});
  assert.match(html,/다섯 상황 모두 연결!/);
  assert.doesNotMatch(html,/0개/);
});
