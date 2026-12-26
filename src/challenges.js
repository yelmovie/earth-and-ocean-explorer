import { companion } from './companion.js';
import { chapters, asset, tideHeight, timeLabel } from './data.js';
import { pageChallenges, correctResponse, pageReady, researchReady, mistakeHint, PAGE_SIZE } from './challenge-data.js';
import { stageRecap } from './activity-flow.js';
import { aReady, explainOk, baseStageValid, completeStage, tideIntervalDirection, noteMiss, recordReplay } from './state.js';
import { activityRecord } from './achievement.js';
import { icon } from './icons.js';
import { shuffled } from './shuffle.js';
import { illustration } from './illustrations.js';
import { WALK_TASK, walkResponse, walkHint } from './tide-walk-rules.js';
import { mountCardPlay } from './upgrade-challenge.js';
import { aimAt, doneAt, AIM_CHALLENGES, shootRegion } from './coast-aim.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(text,action,value='',cls='',disabled=false)=>'<button class="'+cls+'" data-action="'+action+'" data-value="'+esc(value)+'"'+(cls.includes('primary')?' aria-describedby="challenge-guidance"':'')+' '+(disabled?'disabled':'')+'>'+text+'</button>';
const selected=new Map();const errors=new Set();
// 문제마다 틀린 횟수(이번 방문 동안만). 힌트 단계(mistakeHint)를 고른다. 저장하지 않는다.
const fails=new Map();
// 손으로 하는 도전에는 「다시 보기」 표시가 붙는 보기가 없어 두 번째 단서(clue)까지만 쓴다.
const triesOf=(task,key)=>{const t=fails.get(key)??1;return HANDS_ON.has(task.id)?Math.min(t,2):t;};
// 세 번째부터 가려 준 보기(고르기 문제). 답을 바꿔도 표시가 남아야 남은 보기에서 고를 수 있다.
const ruledOut=new Map();
// 막 눌러 통과 막기(2026-12-12): 고르기 문제를 틀리면 보기가 잠기고, 관찰 그림의 「살펴보고 다시 고르기」를 눌러야 다시 열린다.
// 기다리는 시간·벌점은 없다. 다시 열릴 때마다 보기 순서를 새로 섞는다(looks). 이번 방문 동안만 쓰고 저장하지 않는다.
const locked=new Set();const looks=new Map();
// 카드 놀이에서 틀린 답을 낸 바로 그 화면만 놓인 카드를 한 번 흔든다(어느 카드가 틀렸는지는 알리지 않는다). 다음 조작에서 지운다.
let shake=null;
// 다시 도전(F5, 2026-12-05): 끝낸 장의 도전·적용을 저장된 답과 따로 새 판(보기 순서도 새로)으로 푼다. 판은 저장하지 않는다.
// 끝내면 더 나은 기록만 성취 기록에 남기고(state.js recordReplay), 배지·카드·완료는 다시 주지 않는다.
let replay=null;
const replayOn=(s,n,step)=>replay?.n===n&&replay.step===step&&s.route==='s'+n+step;
const rec=(s,n,step)=>replayOn(s,n,step)?replay.r:s.research[n];
const ready=(s,n,step)=>replayOn(s,n,step)?pageReady({research:{[n]:replay.r}},n,step):pageReady(s,n,step);
// 기록이 다른 아이 것으로 바뀌면(기록 지우기, 교사 미리보기 켜고 끄기) 이번 방문 동안 들고 있던 잠김·틀린 표시·가린 보기·힌트 단계·고른 것·다시 도전 판을 함께 비운다(12-26).
export function forgetTries(){for(const kept of [selected,errors,fails,ruledOut,locked,looks,tideLines,heats,layout])kept.clear();shake=null;replay=null;Object.assign(walk,{flat:false,again:false,plan:'',fails:0});}
const keyOf=(s,n,step,task)=>n+'-'+task.id+(replayOn(s,n,step)?'#'+replay.round:'');
export const taskIndex=(s,n,step)=>rec(s,n,step)[step]??0;
// 틀린 기록: 다시 도전 판은 그 판에만 센다.
function miss(s,n,step,help){if(replayOn(s,n,step)){replay.wrong++;replay.help=Math.max(replay.help,Math.max(1,Math.min(3,help|0)));}else{s.revised++;noteMiss(s,n+step,help);}}
const ids=s=>{const m=/^s([1-5])([cd])$/.exec(s.route);if(!m)return null;const n=+m[1],step=m[2],r=rec(s,n,step),tasks=pageChallenges(n,step),task=tasks[r[step]??0];return {n,step,r,tasks,task,key:keyOf(s,n,step,task)};};
const needsTideReview=(s,n)=>n===4&&!s.completed.includes(n)&&s.drafts[n].a!==null&&s.drafts[n].b!==null&&!tideIntervalDirection(s.drafts[n].a,s.drafts[n].b);
const scenes={
 'earth-layers':'산과 들이 있는 육지, 넓게 이어진 바다, 그 위를 감싸는 엷은 공기층이 함께 보이는 풍경',
 atmosphere:'우주에서 본 지구. 파란 바다와 육지 둘레를 얇게 빛나는 공기층이 감싸고 있어요',
 island:'탐사선에서 본 작은 섬. 흙과 바위, 풀이 있는 땅을 바다가 둘러싸고 있어요',
 'salt-field':'바닷물을 얕게 가두어 증발시키는 염전. 물이 줄어든 자리에 하얀 소금이 쌓여 있어요',
 'coast-material':'해안 바닥을 가까이 본 모습. 고운 모래, 둥근 자갈, 층이 진 단단한 바위가 나란히 있어요',
 'coast-safety':'울타리가 있는 안전한 해안 탐사길과 파도가 치는 미끄러운 바위',
 'cliff-new':'처음 보는 해안. 바다에서 곧게 솟은 높고 가파른 바위 면에 새들이 앉아 있어요',
 'tide-safety':'물이 들어오기 시작한 갯벌. 물길을 따라 바닷물이 차오르고 나무 탐사길이 해안으로 이어져요',
 'mudflat-protect':'갯벌 관찰 데크. 돋보기와 관찰 노트가 있고, 아래에는 게 구멍과 갈대가 그대로 있어요',
 'mudflat-life':'생물이 가득한 갯벌. 구멍 앞의 게들, 눈이 솟은 짱뚱어, 작은 고둥 자국과 왜가리가 보여요',
};
// 4장 적용 문제 tide-safety는 3D 탐사길 걷기로 먼저 연다. 기존 고르기 화면은 대체 화면으로 남는다.
// 예상과 화면 선택은 저장하지 않는다(저장 필드를 늘리지 않는다).
const walk={flat:false,again:false,plan:'',fails:0};
const walkPlans=[['1','08:00쯤','물이 조금 들어왔을 때'],['2','10:00쯤','물이 많이 들어왔을 때'],['3','12:00쯤','물이 가장 높을 때']];
export const walkPlanLabel=id=>walkPlans.find(plan=>plan[0]===id)?.[1]??'';
let webgl;
function canWebGL(){
 if(webgl===undefined){try{const gl=document.createElement('canvas').getContext('webgl2')??document.createElement('canvas').getContext('webgl');webgl=!!gl;gl?.getExtension?.('WEBGL_lose_context')?.loseContext();}catch{webgl=false;}}
 return webgl;
}
// WebGL이 없거나, 기기의 움직임 줄이기나 설정의 2D 대체가 켜져 있으면 기존 화면으로 연다.
export const walkAvailable=s=>typeof document!=='undefined'&&!s.settings.flatGlobe&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches&&canWebGL();
const walking=(s,task,solved)=>task.id===WALK_TASK&&!walk.flat&&(!solved||walk.again)&&walkAvailable(s);
function walkStart(s){
 const d=s.evidence[4]?.data??s.drafts[4],recorded=Number.isInteger(d?.a)&&Number.isInteger(d?.b);
 const record=recorded?'내 관측 기록 · A '+timeLabel(d.a)+' → B '+timeLabel(d.b)+' · 물이 '+(tideHeight(d.b)>tideHeight(d.a)?'높아졌어요':'낮아졌어요'):'관찰에서 두 순간을 저장하면 내 관측 기록이 여기에 보여요.';
 // 예상 카드: 그 시각의 물 높이를 관측 사진으로 보여 준다(판정은 걷기로 하므로 답을 알려 주지 않는다).
 return '<div class="walk-start challenge-play"><p class="walk-record">'+icon('book')+'<span>'+esc(record)+'</span></p><div class="challenge-options walk-plans'+(walk.plan?'':' next-target')+'" role="group" aria-label="돌아올 시각 예상">'+walkPlans.map(([id,time,note],i)=>'<button class="challenge-option walk-plan '+(walk.plan===id?'selected':'')+'" data-action="challenge-walk-plan" data-value="'+id+'" aria-pressed="'+(walk.plan===id)+'"><span class="photo-shot">'+tideSvg(tideHeight(i+1),'0 0 260 170','')+'</span><span><b>'+time+'</b> <small>'+note+'</small></span></button>').join('')+'</div>'+button('걷지 않고 풀기','challenge-walk-flat','','text-button walk-switch')+'</div>';
}
// 물 높이 h로 그린 관측 사진. label이 없으면(버튼 안의 사진) 읽지 않게 숨긴다.
const tideSvg=(h,box,label)=>'<svg viewBox="'+box+'" '+(label?'role="img" aria-label="'+label+'"':'aria-hidden="true"')+'><image class="tide-foreshore" href="'+asset('tide-foreshore')+'" width="260" height="170" preserveAspectRatio="xMidYMid slice"/><image href="'+illustration('tide-rock')+'" x="22" y="88" width="148" height="68"/><image href="'+illustration('tide-pole')+'" x="180" y="30" width="16" height="132" preserveAspectRatio="none"/><path d="M181 50h14m-14 20h14m-14 20h14m-14 20h14m-14 20h14" stroke="#2a3f3a" stroke-width="4.5" opacity=".55"/><path d="M181 50h14m-14 20h14m-14 20h14m-14 20h14m-14 20h14" stroke="#fff7df" stroke-width="2.5"/><path d="M0 '+(156-h)+'Q70 '+(146-h)+' 135 '+(156-h)+'T260 '+(156-h)+'V170H0Z" fill="#3299ad" opacity=".83"/><path d="M0 '+(156-h)+'Q70 '+(146-h)+' 135 '+(156-h)+'T260 '+(156-h)+'" fill="none" stroke="#e2ffff" stroke-width="3"/><path d="M14 155h27m85-10h33m54 12h25" stroke="#a1dadc" stroke-width="2"/></svg>';
// 4장 「관측 기록을 시간순으로」는 기록 사진 자체가 카드다. 따로 놓인 그림은 두지 않는다.
const tideRecord={dawn:[30,'06:00'],morning:[75,'12:00'],noon:[30,'18:00']};
// 2026-12-07 학생 플레이 다듬기: 바구니·이을 말에 이미 있는 관찰 그림을 붙여 카드를 그림 위에 직접 놓게 한다.
// 그림 칸은 넓은 화면에서만 보인다(upgrade-challenge.css). artInTargets는 옆 관찰 그림이 칸 안으로 옮겨 가 넓은 화면에서 접히는 문제.
// targetCrop: 한 장면 그림에서 그 칸에 해당하는 곳을 확대해 보여 줄 자리(가로 세로 %).
const targetCrop={'earth-words':{land:'14% 50%',sea:'92% 66%',air:'50% 22%'},'coast-material':{sand:'0% 100%',rock:'92% 8%'}};
const artInTargets=new Set(['water-scenes','life-match']);
// 5장 도전 「생김새가 하는 일」: 이을 말 칸에는 생물 전체가 아니라 그 생김새만 가까이 본 그림을 둔다(2026-12-10).
const partArt={crab:'part-claw',skipper:'part-eyes',reed:'part-roots'};
const partImage=id=>'<img class="specimen-image" src="'+illustration(partArt[id])+'" alt="" decoding="async">';
function targetPhoto(task,id){
 const inner=task.id==='water-scenes'?tideSvg(id==='high'?75:30,'0 26 260 140','').replace('<svg ','<svg preserveAspectRatio="xMidYMid slice" ')
  :task.id==='life-match'?partImage(id)
  :targetCrop[task.id]?.[id]?'<img src="'+illustration('challenge-'+task.art)+'" alt="" class="target-crop" style="object-position:'+targetCrop[task.id][id]+';transform-origin:'+targetCrop[task.id][id]+'" decoding="async" draggable="false">':'';
 return inner?'<span class="target-photo" aria-hidden="true">'+inner+'</span>':'';
}
// 3장 적용 「처음 보는 해안」(2026-12-25 고도화 3①): 고르기 대신 새 사진에 틀을 맞춰 찍는다. 찍은 곳이 기존 보기 번호가 된다(coast-aim.js AIM_CHALLENGES).
// 맞힌 뒤에는 틀을 절벽 위 금빛으로 고정한다(끌리지 않고, 푼 저장을 다시 열어도 절벽 위, 2026-12-25 점검 4).
const aimPhoto=(task,solved)=>{const c={...AIM_CHALLENGES[task.id],id:task.id},p=solved?doneAt(c):aimAt(c);return '<figure class="challenge-scene challenge-aim"><div class="coast-aim challenge-aim-photo'+(solved?' is-done':'')+'" data-aim="'+task.id+'" style="background-image:url('+illustration('challenge-'+task.art)+')" role="group" aria-label="'+scenes[task.art]+(solved?' · 절벽에 맞춘 틀':' · 틀을 끌거나 사진을 눌러 옮겨요')+'"><span class="coast-frame'+(solved?' is-ready':'')+'" style="left:'+p.x+'%;top:'+p.y+'%" aria-hidden="true"></span></div></figure>';};
// 고르기 대신 손으로 하는 도전(2026-12-25 고도화 3): 보기를 잠그지 않는다(다시 볼 그림이 곧 조작하는 곳이다).
const HANDS_ON=new Set([...Object.keys(AIM_CHALLENGES),'outgoing-proof','heat-fix']);
const aimBoard=()=>'<div class="challenge-play play-aim"><p class="aim-ask">어떤 지형인지 알 수 있는 곳에 틀을 옮겨요.</p><div class="aim-pad" role="group" aria-label="틀 옮기기">'+[['up','위로'],['left','왼쪽으로'],['right','오른쪽으로'],['down','아래로']].map(([dir,name])=>'<button type="button" class="aim-move aim-'+dir+'" data-action="aim-move" data-value="'+dir+'" aria-label="틀을 '+name+'">'+icon('arrow')+'</button>').join('')+'</div>'+button(icon('camera')+'찰칵','challenge-shot','','primary aim-shot')+'</div>';
// 4장 적용 「반대 변화도 관측해요」(2026-12-25 고도화 3②): 두 그림에 물 높이 선을 하나씩 긋는다. 두 선이 물 높이에 맞으면 B 선이 낮으므로 '1'(썰물)로 답한다.
// 선 자리는 그림 좌표(viewBox y)로 이번 방문에만 둔다. 물 윗면은 156-h에서 물결이 기둥 쪽으로 내려와 기둥에서는 161-h쯤이다(2026-12-25 점검 6). 2026-12-25 고도화 3③ heat-fix의 가열 세기도 같다.
const tideLines=new Map(),heats=new Map(),TIDE_PAIR=[['a',75,'A · 12:00'],['b',30,'B · 18:00']];
const heatsOf=key=>({fresh:1,sea:2,...heats.get(key)});
export const WATER_AT=h=>161-h,lineOk=(y,h)=>y!=null&&Math.abs(y-WATER_AT(h))<=12;
function linePair(key,solved){
 const l=solved?{a:WATER_AT(75),b:WATER_AT(30)}:tideLines.get(key)??{};
 return '<div class="challenge-tide-pair tide-line-pair">'+TIDE_PAIR.map(([id,h,label])=>'<figure><figcaption>'+label+'</figcaption><button type="button" class="tide-line-pick" data-action="challenge-line" data-value="'+id+'"'+(solved?' disabled':'')+' aria-label="'+label+' 그림에서 물이 닿은 높이에 선 긋기">'+tideSvg(h,'14 0 190 170','').replace('</svg>',(l[id]!=null?'<line class="tide-mark" x1="14" x2="204" y1="'+l[id]+'" y2="'+l[id]+'"/>':'')+'</svg>')+'</button></figure>').join('')+'</div>';
}
function visual(task,n,response,key=''){
 if(task.id==='time-order')return '';
 if(AIM_CHALLENGES[task.id])return aimPhoto(task,response===task.answer);
 if(scenes[task.art])return '<figure class="challenge-scene"><img src="'+illustration('challenge-'+task.art)+'" alt="'+scenes[task.art]+'" width="1200" height="900" decoding="async"></figure>';
 // 친구가 고른 육지 세 곳(아시아·아프리카·오스트레일리아 안쪽)을 넓이가 같은 세계 지도에 핀으로 보여 준다. 자리는 1장 관찰 지점의 경도·위도(원통 정적도법: x=경도, y=sin 위도).
 if(task.art==='friend-pins')return '<figure class="friend-map"><div class="friend-map-inner"><img src="'+illustration('area-world-map')+'" alt="넓이가 같게 그린 세계 지도. 친구가 고른 육지 세 곳에 핀이 꽂혀 있고, 나머지는 대부분 바다예요." width="900" height="450" decoding="async">'+[[79.2,14.6],[55.6,41.3],[87.5,71.1]].map(([x,y])=>'<img class="friend-pin" src="'+asset('map-ui/badge-pin')+'" alt="" style="left:'+x+'%;top:'+y+'%" decoding="async">').join('')+'</div></figure><p class="visual-caption">친구가 고른 세 곳이에요. 지도의 나머지 부분도 살펴봐요.</p>';
 if(task.id==='outgoing-proof')return linePair(key,response===task.answer);
 if(['incoming','outgoing','tide'].includes(task.art)){
  const outgoing=task.art==='outgoing',same=task.id==='same-level';
  const heights=same?[30,30]:outgoing?[75,30]:[30,75];
  const labels=same?['A · 앞선 기록','B · 나중 기록']:outgoing?['A · 12:00','B · 18:00']:task.art==='incoming'?['A · 06:00','B · 12:00']:['A · 앞선 기록','B · 나중 기록'];
  // 두 장 비교는 기둥(x 180~196)과 바위(x 22~170)를 남기고 양옆 바다만 잘라 그림을 세로로 키운다(I3, 2026-12-05).
  return '<div class="challenge-tide-pair">'+heights.map((h,i)=>'<figure><figcaption>'+labels[i]+'</figcaption>'+tideSvg(h,'14 0 190 170',h===75?'물이 높아 같은 기둥과 바위가 더 잠긴 모습':'물이 낮아 같은 기둥과 바위가 더 드러난 모습')+'</figure>').join('')+'</div><p class="visual-caption">같은 기둥의 눈금과 바위의 드러난 부분을 살펴봐요.</p>';
 }
 if(task.art==='life')return '<div class="challenge-creatures">'+task.bins.map(bin=>'<figure><div>'+partImage(bin.id)+'</div><figcaption>'+esc(bin.label)+'</figcaption></figure>').join('')+'</div><p class="visual-caption">가까이에서 본 생김새예요. 갯벌에서 어떤 도움이 될지 생각해 봐요.</p>';
 // 5장 적용 「보호 안내판 만들기」: 이은 문장이 안내판의 그 자리에 바로 적힌다. 맞았는지는 여기서 알려 주지 않는다(2026-12-10).
 if(task.art==='poster')return '<figure class="poster-board"><img src="'+illustration('challenge-poster')+'" alt="작은 구멍이 많은 갯벌에서 게가 구멍을 드나들고, 옆으로 나무 탐방로가 나 있는 모습" width="1200" height="800" decoding="async"><figcaption>갯벌 보호 안내판</figcaption><ol>'+task.bins.map(bin=>{const item=task.items.find(item=>response?.[item.id]===bin.id);return '<li'+(item?' class="filled"':'')+'><b>'+esc(bin.label)+'</b><span>'+(item?esc(item.label):'')+'</span></li>';}).join('')+'</ol></figure>';
 if(task.art==='lab'){
  // heat-fix(2026-12-25 고도화 3③): 옆 판의 세기 단추로 세기를 바꿀 수 있고 그림이 따라 바뀐다(이번 방문만, 저장 안 함). 맞힌 뒤에는 두 세기가 같게 보인다.
  // 맞힌 뒤(2026-12-25 점검 5): 아이가 맞춘 세기 그대로(푼 저장은 둘 다 약하게) 두고, 물이 날아간 그릇 바닥을 보여 준다.
  const unequal=task.id==='unequal-water',heat=task.id==='heat-fix',dry=heat&&response===task.answer,hs=heat?(dry?(h=>h.fresh===h.sea?h:{fresh:1,sea:1})(heatsOf(key)):heatsOf(key)):null;
  return '<div class="challenge-lab"><div class="lab-model-pair">'+[['fresh','육지의 물',unequal?20:40,hs?hs.fresh:1],['sea','바닷물',unequal?60:40,hs?hs.sea:heat?2:1]].map(([id,label,amount,power])=>'<figure><figcaption>'+label+'</figcaption><div class="lab-model-glass"><div class="lab-model-beaker"><div class="lab-model-water" style="--water-level:'+(dry?0:amount)+'%"></div>'+(dry&&id==='sea'?'<img class="lab-model-salt" src="'+illustration('lab-salt')+'" alt="" decoding="async" draggable="false">':'')+'<img class="beaker-glass" src="'+illustration('lab-beaker')+'" alt="" decoding="async" draggable="false"><span class="lab-model-ticks" aria-hidden="true"></span><b>'+(dry?'가열 후':amount+' mL')+'</b></div>'+'<div class="lab-model-plate" data-heat="'+power+'" aria-hidden="true"><div><span class="lab-hot"></span><div class="lab-body"><span class="lab-control"><span class="lab-mark">약</span><span class="lab-model-dial"><span class="lab-knob"></span></span><span class="lab-mark">세</span></span></div></div></div></div>'+'<p class="lab-model-heat">'+(power===1?'약하게':'세게')+'</p></figure>').join('')+'</div><p class="visual-caption">가열은 어른의 안내에 따라 안전하게 해요.</p></div>';
 }
 if(task.art==='residue'){
  const unknown=task.id==='unknown-water';
  return '<div class="residue-record"><span class="visual-record-label">가열한 뒤 그릇 바닥</span><div class="challenge-residue">'+(unknown?[['표본 A',true],['표본 B',false]]:[['육지의 물',false],['바닷물',true]]).map(([label,residue])=>'<div><span>'+label+'</span><img class="residue-observation" src="'+illustration(residue?'residue-salt':'residue-clear')+'" alt="'+(residue?'가열한 그릇 바닥에 흰 알갱이가 뚜렷하게 남은 관찰 그림':'이번 표본의 그릇 바닥에 남은 물질이 적게 보이는 관찰 그림')+'" width="640" height="640" decoding="async"></div>').join('')+'</div></div>';
 }

 return '<div class="challenge-art" style="background-image:url('+asset(chapters[n-1].asset)+')" role="img" aria-label="'+esc(chapters[n-1].short)+' 탐사 장면"></div>';
}
function activeItem(task,response,key){
 const picked=selected.get(key);
 return task.items?.find(item=>item.id===picked)?.id??task.items?.find(item=>!response?.[item.id])?.id;
}
function responseComplete(task,response){
 if(task.type==='choice')return task.options.some(option=>option.id===response);
 if(task.type==='multi')return Array.isArray(response)&&response.length>=task.answer.length;
 if(task.type==='order')return Array.isArray(response)&&response.length===task.items.length;
 return task.items.every(item=>task.bins.some(bin=>bin.id===response?.[item.id]));
}
function progressText(task,response){
 if(task.type==='choice')return '';
 if(task.type==='multi'){const count=response?.length??0;return count?count+' / '+task.answer.length+'개 선택':'';}
 const card=task.id==='time-order'?'사진을':'카드를';
 if(task.type==='order')return response?.length?'놓은 '+card+' 누르면 다시 빠져요.':''; // 처음 안내는 위 지시문이 한다(2026-12-11)
 if(task.type==='match')return '설명을 누르고 이을 말을 눌러요.';
 return '카드를 누르고 담을 곳을 눌러요.';
}
// 순서 문제의 번호 칸(빈칸 포함). 이번 방문 동안만 쓰고, 저장은 빈칸을 뺀 순서(기존 형식)로 한다.
const layout=new Map();
export function slotsOf(task,response,key){
 const placed=(Array.isArray(response)?response:[]).filter(id=>task.items.some(item=>item.id===id)),kept=layout.get(key);
 if(kept?.length===task.items.length&&JSON.stringify(kept.filter(Boolean))===JSON.stringify(placed))return kept;
 return task.items.map((_,i)=>placed[i]??null);
}
// 선 잇기의 오른쪽 말은 화면 순서만 섞는다. 설명과 같은 줄에 정답이 나란히 놓이면(선이 모두 곧으면) 한 칸 돌린다.
export function linkBins(task,key){
 const bins=shuffled(task.bins,'bin:'+key);
 return bins.length>1&&task.items.every((item,i)=>bins[i]?.id===item.answer)?[...bins.slice(1),bins[0]]:bins;
}
// cue: 아직 못 푼 문제에서 지금 누를 묶음 하나에 테두리(next-target)를 그린다(2026-12-01).
function interaction(task,response,key,wrong=new Set(),cue=false,solved=false,lock=false){
 const t=cue?' next-target':'',done=solved?' is-done':'',missed=!solved&&shake===key?' is-miss':'';
 if(AIM_CHALLENGES[task.id])return solved?'':aimBoard();
 // 손으로 하는 도전의 단추는 그림이 아니라 판에 둔다(좁은 화면에서 그림 칸이 띠처럼 좁아져 그림 아래 단추가 가려진다).
 // 두 선이 물 높이에 맞으면 A 선에서 B 선으로 가는 화살표를 아이가 놓는다(2026-12-25 점검 2). 위='0'(밀물)·아래='1'(썰물), 채점은 그대로.
 if(task.id==='outgoing-proof'){if(solved)return '';const l=tideLines.get(key)??{},ready=TIDE_PAIR.every(([i,h])=>lineOk(l[i],h));return '<div class="challenge-play play-line"><p class="aim-ask">그림에서 물이 기둥에 닿은 높이를 누르고, 화살표로 선을 맞춰요.</p><div class="line-rows">'+TIDE_PAIR.map(([id,,label])=>'<div class="line-row"><b>'+label+'</b><button type="button" class="line-up" data-action="challenge-line-move" data-value="'+id+':-6" aria-label="'+label+' 선 위로">'+icon('arrow')+'</button><button type="button" class="line-down" data-action="challenge-line-move" data-value="'+id+':6" aria-label="'+label+' 선 아래로">'+icon('arrow')+'</button></div>').join('')+'</div>'+(ready?'<div class="line-arrow'+t+'" role="group" aria-label="A 선에서 B 선으로 가는 화살표"><p class="aim-ask">A 선에서 B 선으로 화살표를 놓아요.</p><div class="line-arrow-picks">'+[['up','위로','0'],['down','아래로','1']].map(([v,name,id])=>'<button type="button" class="line-arrow-pick arrow-'+v+(response===id?' selected':'')+'" data-action="challenge-line-arrow" data-value="'+v+'" aria-pressed="'+(response===id)+'">'+icon('arrow')+'<span>'+name+'</span></button>').join('')+'</div></div>':'')+'</div>';}
 if(task.id==='heat-fix'){if(solved)return '';const h=heatsOf(key);return '<div class="challenge-play play-heat"><p class="aim-ask">단추를 누르면 가열 세기가 바뀌어요.</p><div class="heat-rows">'+[['fresh','육지의 물'],['sea','바닷물']].map(([id,label])=>'<button type="button" class="lab-heat-pick" data-action="challenge-heat" data-value="'+id+'" aria-label="'+label+' 가열 세기, 지금 '+(h[id]===1?'약하게':'세게')+'. 누르면 바뀌어요"><span>'+label+'</span><b>'+(h[id]===1?'약하게':'세게')+' ⇄</b></button>').join('')+'</div>'+button(icon('flask')+'이대로 다시 관찰하기','challenge-heat-run','','primary heat-run')+'</div>';}
 // 답 카드: 하나 고르기는 동그란 칸, 여러 개 고르기는 네모 칸. 고른 칸은 점으로 채우고, 체크 표시는 맞힌 뒤에만 보인다(고른 것과 맞은 것을 섞지 않는다).
 if(task.type==='choice'||task.type==='multi')return '<div class="challenge-options challenge-play play-pick'+done+(!solved&&errors.has(key)?' is-miss':'')+(lock?' is-locked':'')+t+'" data-kind="'+task.type+'" role="group" aria-label="보기">'+shuffled(task.options,'opt:'+key+'~'+(looks.get(key)??0)).map(o=>{
  const chosen=task.type==='multi'?(response??[]).includes(o.id):response===o.id;
  return '<button class="challenge-option '+(chosen?'selected':'')+(wrong.has(o.id)?' recheck':'')+'" data-action="challenge-answer" data-value="'+esc(o.id)+'" aria-pressed="'+chosen+'"'+(lock?' disabled':'')+'><i class="pick-mark" aria-hidden="true">'+(chosen&&solved?icon('check'):'')+'</i><span>'+esc(o.label)+'</span>'+(wrong.has(o.id)?'<small class="option-recheck">다시 보기</small>':'')+'</button>';
 }).join('')+'</div>';
 if(task.type==='order'){
  const photos=task.id==='time-order',slots=slotsOf(task,response,key),next=slots.indexOf(null);
  const face=item=>photos?'<span class="photo-shot">'+tideSvg(tideRecord[item.id][0],'0 0 260 170','')+'</span><span class="photo-time">'+tideRecord[item.id][1]+'</span>':'<span>'+esc(item.label)+'</span>';
  return '<div class="challenge-play play-order'+(photos?' play-photos':'')+done+missed+'" data-play="order" style="--count:'+task.items.length+'"><ol class="order-slots" aria-label="내가 만든 순서">'+slots.map((id,i)=>{
   const item=task.items.find(x=>x.id===id);
   return '<li class="order-slot'+(item?' filled':i===next?' next':'')+'" data-order-slot="'+i+'"><b class="order-num" aria-hidden="true">'+(i+1)+'</b>'+(item?'<button class="order-card placed'+(wrong.has(item.id)?' recheck':'')+'" data-action="challenge-unplace" data-value="'+esc(item.id)+'" aria-label="'+(i+1)+'번 칸 · '+esc(item.label)+(wrong.has(item.id)?' · 다시 보기':'')+' · 누르면 빠져요">'+face(item)+(wrong.has(item.id)?'<small class="play-recheck">다시 보기</small>':'')+'</button>':'<span class="order-empty" aria-label="'+(i+1)+'번 칸 · 비어 있어요"></span>')+'</li>';
  }).join('')+'</ol><div class="order-pile'+t+'" role="group" aria-label="아직 놓지 않은 '+(photos?'사진':'카드')+'">'+shuffled(task.items,'ord:'+key).map(item=>slots.includes(item.id)?'<i class="order-gap" aria-hidden="true"></i>':'<button class="order-card" data-action="challenge-order" data-value="'+esc(item.id)+'"'+(photos?' aria-label="'+esc(item.label)+'"':'')+'>'+face(item)+'</button>').join('')+'</div></div>';
 }
 const current=activeItem(task,response,key),recheck=item=>wrong.has(item.id)?'<small class="play-recheck">다시 보기</small>':'';
 if(task.type==='match')return '<div class="challenge-play play-link'+done+missed+'" data-play="link"><svg class="link-lines" aria-hidden="true"></svg><div class="link-from" role="group" aria-label="설명">'+task.items.map((item,i)=>{
  const to=task.bins.find(bin=>bin.id===response?.[item.id]);
  return '<button class="link-card'+(current===item.id?' selected':'')+(to?' linked':'')+(wrong.has(item.id)?' recheck':'')+'" data-tone="'+(i%4+1)+'" data-challenge-item="'+esc(item.id)+'" data-action="challenge-pick" data-value="'+esc(item.id)+'"'+(to?' data-link="'+esc(to.id)+'"':'')+' aria-pressed="'+(current===item.id)+'"><span>'+esc(item.label)+'</span>'+recheck(item)+'<span class="sr-only">'+(to?' · 이은 말: '+esc(to.label):' · 아직 잇지 않았어요')+'</span><i class="link-dot" aria-hidden="true"></i></button>';
 }).join('')+'</div><div class="link-to'+t+'" role="group" aria-label="이을 말">'+linkBins(task,key).map(bin=>button('<i class="link-dot" aria-hidden="true"></i>'+targetPhoto(task,bin.id)+'<strong>'+esc(bin.label)+'</strong>','challenge-bin',bin.id,'link-word',!current)).join('')+'</div></div>';
 // 분류: 바구니 두 칸이 위에, 아직 안 담은 카드가 아래에 있다. 카드를 고른 동안에는 바구니에 다음 행동 테두리를 그린다(2026-12-11). 담은 카드는 그 바구니 안으로 옮겨 그린다(자리는 CSS 변수로 넘긴다).
 const bins=task.bins,inBin=bin=>task.items.filter(item=>response?.[item.id]===bin.id),rows=Math.max(2,...bins.map(bin=>inBin(bin).length));
 return '<div class="challenge-play play-sort'+done+missed+'" data-play="sort" style="--bins:'+bins.length+';--bin-rows:'+rows+'">'+bins.map((bin,b)=>'<button class="sort-bin'+(current?t:'')+'" data-tone="'+(b+1)+'" style="--c:'+(b+1)+'" data-action="challenge-bin" data-value="'+esc(bin.id)+'"'+(current?'':' disabled')+'>'+targetPhoto(task,bin.id)+'<strong>'+esc(bin.label)+'</strong><span class="sr-only"> 바구니 · 담은 카드 '+inBin(bin).length+'장</span></button>').join('')+task.items.map((item,i)=>{
  const b=bins.findIndex(bin=>bin.id===response?.[item.id]),bin=bins[b];
  return '<button class="sort-card'+(current===item.id?' selected':'')+(bin?' placed':'')+(wrong.has(item.id)?' recheck':'')+'"'+(bin?' data-tone="'+(b+1)+'" data-in="'+esc(bin.id)+'"':'')+' style="--c:'+(bin?b+1:i%bins.length+1)+';--r:'+(bin?inBin(bin).indexOf(item)+2:rows+3+Math.floor(i/bins.length))+';--pc:'+(i%2+1)+';--pr:'+(Math.floor(i/2)+1)+'" data-challenge-item="'+esc(item.id)+'" data-action="challenge-pick" data-value="'+esc(item.id)+'" aria-pressed="'+(current===item.id)+'"><span>'+esc(item.label)+'</span>'+(bin?'<small class="sort-tag">'+esc(bin.label)+'</small>':'')+recheck(item)+'</button>';
 }).join('')+'</div>';
}
function challengeAdvance(s,n,step,tasks,task,solved,done){
 const readyClass='primary is-ready next-target',r=rec(s,n,step);
 if(walking(s,task,solved))return button('탐사길로 출발 →','challenge-walk-start','',walk.plan?readyClass:'primary',!walk.plan);
 if(done&&replayOn(s,n,step))return button('다시 도전 마치기 →','challenge-replay-end','',readyClass);
 if(done){
  if(step==='c')return button('다음 · 적용하기 →','challenge-continue','',readyClass);
  if(needsTideReview(s,n))return button('관찰 다시 하기 →','go','s4a',readyClass);
  if(!baseStageValid(s,n))return button(aReady(s,n)?'비교 이어 하기 →':'관찰 이어 하기 →','go','s'+n+(aReady(s,n)?'b':'a'),readyClass);
  return button(s.completed.includes(n)?'탐사 지도로 →':'탐사 배지 받기 →','challenge-finish','',readyClass);
 }
 if(!solved){
  // A saved answer from the previous version can still be confirmed once.
  if(correctResponse(task,r.answers[task.id]))return button('내 생각 확인','challenge-check','',readyClass);
  return '';
 }
 if(r[step]<tasks.length-1)return button('다음 문제 →','challenge-next','',readyClass);
 return button('남은 문제 풀기 →','challenge-task',tasks.findIndex(t=>!s.research[n].solved.includes(t.id)),readyClass);
}
function successGuide(s,n,step){
 if(!ready(s,n,step))return rec(s,n,step)[step]<PAGE_SIZE-1?'잘했어요! 핵심 개념을 읽고 다음 문제로 가요.':'해결했어요! 남은 문제 풀기를 눌러요.';
 if(replayOn(s,n,step))return '다시 도전 끝! 다시 도전 마치기를 눌러 기록을 남겨요.';
 if(step==='c')return '도전 완료! 핵심 개념을 읽고 새 상황에 적용해요.';
 if(needsTideReview(s,n))return '적용 완료! 관찰에서 두 순간을 다시 골라요.';
 if(!baseStageValid(s,n))return '적용 완료! 앞의 '+(aReady(s,n)?'비교를':'관찰을')+' 이어 가요.';
 if(s.completed.includes(n))return (n<5?'이번 장 완료!':'다섯 장 완료!')+' 「탐사 지도로」를 눌러요.';
 return '적용 완료! 탐사 배지 받기를 눌러요.';
}
export function challengeScreen(s,n,step){
 const chapter=chapters[n-1],r=rec(s,n,step),tasks=pageChallenges(n,step),index=r[step]??0,task=tasks[index],key=keyOf(s,n,step,task),again=replayOn(s,n,step);
 const response=r.answers[task.id],solved=r.solved.includes(task.id)&&correctResponse(task,response);
 const done=ready(s,n,step),practice=!baseStageValid(s,n),walkOn=walking(s,task,solved);
 const hint=!solved&&errors.has(key)?mistakeHint(task,response,triesOf(task,key)):null,picture=visual(task,n,response,key),lock=!solved&&!walkOn&&locked.has(key);
 const status=walkOn?(walk.plan?'「탐사길로 출발」을 누르면 부리와 갯벌 탐사길을 걸어요.':'우리가 돌아올 시각을 예상해서 사진을 눌러요. 그다음 탐사길을 직접 걸어요.'):solved?icon('check')+' '+successGuide(s,n,step):hint?esc(hint.text):progressText(task,response);
 const prompt=walkOn?'06:00에 갯벌로 나가요. 우리는 언제쯤 데크로 돌아와야 할까요?':task.prompt;
 const tabs=['a','b','c','d'].map((p,i)=>{
   const locked=!s.settings.unlockAll&&p==='d'&&!pageReady(s,n,'c');
   return button((locked?icon('lock','tab-lock'):'')+(i+1)+'. '+['관찰','비교','도전','적용'][i],'go','s'+n+p,p===step?'active':'',locked);
 }).join('');
 const problems=tasks.map((t,i)=>button(
   (r.solved.includes(t.id)?icon('check'):'')+`<b>${i+1}<span class="sr-only">번 문제</span></b>`,
   'challenge-task',i,i===index?'active':''
 )).join('');
 const board=walkOn?walkStart(s):interaction(task,response,key,new Set([...(hint?.wrong??[]),...(solved?[]:ruledOut.get(key)??[])]),!solved&&!lock,solved,lock);
 const walkSwitch=!walkOn&&task.id===WALK_TASK&&walkAvailable(s)
   ?button(solved?'탐사길 다시 걷기':'탐사길 걸으며 풀기','challenge-walk-3d','','text-button walk-switch'):'';
 // 끝낸 장에서만, 이 단계 문제를 다 푼 화면에 보인다. 지난 기록을 함께 보여 줘 무엇이 달라질지 알게 한다.
 const replayOffer=!again&&!walkOn&&s.completed.includes(n)&&done
   ?'<p class="replay-offer">'+button(icon('reset')+'다시 도전하기','challenge-replay','','text-button replay-switch')+'<small>내 기록 · '+esc(activityRecord(s,n,step))+'</small></p>':'';
 const explanation=solved&&!walkOn&&task.why
   ?`<p class="challenge-why-card" role="note">${esc(task.why)}</p>`:'';
 return `<section class="learning challenge-page${step==='d'?' is-apply':''}">
   <div class="page-heading">
     <div><p class="stage-location">${chapter.title}</p><h1>${esc(task.title)}</h1><p class="challenge-prompt">${esc(prompt)}</p></div>
     <nav class="step-tabs" aria-label="탐사 단계">${tabs}</nav>
   </div>
   ${practice?'<div class="practice-banner">연습 · 관찰과 비교를 마치면 내 기록으로 저장돼요.</div>':''}
   ${again?'<div class="practice-banner replay-banner">다시 도전 '+replay.round+'번째 · 배지와 카드는 이미 받았어요. 더 나은 기록만 남아요. '+button('그만하기','challenge-replay-stop','','text-button')+'</div>':''}
   <div class="challenge-layout${picture?'':' is-solo'}${artInTargets.has(task.id)?' art-in-targets':''}">
     ${picture?'<aside class="challenge-card challenge-observation" aria-label="관찰 자료">'+picture+(lock?button(icon('search')+'살펴보고 다시 고르기','challenge-look','','look-again next-target'):'')+'</aside>':''}
     <div class="challenge-board challenge-card">
       <div class="challenge-board-heading"><nav class="challenge-progress" aria-label="현재 활동의 문제">${problems}</nav></div>
       ${board}${walkSwitch}${explanation}${replayOffer}
     </div>
   </div>
   <footer class="mission-footer">
     ${companion(s,n,step)}<div id="challenge-guidance" class="challenge-feedback ${solved?'good':''}" role="status">${status}</div>
     ${challengeAdvance(s,n,step,tasks,task,solved,done)}
   </footer>
 </section>`;
}
// 맞힌 뒤에는 저절로 넘어가지 않는다. 「다음 문제 →」·「다음 · 적용하기 →」를 눌러야 넘어간다(2026-12-11 사용자 지시, 되살리지 말 것).
export function handleChallenge(ctx){
 const {action,value,state:s,save,render,feedback,navigate}=ctx;
 shake=null;
 const base=/^s([1-5])b$/.exec(s.route);
 if(action==='complete'&&base&&baseStageValid(s,+base[1])&&explainOk(s,+base[1])){save();ctx.sound?.('ding');navigate('s'+base[1]+'c');feedback(stageRecap(s,+base[1]),true);return true;}
 if(!action.startsWith('challenge-'))return false;
 const v=ids(s);if(!v)return true;
 const {n,step,r,tasks,task,key}=v;
 if(action==='challenge-replay'){
  if(replayOn(s,n,step)||!s.completed.includes(n)||!pageReady(s,n,step))return true;
  replay={n,step,round:(s.achievement?.miss?.[n+step]?.again??0)+1,wrong:0,help:0,r:{answers:{},solved:[],firstTry:[],missed:[],c:0,d:0}};
  walk.again=false;walk.fails=0;walk.plan='';selected.clear();ctx.sound?.('click');render();return true;
 }
 if(action==='challenge-replay-stop'){replay=null;render();return true;}
 if(action==='challenge-replay-end'){
  if(!replayOn(s,n,step)||!ready(s,n,step))return true;
  const run={wrong:replay.wrong,help:replay.help},result=recordReplay(s,n+step,run);replay=null;save();
  ctx.sound?.('success');render();
  feedback(result==='better'?(run.wrong?'다시 도전 끝! 지난 기록보다 좋아졌어. 이번에는 '+run.wrong+'번만 틀렸어.':'다시 도전 끝! 한 번도 안 틀리고 해냈어. 기록이 더 좋아졌어.')
   :result==='same'?'다시 도전 끝! 지난번처럼 잘 해냈어.':result==='first'?'다시 도전 끝! 이번 기록을 남겼어.':'다시 도전 끝! 지난 기록이 더 좋아서 그대로 둘게. 또 도전해 봐.',true);
  return true;
 }
 if(action.startsWith('challenge-walk-')){
  if(task.id!==WALK_TASK)return true;
  if(action==='challenge-walk-plan'&&walkPlanLabel(value)){walk.plan=value;ctx.sound?.('click');render();}
  if(action==='challenge-walk-flat'){walk.flat=true;walk.again=false;render();}
  if(action==='challenge-walk-3d'){walk.flat=false;walk.again=true;render();}
  if(action==='challenge-walk-start'&&walk.plan&&walking(s,task,r.solved.includes(task.id)))ctx.openWalk?.({plan:walk.plan});
  return true;
 }
 if(action==='challenge-look'){if(locked.delete(key)){looks.set(key,(looks.get(key)??0)+1);ctx.sound?.('click');render();refocus(ctx);}return true;}
 let changed=false;
 const previous=JSON.stringify(r.answers[task.id]);
 if(action==='challenge-task'){selected.delete(key);r[step]=Math.max(0,Math.min(tasks.length-1,Number(value)||0));save();render();return true;}
 if(action==='challenge-pick'){
  // 담을 카드가 남아 있을 때 손가락·마우스로 바구니 속 카드를 누르면 그 바구니를 누른 것으로 본다(키보드는 카드 고르기 그대로).
  const held=activeItem(task,r.answers[task.id],key),answers=r.answers[task.id];
  if(task.type==='sort'&&ctx.event?.detail&&held&&held!==value&&!answers?.[held]&&answers?.[value])return handleChallenge({...ctx,action:'challenge-bin',value:answers[value]});
  if(task.items?.some(item=>item.id===value)){selected.set(key,value);render();}return true;
 }
 // 찰칵: 틀이 땅의 생김새에 놓였으면 그 곳의 보기 번호로 답한다. 바다·하늘이면 답으로 치지 않고 다시 볼 곳만 말한다.
 // 같은 틀린 답을 또 내면 채점은 그대로 두고 틀린 횟수만 올려 다음 단서를 보여 준다(2026-12-25 점검 8).
 const again=(v,fallback)=>{fails.set(key,(fails.get(key)??1)+1);feedback(mistakeHint(task,v,triesOf(task,key))?.text??fallback);ctx.sound?.('click');return true;};
 if(action==='challenge-shot'){
  const shot=AIM_CHALLENGES[task.id]&&!r.solved.includes(task.id)?shootRegion(document):null;if(!shot)return true;
  if(!shot.value){feedback(shot.look);ctx.sound?.('click');return true;}
  if(shot.value===r.answers[task.id])return again(shot.value,shot.look);
  ctx.sound?.('camera');r.answers[task.id]=shot.value;changed=true;
 }
 if(action==='challenge-line'||action==='challenge-line-move'){
  if(task.id!=='outgoing-proof'||r.solved.includes(task.id))return true;
  const l={...tideLines.get(key)},[id,dy]=action==='challenge-line'?[value,0]:value.split(':');
  if(!TIDE_PAIR.some(([i])=>i===id))return true;
  if(action==='challenge-line-move')l[id]=(l[id]??100)+Number(dy);
  else{const svg=ctx.button?.querySelector('svg'),e=ctx.event;if(!svg||!e)return true;l[id]=e.detail===0?l[id]??100:Math.round(new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()).y);}
  l[id]=Math.max(20,Math.min(165,l[id]));tideLines.set(key,l);ctx.sound?.('drop');
  const off=TIDE_PAIR.filter(([i,h])=>l[i]!=null&&!lineOk(l[i],h)).map(([i])=>i.toUpperCase()).join('·');
  render();feedback(l.a==null||l.b==null?'다른 그림에도 물이 닿은 높이에 선을 그어요.':off?off+' 그림의 선을 물이 기둥 눈금에 닿은 곳에 맞춰 봐요. 파란 물의 윗면을 찾아요.':'두 선이 맞았어요. A 선에서 B 선으로 화살표를 놓아요.');return true;
 }
 if(action==='challenge-line-arrow'){
  if(task.id!=='outgoing-proof'||r.solved.includes(task.id)||!['up','down'].includes(value))return true;
  const l=tideLines.get(key)??{};if(!TIDE_PAIR.every(([i,h])=>lineOk(l[i],h)))return true;
  const answer=value==='down'?'1':'0';
  if(answer===r.answers[task.id])return again(answer,'두 선의 높이를 다시 견줘 봐요.');
  r.answers[task.id]=answer;changed=true;
 }
 if(action==='challenge-heat'){if(task.id!=='heat-fix'||r.solved.includes(task.id)||!['fresh','sea'].includes(value))return true;const h=heatsOf(key);h[value]=h[value]===1?2:1;heats.set(key,h);ctx.sound?.('click');render();return true;}
 if(action==='challenge-heat-run'){
  if(task.id!=='heat-fix'||r.solved.includes(task.id))return true;
  const h=heatsOf(key),answer=h.fresh===h.sea?'1':'0';
  if(answer===r.answers[task.id])return again(answer,'두 가열판을 견줘 봐요.');
  r.answers[task.id]=answer;changed=true;
 }
 if(action==='challenge-answer'){
  if(!task.options?.some(option=>option.id===value)||locked.has(key))return true;
  if(task.type==='multi'){const a=Array.isArray(r.answers[task.id])?r.answers[task.id]:[];r.answers[task.id]=a.includes(value)?a.filter(x=>x!==value):a.length>=task.answer.length?[value]:[...a,value];}// 다 고른 뒤 새 보기를 누르면 새로 고르기 시작(틀린 뒤 한 장 더 눌러 바로 또 틀리던 문제, 2026-12-07)
  else if(task.type==='choice')r.answers[task.id]=value;
  changed=true;
 }
 // 순서: 누르면 첫 빈칸에 놓이고(order), 놓은 카드를 누르면 빠진다(unplace). 끌어 놓으면 그 칸에 놓이고 있던 카드와 자리를 바꾼다(place).
 if(task.type==='order'&&['challenge-order','challenge-undo','challenge-unplace','challenge-place'].includes(action)){
  const slots=[...slotsOf(task,r.answers[task.id],key)],at=slots.indexOf(value),to=Number(ctx.index);
  if(action==='challenge-undo'){const last=slots.map(Boolean).lastIndexOf(true);if(last>=0)slots[last]=null;}
  else if(!task.items.some(item=>item.id===value))return true;
  else if(action==='challenge-order'){const free=slots.indexOf(null);if(at<0&&free>=0)slots[free]=value;}
  else if(action==='challenge-unplace'){if(at>=0)slots[at]=null;}
  else if(Number.isInteger(to)&&to>=0&&to<slots.length&&to!==at){const other=slots[to];slots[to]=value;if(at>=0)slots[at]=other;}
  layout.set(key,slots);r.answers[task.id]=slots.filter(Boolean);changed=true;
 }
 if(action==='challenge-bin'||action==='challenge-drop'){
  if(!['sort','match'].includes(task.type)||!task.bins.some(bin=>bin.id===value))return true;
  const item=action==='challenge-drop'?ctx.itemId:activeItem(task,r.answers[task.id],key);
  if(!task.items.some(candidate=>candidate.id===item)){feedback('고칠 카드를 골라 주세요.');return true;}
  const next={...r.answers[task.id],[item]:value};
  if(task.type==='match')for(const other of Object.keys(next))if(other!==item&&next[other]===value)delete next[other];
  r.answers[task.id]=next;selected.delete(key);changed=true;
 }
 function check(){
  if(correctResponse(task,r.answers[task.id])){
   if(!r.solved.includes(task.id))r.solved.push(task.id);
   firstTryMark(r,task.id,true);
   errors.delete(key);fails.delete(key);ruledOut.delete(key);locked.delete(key);return true;
  }
  firstTryMark(r,task.id,false);
  errors.add(key);fails.set(key,(fails.get(key)??0)+1);miss(s,n,step,fails.get(key));shake=key;
  // 다시 여는 버튼은 관찰 그림 위에 놓인다. 그림이 없는 문제는 잠그지 않는다(풀 길이 막히지 않게).
  if(['choice','multi'].includes(task.type)&&!HANDS_ON.has(task.id)){if(visual(task,n,r.answers[task.id]))locked.add(key);ruledOut.set(key,new Set([...(ruledOut.get(key)??[]),...(mistakeHint(task,r.answers[task.id],fails.get(key))?.wrong??[])]));}
  return false;
 }
 if(changed){
  if(previous===JSON.stringify(r.answers[task.id])){render();refocus(ctx);return true;}
  r.solved=r.solved.filter(id=>id!==task.id);errors.delete(key);
  const complete=responseComplete(task,r.answers[task.id]),correct=complete?check():false;
  save();
  // Tone first, then render so the status keeps its key-idea markup.
  if(complete)feedback(correct?successGuide(s,n,step):mistakeHint(task,r.answers[task.id],triesOf(task,key))?.text??'왼쪽 그림을 다시 봐요.',correct);
  render();
  // 답이 완성되면 정답음·오답음만 낸다(같은 UI 갈래라 조작음이 뒤따르면 오답음을 바로 끊었다, 2026-12-06).
  if(!complete&&['challenge-bin','challenge-drop','challenge-order','challenge-place'].includes(action))ctx.sound?.('drop');
  else if(!complete&&action==='challenge-unplace')ctx.sound?.('pickup');
  else if(!complete&&action==='challenge-answer')ctx.sound?.('click');
  refocus(ctx);
  return true;
 }
 if(action==='challenge-check'){
  if(!responseComplete(task,r.answers[task.id])){feedback('답을 모두 고르면 바로 확인돼요.');return true;}
  if(r.solved.includes(task.id)&&correctResponse(task,r.answers[task.id]))return true;
  const correct=check();save();feedback(correct?successGuide(s,n,step):mistakeHint(task,r.answers[task.id],triesOf(task,key))?.text??'왼쪽 그림을 다시 봐요.',correct);render();return true;
 }
 if(action==='challenge-next'){
  if(r.solved.includes(task.id)&&correctResponse(task,r.answers[task.id])){selected.delete(key);r[step]=Math.min(tasks.length-1,r[step]+1);save();render();}
  return true;
 }
 if(action==='challenge-continue'){if(!replayOn(s,n,step)&&pageReady(s,n,'c'))navigate('s'+n+'d');return true;}
 if(action==='challenge-finish'){
  if(replayOn(s,n,step))return true;
  if(needsTideReview(s,n)){feedback('「1. 관찰」에서 물이 높아지기만 하거나 낮아지기만 하는 두 순간을 다시 골라요.');return true;}
  if(!baseStageValid(s,n)){feedback('앞선 관찰과 비교를 마치면 탐사 배지를 받을 수 있어요.');return true;}
  if(researchReady(s,n)&&s.completed.includes(n)){navigate('hub');return true;}
  if(researchReady(s,n)&&completeStage(s,n)){save();render();ctx.sound?.('reward');ctx.finishChapter(n);}
  return true;
 }
 return true;
}
// 처음 낸 답이 맞으면 firstTry, 틀리면 missed에 남긴다. 다시 고르기는 그대로 되고 판정도 바뀌지 않는다.
function firstTryMark(r,id,correct){r.firstTry??=[];r.missed??=[];if(correct){if(!r.missed.includes(id)&&!r.firstTry.includes(id))r.firstTry.push(id);}else if(!r.missed.includes(id))r.missed.push(id);}
// 걷기에서 한 행동을 기존 보기 id로 기록하고, 기존 판정(correctResponse)으로 맞았는지 정한다.
export function judgeWalk(ctx,log){
 const s=ctx.state,v=ids(s);if(!v||v.task.id!==WALK_TASK)return null;
 const {r,task,key,n,step}=v;
 r.answers[task.id]=walkResponse(log);
 r.solved=r.solved.filter(id=>id!==task.id);
 const correct=correctResponse(task,r.answers[task.id]);
 firstTryMark(r,task.id,correct);
 if(correct){r.solved.push(task.id);errors.delete(key);walk.fails=0;walk.again=false;}
 else{errors.add(key);walk.fails++;miss(s,n,step,walk.fails);}
 ctx.save();ctx.sound?.(correct?'success':'retry');ctx.render();
 return {correct,why:task.why,hint:correct?'':walkHint(log),offerFlat:!correct&&walk.fails>=3,plan:walkPlanLabel(walk.plan)};
}
// 키보드로 누른 카드가 다른 자리로 옮겨져 초점을 잃으면, 다음에 누를 곳으로 초점을 옮긴다(main.js가 초점을 되살린 뒤에 본다).
function refocus(ctx){
 if(ctx.event?.detail!==0||typeof document==='undefined')return;
 queueMicrotask(()=>{if(document.activeElement&&document.activeElement!==document.body)return;
  (document.querySelector('.look-again')??document.querySelector('.order-pile .order-card')??document.querySelector('.mission-footer .primary:not([disabled])')??document.querySelector('.challenge-play button:not([disabled])'))?.focus({preventScroll:true});});
}
export function mountChallenges(app,ctx){
 const unmount=mountCardPlay(app,(action,value,extra)=>handleChallenge({...ctx,...extra,action,value}),ctx.sound);
 return unmount;
}
