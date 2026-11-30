import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {freshState, normalize} from '../src/state.js';
import {learning, recordDetail, report, certificate, link, evidenceSummary} from '../src/screens.js';
import {chapters, terrains} from '../src/data.js';

const source = file => new URL(`../${file}`, import.meta.url);
test('all twenty learning pages expose chapter concepts and a plain-language recall', () => {
  const state = freshState();
  for (const chapter of chapters) for (const step of 'abcd') {
    state.route = `s${chapter.id}${step}`;
    const html = learning(state, chapter.id, step);
    for (const term of chapter.keyConcepts) assert.ok(html.includes(`<mark>${term}</mark>`));
    assert.ok(!html.includes(chapter.conceptSummary), 'the hint leaves the conclusion for the learner');
    state.completed.push(chapter.id);
    assert.ok(learning(state, chapter.id, step).includes(chapter.conceptSummary));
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
  assert.ok(certificate(state).includes('생물의 구멍과 갈대를 건드리지 않고, 쓰레기는 되가져감.'));
});
test('the last final case offers a route to the first remaining situation', () => {
  const state=freshState();state.links={0:{},2:{},3:{},4:{}};
  const html=link(state,{caseIndex:4});
  assert.match(html,/data-action="case" data-value="1"[^>]*>남은 상황 풀기/);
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


test('only misclassified samples are marked after review, without clearing correct choices',()=>{
 const s=freshState();Object.assign(s.drafts[1],{samples:['asia','pacific','africa'],atmosphere:true,classifications:{asia:'바다',pacific:'바다',africa:'육지'},conclusion:'global'});
 const html=learning(s,1,'b',{sampleReview:true});
 assert.match(html,/data-sample="asia"[^>]*class="sample-token recheck"/);
 assert.equal((html.match(/sample-token recheck/g)||[]).length,1);
 assert.match(html,/어떤 부분을 보고 골랐나요/);
 assert.equal(s.drafts[1].classifications.africa,'육지');
});

test('the first observation shows surface spots and the air as separate goals from the start',()=>{
 const s=freshState();
 assert.match(learning(s,1,'a'),/지표 <b data-earth-sites>0\/3<\/b>.*지구를 둘러싼 공기 <b data-earth-air>0\/1<\/b>/);
 s.drafts[1].samples=['asia','pacific','africa'];
 assert.match(learning(s,1,'a'),/data-earth-sites>3\/3<.*data-earth-air>0\/1</);
 s.drafts[1].atmosphere=true;
 assert.match(learning(s,1,'a'),/data-earth-air>1\/1</);
});

test('the area comparison shows both data, asks which fits, then asks why',()=>{
 const unsorted=freshState();Object.assign(unsorted.drafts[1],{samples:['asia','pacific','africa'],atmosphere:true});
 assert.doesNotMatch(learning(unsorted,1,'b'),/area-versus|내가 나눈 결과/,'the land/sea tally waits until the learner sorts every sample');
 const s=freshState();Object.assign(s.drafts[1],{samples:['asia','pacific','africa'],atmosphere:true,classifications:{asia:'육지',pacific:'바다',africa:'육지'}});
 let html=learning(s,1,'b');
 assert.match(html,/자료 가\. 지도 위에 내가 고른 곳 3군데를 핀으로 꽂았어요\. 내가 나눈 결과 육지 2곳, 바다 1곳\./);
 assert.match(html,/3곳만 보면<\/b> 육지가 더 많아 보여요\. 그런데 <b>지구 전체<\/b>를 보면 바다가 훨씬 넓어요/);
 assert.match(html,/자료 나\. 지구 겉면 전체를 같은 넓이의 칸 20개로 나눈 그림\. 바다 14칸, 육지 6칸\./);
 assert.equal((html.match(/<i class="area-sea">/g)||[]).length,14);
 assert.equal((html.match(/<i class="area-land">/g)||[]).length,6);
 for(const value of ['sample','global'])assert.ok(html.includes(`data-field="conclusion" data-value="${value}"`));
 for(const value of ['equal','count'])assert.ok(html.includes(`data-field="areaReason" data-value="${value}"`));
 assert.doesNotMatch(html,/area-clue/,'the clue waits for a checked wrong answer');
 // The reason step opens once the data is chosen.
 assert.match(html,/<details class="question-step" name="area-result" open><summary><span class="area-step" aria-hidden="true">2<\/span>/);
 s.drafts[1].conclusion='sample';s.drafts[1].areaReason='count';
 html=learning(s,1,'b',{sampleReview:true});
 assert.match(html,/<details class="question-step" name="area-result" open><summary><span class="area-step" aria-hidden="true">3<\/span>/);
 assert.match(html,/area-clue/);
 assert.equal(s.drafts[1].classifications.asia,'육지','reviewing keeps the sorted samples');
 s.drafts[1].conclusion='global';s.drafts[1].areaReason='equal';
 assert.doesNotMatch(learning(s,1,'b',{sampleReview:true}),/area-clue/);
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
