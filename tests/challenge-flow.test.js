import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { challenges, correctResponse, pageReady, PAGE_SIZE, CHAPTER_TASKS } from '../src/challenge-data.js';
import { handleChallenge, challengeScreen, forgetTries } from '../src/challenges.js';
import { freshState, normalize } from '../src/state.js';

function session(){
 const state=freshState(),calls={saved:0,rendered:0,feedback:[],routes:[],rewards:[],sounds:[]};
 const ctx={state,save:()=>calls.saved++,render:()=>calls.rendered++,feedback:(...message)=>calls.feedback.push(message),navigate:route=>calls.routes.push(route),finishChapter:n=>calls.rewards.push(n),sound:name=>calls.sounds.push(name)};
 const send=(action,value,extra={})=>handleChallenge({...ctx,action,value,...extra});
 const visit=(n,index)=>{state.route=`s${n}${index<PAGE_SIZE?'c':'d'}`;send('challenge-task',index%PAGE_SIZE);};
 return {state,calls,send,visit};
}
function solve(run,task){
 if(['choice','multi'].includes(task.type))run.send('challenge-look');// 앞선 시험이 남긴 잠금을 연다(잠금은 방문 동안 모듈에 남는다)
 if(task.type==='choice')run.send('challenge-answer',task.answer);
 else if(task.type==='multi')task.answer.forEach(id=>run.send('challenge-answer',id));
 else if(task.type==='order')task.answer.forEach(id=>run.send('challenge-order',id));
 else task.items.forEach(item=>run.send('challenge-bin',item.answer));
}

test('all 20 activities validate through their meaningful inputs without confirm or card-pick clicks',()=>{
 const run=session();
 for(const [chapter,tasks] of Object.entries(challenges)){
  const n=Number(chapter);
  for(const [index,task] of tasks.entries()){
   run.visit(n,index);solve(run,task);
   assert.ok(run.state.research[n].solved.includes(task.id),task.id);
   assert.ok(correctResponse(task,run.state.research[n].answers[task.id]),task.id);
   const screen=challengeScreen(run.state,n,index<PAGE_SIZE?'c':'d');
   assert.match(screen,/class="primary is-ready next-target/,'solved tasks show the next available action');
   assert.match(screen,/aria-describedby="challenge-guidance"/);
   assert.match(run.calls.feedback.at(-1)[0],/다음|남은|이어|배지|넘어|적용/,'success feedback keeps the next-step instruction');
   assert.ok(screen.includes('challenge-why-card')&&screen.includes(task.why),'a solved task restates its key idea');
   assert.equal(run.state.research[n][index<PAGE_SIZE?'c':'d'],index%PAGE_SIZE,'outside the browser no timer moves the learner');
  }
  assert.equal(run.state.research[n].solved.length,CHAPTER_TASKS);
  assert.ok(pageReady(run.state,n,'c')&&pageReady(run.state,n,'d'));
 }
 const restored=normalize(JSON.parse(JSON.stringify(run.state)));
 assert.equal(Object.values(restored.research).reduce((sum,r)=>sum+r.solved.length,0),20);
 assert.deepEqual(run.state.completed,[],'solving practice tasks must not invent badges');
 assert.equal(run.state.revised,0,'partial responses are not wrong attempts');
});

test('automatic card selection supports a wrong answer, correction and a single drop commit',()=>{
 const run=session(),task=challenges[1][1];run.visit(1,1);
 // 선 잇기는 말 하나에 선 하나(2026-12-07): 앞의 두 설명을 서로 바꿔 이은 틀린 답
 run.send('challenge-bin','sea');run.send('challenge-bin','land');run.send('challenge-bin','air');
 assert.deepEqual(run.state.research[1].answers[task.id],{a:'sea',b:'land',c:'air'});
 assert.ok(!run.state.research[1].solved.includes(task.id));
 assert.equal(run.state.revised,1);
 const review=challengeScreen(run.state,1,'c');
 assert.match(review,/challenge-guidance[^>]*>카드에 적힌 말을 한 장씩 다시 읽어요/);
 assert.match(review,/class="challenge-play play-link is-miss"/,'the linked cards shake once right after the wrong answer');
 assert.doesNotMatch(review,/<details class="moa-hint" open[ >]/);
 const saved=run.calls.saved,rendered=run.calls.rendered;
 run.send('challenge-drop','land',{itemId:'a'});
 assert.equal(run.calls.saved,saved+1);
 assert.equal(run.calls.rendered,rendered+1);
 assert.deepEqual(run.state.research[1].answers[task.id],{a:'land',c:'air'},'linking a word that already has a line frees the other description');
 assert.doesNotMatch(challengeScreen(run.state,1,'c'),/is-miss/,'the shake is not repeated on the next move');
 run.send('challenge-drop','sea',{itemId:'b'});
 assert.ok(run.state.research[1].solved.includes(task.id));
 assert.equal(run.state.revised,1);
 run.send('challenge-pick','a');run.send('challenge-bin','sea');
 assert.ok(!run.state.research[1].solved.includes(task.id),'changing a correct assignment removes completion');
});

test('same choice pressed repeatedly neither repeats feedback nor counts extra errors',()=>{
 const run=session(),task=challenges[1][3];run.visit(1,3);
 run.send('challenge-answer','1');
 const revised=run.state.revised,feedback=run.calls.feedback.length,saved=run.calls.saved;
 run.send('challenge-answer','1');run.send('challenge-answer','1');
 assert.equal(run.state.revised,revised);assert.equal(run.calls.feedback.length,feedback);assert.equal(run.calls.saved,saved);
 run.send('challenge-next');assert.equal(run.state.research[1].d,1);
 run.send('challenge-look');run.send('challenge-answer',task.answer);
 const successFeedback=run.calls.feedback.length;
 run.send('challenge-answer',task.answer);run.send('challenge-check');
 assert.equal(run.state.research[1].solved.filter(id=>id===task.id).length,1);
 assert.equal(run.calls.feedback.length,successFeedback);
});

test('multi choice stays editable and order undo revokes completion until repaired',()=>{
 const run=session(),multi=challenges[1][0];run.visit(1,0);
 run.send('challenge-answer',multi.answer[0]);
 assert.equal(run.state.revised,0);assert.ok(!pageReady(run.state,1,'c'));
 run.send('challenge-answer',multi.answer[1]);
 assert.ok(run.state.research[1].solved.includes(multi.id));
 run.send('challenge-answer',multi.answer[0]);
 assert.ok(!run.state.research[1].solved.includes(multi.id));
 run.send('challenge-answer',multi.answer[0]);
 assert.ok(run.state.research[1].solved.includes(multi.id));
 const order=challenges[2][0];run.visit(2,0);solve(run,order);
 run.send('challenge-undo');assert.ok(!run.state.research[2].solved.includes(order.id));
 run.send('challenge-order',order.answer.at(-1));assert.ok(run.state.research[2].solved.includes(order.id));
});

test('invalid drag targets and unfinished replies cannot advance or create credit',()=>{
 const run=session();run.visit(1,1);const before=JSON.stringify(run.state.research[1]);
 run.send('challenge-drop','land',{itemId:'unknown'});
 run.send('challenge-drop','unknown',{itemId:'a'});
 run.send('challenge-answer','unknown');run.send('challenge-next');run.send('challenge-check');
 assert.equal(JSON.stringify(run.state.research[1]),before);
 assert.equal(run.state.revised,0);
 run.send('challenge-continue');run.send('challenge-finish');
 assert.deepEqual(run.calls.routes,[]);assert.deepEqual(run.calls.rewards,[]);
});

test('completed chapters return to the map and a badge still requires original observation evidence',()=>{
 const run=session();
 challenges[1].forEach((task,index)=>{run.visit(1,index);solve(run,task);});
 run.state.route='s1c';run.send('challenge-continue');assert.deepEqual(run.calls.routes,['s1d']);
 run.state.route='s1d';run.send('challenge-finish');assert.deepEqual(run.calls.rewards,[]);
 Object.assign(run.state.drafts[1],{samples:['asia','pacific','africa'],atmosphere:true,classifications:{asia:'육지',pacific:'바다',africa:'육지'},conclusion:'global'});
 // The right data with no (or a wrong) reason does not open the challenge.
 const routesBefore=run.calls.routes.length;
 run.state.route='s1b';run.send('complete');assert.equal(run.calls.routes.length,routesBefore);
 run.state.drafts[1].areaReason='count';run.send('complete');assert.equal(run.calls.routes.length,routesBefore);
 run.state.drafts[1].areaReason='twice';
 run.state.route='s1b';run.send('complete');assert.equal(run.calls.routes.at(-1),'s1c');
 run.state.route='s1d';run.send('challenge-finish');
 assert.deepEqual(run.calls.rewards,[1]);assert.deepEqual(run.state.completed,[1]);
 assert.equal(run.state.evidence[1].research.solved.length,CHAPTER_TASKS);
 const evidence=structuredClone(run.state.evidence[1]);
 run.send('challenge-finish');
 assert.deepEqual(run.calls.rewards,[1],'revisiting a completed chapter must not replay its reward');
 assert.deepEqual(run.calls.sounds.filter(name=>name==='reward'),['reward']);
 assert.equal(run.calls.routes.at(-1),'hub','a completed chapter returns to the map, never straight into the next one');
 assert.deepEqual(run.state.evidence[1],evidence,'the first investigation record is preserved');
});

test('a previously saved complete answer can be confirmed without reentering it',()=>{
 const run=session(),task=challenges[1][2];run.visit(1,2);
 run.state.research[1].answers[task.id]=task.answer;
 assert.match(challengeScreen(run.state,1,'d'),/data-action="challenge-check"/);
 run.send('challenge-check');assert.ok(run.state.research[1].solved.includes(task.id));
 assert.doesNotMatch(challengeScreen(run.state,1,'d'),/data-action="challenge-check"/);
});

test('completed practice leads back to missing observation or comparison instead of an unavailable badge',()=>{
 const run=session();
 challenges[1].forEach((task,index)=>{run.visit(1,index);solve(run,task);});
 assert.match(challengeScreen(run.state,1,'d'),/data-action="go" data-value="s1a"[^>]*>관찰 이어 하기/);
 Object.assign(run.state.drafts[1],{samples:['asia','pacific','africa'],atmosphere:true});
 assert.match(challengeScreen(run.state,1,'d'),/data-action="go" data-value="s1b"[^>]*>비교 이어 하기/);
 assert.deepEqual(run.state.completed,[]);
});

test('a legacy unfinished tide draft with a turning interval offers an observation repair action',()=>{
 const run=session();
 challenges[4].forEach((task,index)=>{run.visit(4,index);solve(run,task);});
 Object.assign(run.state.drafts[4],{a:0,b:4,markers:['pole','rock'],direction:'up',concept:'in'});
 assert.match(challengeScreen(run.state,4,'d'),/data-action="go" data-value="s4a"[^>]*>관찰 다시 하기/);
 run.send('challenge-finish');
 assert.match(run.calls.feedback.at(-1)[0],/높아지기만 하거나 낮아지기만/);
 assert.deepEqual(run.calls.rewards,[]);
});

// 2026-11-21 반복 선택 결정: 다시 고르기는 그대로, 처음 낸 답이 맞은 문제만 firstTry에 남고 틀린 적 있으면 missed에 남는다.
test('first try correct answers are recorded apart from retried ones and survive a save round trip', () => {
 const run = session();
 const first = challenges[1].find(t => t.type === 'choice');
 const retried = challenges[1].filter(t => t.type === 'choice')[1];
 run.visit(1, challenges[1].indexOf(first));
 solve(run, first);
 run.visit(1, challenges[1].indexOf(retried));
 run.send('challenge-answer', retried.options.find(o => o.id !== retried.answer).id);
 run.send('challenge-look'); run.send('challenge-answer', retried.answer);
 const r = run.state.research[1];
 assert.ok(r.solved.includes(first.id) && r.solved.includes(retried.id), 'both still solved: retrying keeps working');
 assert.deepEqual(r.firstTry, [first.id]);
 assert.deepEqual(r.missed, [retried.id]);
 const restored = normalize(JSON.parse(JSON.stringify(run.state)));
 assert.deepEqual(restored.research[1].firstTry, [first.id]);
 assert.deepEqual(restored.research[1].missed, [retried.id]);
 const legacy = JSON.parse(JSON.stringify(run.state)); delete legacy.research[1].firstTry; delete legacy.research[1].missed;
 assert.deepEqual(normalize(legacy).research[1].firstTry, [], 'an older save without the field loads with an empty list');
});

test('choice options are shown in a shuffled order but keep their ids', () => {
 const task = challenges[1].find(t => t.type === 'multi');
 // 같은 열쇠는 같은 순서, 다른 열쇠는 순서가 달라질 수 있다(정답이 늘 같은 자리에 오지 않게).
 return import('../src/shuffle.js').then(({ shuffled }) => {
  const ids = task.options.map(o => o.id);
  assert.deepEqual(shuffled(task.options, 'k').map(o => o.id), shuffled(task.options, 'k').map(o => o.id), 'stable for the same key');
  const firstSlots = new Set(Array.from({ length: 60 }, (_, i) => shuffled(ids, 'opt:' + i)[0]));
  assert.equal(firstSlots.size, ids.length, 'every option reaches the first slot across keys');
  assert.deepEqual([...shuffled(ids, 'x')].sort(), [...ids].sort(), 'nothing lost or added');
 });
});


test('lab preparation may precede prediction while both must precede heating and comparison',()=>{
 const task=challenges[2].find(t=>t.id==='lab-order');
 const permutations=items=>items.length?items.flatMap((id,i)=>permutations(items.filter((_,j)=>i!==j)).map(rest=>[id,...rest])):[[]];
 const accepted=permutations(['a','b','c','d']).filter(answer=>correctResponse(task,answer));
 assert.deepEqual(accepted,[['a','b','c','d'],['b','a','c','d']]);
 for(const answer of accepted){
  const run=session();run.visit(2,0);answer.forEach(id=>run.send('challenge-order',id));
  assert.ok(run.state.research[2].solved.includes(task.id));
  assert.deepEqual(run.state.research[2].firstTry,[task.id]);
  assert.deepEqual(normalize(JSON.parse(JSON.stringify(run.state))).research[2].answers[task.id],answer);
 }
 for(const invalid of [['a','a','c','d'],['a','b','c'],['a','b','c','unknown']])assert.equal(correctResponse(task,invalid),false);
});

test('multi choice: tapping a new option after picking enough starts a fresh pick instead of judging a third card',()=>{
 const run=session(),multi=challenges[1][0];run.visit(1,0);
 const wrong=multi.options.map(o=>o.id).filter(id=>!multi.answer.includes(id));
 run.send('challenge-answer',wrong[0]);run.send('challenge-answer',multi.answer[0]);
 assert.ok(!run.state.research[1].solved.includes(multi.id));
 run.send('challenge-look');run.send('challenge-answer',multi.answer[1]);
 assert.deepEqual(run.state.research[1].answers[multi.id],[multi.answer[1]]);
 run.send('challenge-answer',multi.answer[0]);
 assert.ok(run.state.research[1].solved.includes(multi.id));
});
test('the protection poster writes each linked sentence into its own slot', () => {
  const s=freshState();s.settings.unlockAll=true;s.research[5].d=challenges[5].slice(PAGE_SIZE).findIndex(t=>t.id==='poster-build');
  assert.match(challengeScreen(s,5,'d'),/poster-board[\s\S]*<li><b>우리의 주장<\/b><span><\/span>/);
  s.research[5].answers['poster-build']={protect:'claim'};
  assert.match(challengeScreen(s,5,'d'),/<li class="filled"><b>우리의 주장<\/b><span>갯벌은 빈 땅이 아니라 생물들의 집이에요/);
});

test('a solved task waits for the learner to press next (no timed auto-advance)',()=>{
 const source=readFileSync(new URL('../src/challenges.js',import.meta.url),'utf8');
 assert.equal(/setTimeout|auto-advance/.test(source),false);
 const {state,send}=session();state.route='s1c';send('challenge-look');
 const task=challenges[1][0];for(const id of task.answer)send('challenge-answer',id);// 1장 첫 문제는 보기 두 개를 고르는 문제
 assert.ok(state.research[1].solved.includes(task.id));
 assert.equal(state.research[1].c,0);
 send('challenge-next');assert.equal(state.research[1].c,1);
});

// 2026-12-12 막 눌러 통과 막기: 고르기 문제를 틀리면 보기가 잠기고, 관찰 그림의 버튼을 눌러야 다시 열린다(기다리는 시간·벌점 없음).
test('a wrong pick locks the options until the learner looks at the picture again',()=>{
 for(const [chapter,tasks] of Object.entries(challenges))for(const [index,task] of tasks.entries()){
  if(!['choice','multi'].includes(task.type)||['new-cliff','outgoing-proof','heat-fix'].includes(task.id))continue;// 손으로 하는 도전(보기 없음, 2026-12-25 고도화 3)
  const run=session(),n=Number(chapter),step=index<PAGE_SIZE?'c':'d';run.visit(n,index);
  if(task.id==='tide-safety')run.send('challenge-walk-flat');// 걷기 화면 대신 고르기 화면으로
  const wrong=task.options.map(o=>o.id).filter(id=>!task.answer.includes(id)),right=[task.answer].flat();
  run.send('challenge-look');
  if(task.type==='multi')run.send('challenge-answer',right[0]);
  run.send('challenge-answer',wrong[0]);
  const revised=run.state.revised,saved=JSON.stringify(run.state.research[n]);
  let html=challengeScreen(run.state,n,step);
  assert.match(html,/class="look-again next-target" data-action="challenge-look"/,task.id+' shows the look-again button on its picture');
  assert.match(html,/play-pick is-miss is-locked"/,task.id);
  assert.equal((html.match(/data-action="challenge-answer"[^>]*disabled>/g)??[]).length,task.options.length,task.id+' every option is locked');
  for(const id of [...right,...wrong,...right])run.send('challenge-answer',id);
  assert.equal(JSON.stringify(run.state.research[n]),saved,task.id+' taps on locked options change nothing');
  assert.equal(run.state.revised,revised,task.id+' and are not counted as mistakes');
  run.send('challenge-look');html=challengeScreen(run.state,n,step);
  assert.doesNotMatch(html,/look-again|is-locked|data-action="challenge-answer"[^>]*disabled>/,task.id+' reopens after looking');
  for(const id of task.type==='multi'?[wrong[0],right[1]]:right)run.send('challenge-answer',id);// 여러 개 고르기는 틀린 보기를 빼고 맞는 보기를 더한다
  assert.ok(run.state.research[n].solved.includes(task.id),task.id+' can be solved after looking again');
 }
});

// 막 눌러 통과 막기(2026-12-12): 마구 누르는 동안의 고르기만 받지 않는다. 누른 시각을 견줄 뿐 기다리게 하는 타이머는 두지 않는다.
test('mashing guard skips answers during a burst of stray taps and never waits on a timer',()=>{
  const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8'),line=main.split('\n').find(l=>l.includes('MASH_GUARDED.includes(action)'));
  assert.match(line,/MASH_GUARDED\.includes\(action\)&&mash\.length>3&&mash\.filter\(tap=>tap\.stray\)\.length>1\)\{feedback\('천천히 하나씩 눌러요\.'\);return;\}/);
  assert.doesNotMatch(main.split('\n').filter(l=>/\bmash\b|MASH_/.test(l)).join('\n'),/setTimeout|setInterval/);
  for(const action of ['choose','complete','challenge-answer','challenge-look'])assert.match(main,new RegExp(`MASH_GUARDED=\\[[^\\]]*'${action}'`));
});

// 2026-12-25 고도화 3①: 「처음 보는 해안」은 새 사진에 틀을 맞춰 찍는다. 찍은 곳이 기존 보기 번호가 되고 채점은 그대로다.
test('the new-coast challenge is a framed photo, and the framed spot maps to the old option ids',async()=>{
 const {aimRegion,AIM_CHALLENGES}=await import('../src/coast-aim.js');
 const c=AIM_CHALLENGES['new-cliff'];
 for(const [w,h] of [[400,300],[500,300],[300,300]]){
  const at=(x,y)=>{const sc=Math.max(w/1200,h/900),W=1200*sc,H=900*sc;return {x:((x/100)*W+(w-W)/2)/w*100,y:((y/100)*H+(h-H)/2)/h*100};};
  assert.equal(aimRegion(c,at(70,45),w,h),'1',w+'x'+h+' cliff face');
  assert.equal(aimRegion(c,at(75,14),w,h),'1',w+'x'+h+' top of the cliff on the right');
  assert.equal(aimRegion(c,at(38,14),w,h),null,w+'x'+h+' sky above the low end of the cliff');
  assert.equal(aimRegion(c,at(70,75),w,h),'2',w+'x'+h+' pebble shore');
  assert.equal(aimRegion(c,at(15,25),w,h),null,w+'x'+h+' sky');
  assert.equal(aimRegion(c,at(15,80),w,h),null,w+'x'+h+' sea');
  assert.equal(aimRegion(c,{x:c.start[0],y:c.start[1]},w,h),null,w+'x'+h+' start is not on land');
 }
 const n=3,index=challenges[3].findIndex(t=>t.id==='new-cliff'),step=index<PAGE_SIZE?'c':'d',run=session();run.visit(n,index);
 const html=challengeScreen(run.state,n,step);
 assert.match(html,/class="coast-aim challenge-aim-photo" data-aim="new-cliff"/);
 assert.match(html,/data-action="challenge-shot"/);
 assert.equal((html.match(/data-action="aim-move"/g)??[]).length,4);
 assert.doesNotMatch(html,/data-action="challenge-answer"/);
 // 기존 판정 그대로: '1'이 맞고 '2'는 틀린 답(도움말은 모래를 다시 보게 한다).
 run.send('challenge-answer','2');assert.ok(!run.state.research[3].solved.includes('new-cliff'));
 run.send('challenge-answer','1');assert.ok(run.state.research[3].solved.includes('new-cliff'));
 assert.doesNotMatch(challengeScreen(run.state,n,step),/data-action="challenge-shot"/);
});

// 2026-12-25 고도화 3②③: 「반대 변화도 관측해요」는 물 높이 선 두 개, 「이번에는 가열 세기」는 가열판을 고쳐 다시 관찰한다. 보기 번호와 채점은 그대로다.
test('the tide-line and heat-fix challenges are hands-on and keep the old option scoring',async()=>{
 const {lineOk}=await import('../src/challenges.js');
 assert.ok(lineOk(81,75)&&lineOk(126,30)&&!lineOk(126,75)&&!lineOk(null,30));
 const at=(n,id)=>{const index=challenges[n].findIndex(t=>t.id===id);return [index<PAGE_SIZE?'c':'d',index];};
 const [s4,i4]=at(4,'outgoing-proof'),run=session();run.visit(4,i4);
 let html=challengeScreen(run.state,4,s4);
 assert.equal((html.match(/data-action="challenge-line"/g)??[]).length,2);
 assert.equal((html.match(/data-action="challenge-line-move"/g)??[]).length,4);
 assert.doesNotMatch(html,/data-action="challenge-answer"/);
 // 선 움직이기: 처음 자리(100)에서 A는 위로 3번(82, 물 윗면 86), B는 아래로 4번(124, 131) → 두 선이 맞으면 화살표 놓기가 나온다.
 for(let i=0;i<3;i++)run.send('challenge-line-move','a:-6');
 assert.ok(!run.state.research[4].solved.includes('outgoing-proof'),'one line is not enough');
 assert.doesNotMatch(challengeScreen(run.state,4,s4),/data-action="challenge-line-arrow"/);
 for(let i=0;i<4;i++)run.send('challenge-line-move','b:6');
 // 선만 맞춰서는 풀리지 않는다(2026-12-25 점검 2): A 선에서 B 선으로 화살표를 놓는다. 위='0'(틀림), 아래='1'(썰물).
 assert.ok(!run.state.research[4].solved.includes('outgoing-proof'),'lines alone do not answer');
 assert.equal((challengeScreen(run.state,4,s4).match(/data-action="challenge-line-arrow"/g)??[]).length,2);
 run.send('challenge-line-arrow','up');assert.equal(run.state.research[4].answers['outgoing-proof'],'0');assert.ok(!run.state.research[4].solved.includes('outgoing-proof'));
 run.send('challenge-line-arrow','down');
 assert.equal(run.state.research[4].answers['outgoing-proof'],'1');
 assert.ok(run.state.research[4].solved.includes('outgoing-proof'));
 const [s2,i2]=at(2,'heat-fix'),lab=session();lab.visit(2,i2);
 html=challengeScreen(lab.state,2,s2);
 assert.equal((html.match(/data-action="challenge-heat"/g)??[]).length,2);
 assert.match(html,/data-action="challenge-heat-run"/);
 assert.doesNotMatch(html,/data-action="challenge-answer"/);
 // 고치지 않고 다시 관찰하면 '0'(그대로 기록) → 틀림, 바닷물 가열판을 약하게 고치면 '1'.
 lab.send('challenge-heat-run');assert.equal(lab.state.research[2].answers['heat-fix'],'0');assert.ok(!lab.state.research[2].solved.includes('heat-fix'));
 lab.send('challenge-heat','sea');lab.send('challenge-heat-run');
 assert.ok(lab.state.research[2].solved.includes('heat-fix'));
 assert.doesNotMatch(challengeScreen(lab.state,2,s2),/data-action="challenge-heat"/);
});

// 2026-12-25 점검 3·4·5·8: 틀은 거의 다 땅에 들어와야 맞고, 맞힌 틀은 절벽 위에 고정되며, 고른 가열 세기는 맞힌 뒤에도 그대로이고, 같은 틀린 답을 또 내면 두 번째 단서가 나온다.
test('hands-on checks: mostly-on-land frame, fixed solved frame, kept heat, second clue on a repeated answer',async()=>{
 const {aimRegion,aimed,AIM_CHALLENGES,resetAim}=await import('../src/coast-aim.js');
 const {terrains}=await import('../src/data.js');
 const c=AIM_CHALLENGES['new-cliff'];
 for(const [w,h] of [[400,300],[500,300]]){
  assert.equal(aimRegion(c,{x:c.start[0]+20,y:c.start[1]},w,h),null,w+'x'+h+' two steps right is still half sky');
  assert.equal(aimRegion(c,{x:c.done[0],y:c.done[1]},w,h),'1',w+'x'+h+' the fixed spot is on the cliff');
 }
 const cliff=terrains.find(t=>t.id==='cliff');
 for(const [w,h] of [[400,250],[400,300],[600,200]])assert.ok(!aimed(cliff,{x:cliff.aim.start[0]-10,y:cliff.aim.start[1]},w,h),w+'x'+h+' one step left is not the cliff yet');
 const at=(n,id)=>{const index=challenges[n].findIndex(t=>t.id===id);return [index<PAGE_SIZE?'c':'d',index];};
 const [s3,i3]=at(3,'new-cliff'),run=session();run.visit(3,i3);
 run.send('challenge-answer','1');resetAim();
 const html=challengeScreen(run.state,3,s3);
 assert.match(html,/class="coast-aim challenge-aim-photo is-done"/);
 assert.match(html,/class="coast-frame is-ready" style="left:50%;top:40%"/);
 const [s2,i2]=at(2,'heat-fix'),lab=session();lab.visit(2,i2);
 // 가열 세기는 방문 동안 모듈에 남는다(앞 시험이 고친 값): 육지 약하게·바닷물 세게로 맞춘 뒤 같은 답(그대로 기록)을 두 번 낸다.
 const heatNow=()=>challengeScreen(lab.state,2,s2);
 if(/육지의 물 가열 세기, 지금 세게/.test(heatNow()))lab.send('challenge-heat','fresh');
 if(!/바닷물 가열 세기, 지금 세게/.test(heatNow()))lab.send('challenge-heat','sea');
 lab.send('challenge-heat-run');lab.send('challenge-heat-run');
 const task=challenges[2].find(t=>t.id==='heat-fix');
 assert.equal(lab.calls.feedback.at(-1)[0],task.clue,'the same wrong run again shows the second clue');
 lab.send('challenge-heat','fresh');lab.send('challenge-heat-run');
 assert.ok(lab.state.research[2].solved.includes('heat-fix'));
 const done=challengeScreen(lab.state,2,s2);
 assert.equal((done.match(/<p class="lab-model-heat">세게<\/p>/g)??[]).length,2,'both strong stays strong');
 assert.equal((done.match(/<b>가열 후<\/b>/g)??[]).length,2);
 assert.equal((done.match(/class="lab-model-salt"/g)??[]).length,1);
});

test('after a reset the next learner sees no lock, wrong mark or hint left from the last one',()=>{
 const run=session(),task=challenges[1][0];run.visit(1,0);
 run.send('challenge-look');// 앞선 시험이 남긴 잠금을 연다
 for(const id of task.options.map(o=>o.id).filter(id=>!task.answer.includes(id)))run.send('challenge-answer',id);
 assert.match(challengeScreen(run.state,1,'c'),/is-locked/,'a wrong pick locks the options until the picture is looked at again');
 forgetTries();
 const next=session();next.visit(1,0);
 assert.doesNotMatch(challengeScreen(next.state,1,'c'),/is-locked|is-miss|option-recheck|challenge-look|aria-pressed="true"/);
});
