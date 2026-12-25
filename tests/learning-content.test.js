import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {freshState, normalize} from '../src/state.js';
import {learning, recordDetail, report, certificate, link, linkRecall, evidenceSummary, areaLooks} from '../src/screens.js';
import {chapters, terrains, AREA_GRID, finalCases} from '../src/data.js';

const source = file => new URL(`../${file}`, import.meta.url);
test('all twenty learning pages expose chapter concepts and a plain-language recall', () => {
  const state = freshState();
  for (const chapter of chapters) for (const step of 'abcd') {
    state.route = `s${chapter.id}${step}`;
    const html = learning(state, chapter.id, step);
    // 핵심 낱말과 개념 요약은 학생이 장을 마쳐 결론을 낸 뒤에만 힌트에 보인다(2026-12-11).
    assert.ok(!html.includes('class="hint-terms"'), 'the hint leaves the concept names for after the conclusion');
    assert.ok(!html.includes(chapter.conceptSummary), 'the hint leaves the conclusion for the learner');
    state.completed.push(chapter.id);
    const done = learning(state, chapter.id, step);
    assert.ok(done.includes(chapter.conceptSummary));
    for (const term of chapter.keyConcepts) assert.ok(done.includes(`<mark>${term}</mark>`));
    state.completed.pop();
  }
});
test('new coast albums use individual observations while old pins keep their original image', () => {
  for (const photoVersion of [1, 2]) {
    const state = freshState();
    Object.assign(state.drafts[3], {
      photoVersion, photos: terrains.map(t => t.id),
      pins: Object.fromEntries(terrains.map(t => [t.id, {x:35,y:62}])),
      features: Object.fromEntries(terrains.map(t => [t.id, t.feature])), compare:'through',
    });
    state.evidence[3] = {data:structuredClone(state.drafts[3]), research:structuredClone(state.research[3])};
    for (const html of [learning(state,3,'b'), recordDetail(state,3), report(state)]) {
      assert.equal(html.includes('illustrations/coast-cave.webp'),photoVersion===2);
      if(photoVersion===1) assert.ok(html.includes('coast.webp'));
    }
    assert.match(learning(state,3,'b'), /left:35%;top:62%/);
  }
  const legacy = freshState();delete legacy.drafts[3].photoVersion;
  assert.equal(normalize(legacy).drafts[3].photoVersion,1);
});
test('the conservation message uses only the creatures in saved observation evidence', () => {
  const state=freshState();
  assert.match(certificate(state),/갯벌 생물을 관찰하면/);
  state.evidence[5]={data:{found:['crab']}};
  assert.match(certificate(state),/게의 특징을 관찰함/);
  assert.doesNotMatch(certificate(state),/짱뚱어의 특징을 관찰/);
  assert.ok(certificate(state).includes('갯벌은 생물의 집이므로 구멍과 갈대를 건드리지 않고 쓰레기는 되가져감.'));
});
test('the last final case offers a route to the first remaining situation', () => {
  const state=freshState();state.links={0:{},2:{},3:{},4:{}};
  const html=link(state,{caseIndex:4});
  assert.match(html,/data-action="case" data-value="1"[^>]*>남은 상황 풀기/);
});
test('link record cards recall what the child did without giving away a reason', () => {
  const state=freshState();
  state.evidence={1:{data:{samples:['a','b','c'],cells:['1']}},2:{data:{fresh:40}},3:{data:{photos:['a','b']}},4:{data:{a:0,b:3}},5:{data:{found:['a','b','c']}}};
  const lines=[1,2,3,4,5].map(n=>linkRecall(state,n));
  assert.deepEqual(lines.map(l=>/\d/.test(l)),[true,true,true,true,true]);
  for(const c of finalCases)for(const r of c.reasons)for(const l of lines)assert.ok(!l.includes(r));
  // 아직 안 모은 기록(연습 모드)도 깨지지 않고, 다음 상황 버튼은 첫 번째 안 이은 상황으로 간다.
  const html=link(freshState(),{caseIndex:0});
  for(const c of chapters)assert.ok(html.includes(`「${c.title}」에서 모을 기록이야.`));
  const one=freshState();one.links={0:{stage:finalCases[0].stage,reason:finalCases[0].answer}};
  assert.match(link(one,{caseIndex:0,linkStage:finalCases[0].stage,linkReason:finalCases[0].answer}),/data-action="case" data-value="1"[^>]*>다음 상황/);
});
// 2026-12-25 고도화 5: 상황을 읽고 기록 카드를 고르면 그다음에 이유가 나온다. 한 번에 보이는 카드는 다섯 장을 넘지 않는다.
test('the evidence link shows record cards first and the reasons only after one record is picked', () => {
  const state=freshState(),c=finalCases[0],cards=html=>(html.match(/class="lk-record[ "]/g)??[]).length+(html.match(/class="choice[ "]/g)??[]).length;
  const first=link(state,{caseIndex:0});
  assert.equal((first.match(/data-action="link-stage" data-value="\d"/g)??[]).length,chapters.length);
  assert.doesNotMatch(first,/lk-reasons-step|data-field="linkReason"/);
  const second=link(state,{caseIndex:0,linkStage:c.stage});
  assert.doesNotMatch(second,/lk-records-step/);
  assert.equal((second.match(/data-field="linkReason"/g)??[]).length,c.reasons.length);
  assert.match(second,/data-action="link-stage" data-value=""[^>]*>.*기록 다시 고르기/);
  assert.match(second,new RegExp(`lk-slot-record filled[^>]*>.*<b>${chapters[c.stage-1].evidence}</b>`));
  for(const html of [first,second])assert.ok(cards(html)<=5,`카드 ${cards(html)}장`);
  // 다 이은 상황에는 다시 고르기가 없다.
  state.links={0:{stage:c.stage,reason:c.answer}};
  assert.doesNotMatch(link(state,{caseIndex:0,linkStage:c.stage,linkReason:c.answer}),/기록 다시 고르기/);
});
test('the evidence link cards use the photos the student took in chapters 3 and 4', () => {
  const state=freshState();
  state.evidence[3]={data:{photos:terrains.map(t=>t.id),photoVersion:2,pins:{},features:{}}};
  state.evidence[4]={data:{a:0,b:4}};
  const html=link(state,{caseIndex:0});
  for(const t of terrains)assert.match(html,new RegExp(`lk-shots">[^]*coast-${t.id}`));
  assert.equal((html.match(/class="tide-scene"/g)??[]).length,2);
  // 사진이 없는 장은 그 장의 그림을 그대로 쓴다.
  assert.match(html,/illustrations\/evidence-1/);
  assert.doesNotMatch(link(freshState(),{caseIndex:0}),/lk-shots/);
});
test('legacy tide summaries describe the observed heights without naming a turning interval', () => {
  const state=freshState();
  state.evidence[4]={data:{a:0,b:4,concept:'in'}};
  assert.match(evidenceSummary(state,4),/두 시각의 물 높이/);
  assert.doesNotMatch(evidenceSummary(state,4),/밀물의 변화/);
  state.evidence[4].data.b=3;
  assert.match(evidenceSummary(state,4),/밀물의 변화/);
});
test('six generated observations match the published manifest and credit copies', () => {
  const manifest=JSON.parse(readFileSync(source('public/assets/illustrations/manifest.json')));
  for (const name of ['coast-cave','coast-arch','coast-cliff','coast-sand','residue-salt','residue-clear']) {
    const record=manifest[name];const bytes=readFileSync(source(`public/assets/${record.file}`));
    assert.equal(record.bytes,bytes.length);
    assert.equal(record.sha256,createHash('sha256').update(bytes).digest('hex'));
    assert.deepEqual([record.width,record.height],name.startsWith('coast')?[960,720]:[640,640]);
    assert.equal(record.alphaRange[0],name.startsWith('coast')?255:0);
    assert.ok(record.alphaRange[1]>=254);
  }
  assert.equal(readFileSync(source('assets/CREDITS.md'),'utf8'),readFileSync(source('public/assets/CREDITS.md'),'utf8'));
});


test('the first observation shows surface spots and the air as separate goals from the start',()=>{
 const s=freshState();
 assert.match(learning(s,1,'a'),/땅과 바다 <b data-earth-sites>0\/3<\/b>.*지구를 둘러싼 공기 <b data-earth-air>0\/1<\/b>/);
 s.drafts[1].samples=['asia','pacific','africa'];
 assert.match(learning(s,1,'a'),/data-earth-sites>3\/3<.*data-earth-air>0\/1</);
 s.drafts[1].atmosphere=true;
 assert.match(learning(s,1,'a'),/data-earth-air>1\/1</);
});

test('the area comparison paints equal-area cells, counts them, then asks which is wider and why',()=>{
 const landCells=[...AREA_GRID.cells].flatMap((k,i)=>k==='L'?[String(i)]:[]);
 assert.equal(AREA_GRID.cells.length,AREA_GRID.cols*AREA_GRID.rows);
 assert.equal(landCells.length,10,'ten cells are clearly land; the coast cells may go either way');
 const s=freshState();Object.assign(s.drafts[1],{samples:['asia','pacific','africa'],atmosphere:true});
 let html=learning(s,1,'b');
 assert.equal((html.match(/data-action="area-cell"/g)||[]).length,50);
 assert.doesNotMatch(html,/data-sample|내가 고른/,'the observed sample spots are no longer part of this step');
 assert.match(html,/칠한 칸이 아직 없어요/);
 assert.doesNotMatch(html,/육지 0칸|육지 칸 0개/,'nothing painted yet is not "0 land cells"');
 s.drafts[1].cells=landCells;html=learning(s,1,'b');
 assert.equal((html.match(/class="area-cell land"/g)||[]).length,10);
 assert.match(html,/칠한 육지 칸 10개, 남은 바다 칸 40개/);
 assert.equal((html.match(/<i class="area-land">/g)||[]).length,10);
 for(const value of ['sea','land'])assert.ok(html.includes(`data-field="conclusion" data-value="${value}"`));
 assert.doesNotMatch(html,/data-field="areaReason"/,'the how-many-times question waits for the learner\'s own conclusion');
 s.drafts[1].conclusion='sea';html=learning(s,1,'b');
 for(const value of ['tally','bigger','spots'])assert.ok(html.includes(`data-field="areaReason" data-value="${value}"`));
 assert.match(html,/그 근거는 무엇이야\?/);
 assert.doesNotMatch(html,/area-explain/,'the explanation appears only once the learner picked the evidence');
 // 근거를 고르면 ③이 접히고, 고른 근거와 결론을 이은 「내 설명」이 칸 그림 아래에 나온다. 틀린 근거도 내 말 그대로 보여 준다(맞고 틀림은 확인할 때).
 for(const [reason,line] of [['tally','넓이가 같은 칸으로 세면 바다 칸이 더 많아서, 바다가 육지보다 넓어.'],['bigger','바다 칸 하나가 육지 칸 하나보다 커서, 바다가 육지보다 넓어.']]){
  s.drafts[1].areaReason=reason;const said=learning(s,1,'b');
  assert.ok(said.includes(`<p class="area-explain"><b>내 설명</b>${line}</p>`),reason);
  assert.doesNotMatch(said,/<details class="question-step" name="area-result" open>/,'both questions fold so the sentence has room');
 }
 s.drafts[1].conclusion='land';s.drafts[1].areaReason='tally';
 assert.ok(learning(s,1,'b').includes('넓이가 같은 칸으로 세면 육지 칸이 더 많아서, 육지가 바다보다 넓어.'),'the options follow the learner\'s own conclusion');
 // 몇 배쯤 물음 때의 저장(twice)은 보기에 없으니 설명 문장 없이 ③을 다시 연다.
 s.drafts[1].conclusion='sea';s.drafts[1].areaReason='twice';
 assert.doesNotMatch(learning(s,1,'b'),/area-explain/);
 s.drafts[1].areaReason='';html=learning(s,1,'b');
 assert.doesNotMatch(html,/class="area-cell[^"]*reveal|area-clue|data-action="area-cell"[^>]*disabled/,'nothing is revealed before checking');
 s.drafts[1].conclusion='sea';
 assert.match(learning(s,1,'b'),/<details class="question-step" name="area-result" open><summary><span class="area-step" aria-hidden="true">3<\/span>/);
 // 두 번째로 틀리면 다시 볼 곳 둘레에 테두리 하나가 생긴다(2026-12-26: 틀린 칸 하나가 아니라 둘레 한 칸까지). 칸은 그대로 누를 수 있다.
 html=learning(s,1,'b',{areaCheck:[+landCells[0]]});
 const [[c0,r0,c1,r1]]=areaLooks([+landCells[0]]),wide=(c1-c0+1)*(r1-r0+1);
 assert.equal((html.match(/class="area-look"/g)||[]).length,1);assert.ok(wide>=4,'the outline covers more than the wrong cell');
 assert.equal((html.match(/, 다시 볼 곳"/g)||[]).length,wide);assert.doesNotMatch(html,/recheck/);
 assert.doesNotMatch(html,/data-action="area-cell"[^>]*disabled|area-clue/);
 // After a wrong check the corrected cells and questions blink, everything is locked and both questions stay open.
 html=learning(s,1,'b',{areaReveal:{cells:[+landCells[0]],fields:['areaReason']}});
 assert.equal((html.match(/class="area-cell[^"]* reveal"/g)||[]).length,1);
 assert.equal((html.match(/data-action="area-cell"[^>]*disabled/g)||[]).length,50);
 assert.equal((html.match(/<details class="question-step[^"]*" open>/g)||[]).length,2,'both answers stay open together');
 assert.match(html,/question-step reveal" open><summary><span class="area-step" aria-hidden="true">3/);
 assert.match(html,/정답을 보여 줄게요\. 반짝이는 칸 1개를 고쳤어요/);
});

test('the two rewards are told apart in one line',async()=>{
 const {REWARD_ROLES}=await import('../src/data.js');
 assert.match(REWARD_ROLES,/도장.*카드/);
 assert.equal(REWARD_ROLES.split(/[.\n]/).filter(Boolean).length,1);
 for(const file of ['src/chapter-reward.js','src/settingsContent.js'])assert.ok(readFileSync(source(file),'utf8').includes('REWARD_ROLES'));
});

test('a viewed coast photo with the wrong feature is not counted as correctly classified',()=>{
 const s=freshState();Object.assign(s.drafts[3],{photos:terrains.map(t=>t.id),pins:{sand:{x:40,y:60}},features:{sand:terrains.find(t=>t.id==='cliff').feature}});
 const html=learning(s,3,'b');
 assert.match(html,/본 사진 4 \/ 4 · 정확히 분류 0 \/ 4/);
 assert.doesNotMatch(html,/photo-card [^"]*is-done/);
 assert.match(html,/모래사장 사진의 특징은/);
 assert.match(html,/aria-label="모래사장 특징 다시 고르기"/);
});
