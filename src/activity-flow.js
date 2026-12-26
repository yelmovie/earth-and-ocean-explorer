import { sites, terrains, creatures, chapters, finalCases, timeLabel, tideHeight, AREA_GRID } from './data.js';
import { aReady, recordTideObservation, tideIntervalDirection, areaCellsWrong } from './state.js';
import { icon } from './icons.js';
import { tideShotTarget, showTideTime } from './upgrade-tide.js';
import { labDiff } from './upgrade-lab.js';

const playable = new Set(['s1a', 's2a', 's2b', 's3a', 's4a', 's4b', 's5a']);
// Playback belongs to this visit, never to the learner's saved answers.
const playback = { route: '', playing: false, speed: 1, heating: false, progress: 0, phase: 0 };
let activeHeat;
// 끓어서 물이 다 날아갈 때까지 걸리는 시간(1배속). 기포·김·남는 물질을 지켜볼 수 있게 넉넉히 둔다.
const HEAT_MS = 8000;
// 자동재생은 교사가 설정에서 켤 때만 보인다(기본 숨김).
export function activityControls(route, show) {
  if (!show || !playable.has(route)) return '';
  return `<div class="activity-playback" aria-label="자동 관찰 도구"><button type="button" data-autoplay aria-label="자동재생" title="자동재생" aria-pressed="false">${icon('play')}<span>자동재생</span></button><label><span class="sr-only">재생 속도</span><select data-playback-speed aria-label="재생 속도">${[0.5,1,2,3].map(speed=>`<option value="${speed}" ${speed===playback.speed?'selected':''}>${speed}배속</option>`).join('')}</select></label></div>`;
}
export function startActivityHeating() { activeHeat?.(); }

// Readiness means the learner can submit an explanation, including a wrong one.
export function activityReady(state) {
  const match=/^s([1-5])([ab])$/.exec(state.route);
  if(!match)return false;
  const n=Number(match[1]),d=state.drafts[n];
  if(n===4&&!tideIntervalDirection(d.a,d.b))return false;
  if(match[2]==='a'){
    if(n===2&&d.tried&&labDiff(d))return false;// 다르게 해 본 뒤에는 고른 조건을 같게 맞춰야 준비가 끝난다
    const candidate=n===2?{...state,drafts:{...state.drafts,2:{...d,prepared:true}}}:state;
    return aReady(candidate,n);
  }
  if(!aReady(state,n))return false;
  if(n===1)return (d.cells.length>0||d.conclusion==='global')&&Boolean(d.conclusion)&&(Boolean(d.areaReason)||state.completed.includes(1));
  if(n===2)return !labDiff(d)&&d.heated&&d.seenBefore&&d.seenAfter&&Boolean(d.residue&&d.reason);
  if(n===3)return terrains.every(t=>d.pins[t.id]&&d.features[t.id])&&Boolean(d.compare);
  // 12-22에 생긴 물음(4장 드러난 갯벌, 5장 근거 한 가지)은 그 전에 완료한 장을 다시 볼 때는 비어 있어도 된다.
  const done=state.completed.includes(n);
  if(n===4)return d.markers.includes('pole')&&d.markers.includes('rock')&&Boolean(d.direction&&d.concept)&&(Boolean(d.flat)||done);
  return Boolean(d.value&&d.action)&&(Boolean(d.reason)||done);
}

function observedKinds(d) {
  return new Set(sites.filter(site=>d.samples.includes(site.id)).map(site=>site.type));
}
export function stageGuide(state) {
  const route=state.route,n=Number(route[1]),d=state.drafts[n];
  if(!d)return null;
  const choice=field=>`[data-field="${field}"]`;
  // 칸 칠하기 이전 옛 저장('global'): 장은 마쳤어도 화면에 고른 답이 없으니 칠하기와 고르기로 이어 준다(막지는 않는다).
  if(route==='s1b'&&d.conclusion==='global')return d.cells.length?['② 칠한 칸과 남은 칸을 세어 보고, 어느 쪽이 더 넓은지 골라요.',choice('conclusion')]:['지도 칸을 칠해 바다와 육지 넓이를 견줘 봐요.','.area-grid'];
  if(activityReady(state))return [route.endsWith('a')?'관찰을 마쳤어요.':'선택을 마쳤어요.','.mission-footer > .primary'];
  if(route.endsWith('b')&&!aReady(state,n))return ['먼저 관찰을 마쳐요.',`[data-action="go"][data-value="s${n}a"]`];
  if(route==='s4b'&&!tideIntervalDirection(d.a,d.b))return ['「1. 관찰」에서 물이 높아지기만 하거나 낮아지기만 하는 두 순간을 다시 골라요.','[data-action="go"][data-value="s4a"]'];
  if(route==='s1a') {
    const kinds=observedKinds(d);
    if(d.samples.length===0)return ['지구 위 +를 눌러 세 곳을 관찰해요.','[data-action="site"][data-value="asia"]'];
    if(d.samples.length<3)return ['지구를 돌려 다른 +를 눌러요. 육지와 바다를 모두 찾은 뒤 대기도 관찰해요.','.earth-markers'];
    if(kinds.size<2)return [kinds.has('육지')?'지구를 돌려 바다의 +도 눌러요.':'지구를 돌려 육지의 +도 눌러요.','.earth-markers'];
    return ['지구 가장자리에 있는 대기 관찰을 눌러 지구를 둘러싼 공기를 살펴봐요.','[data-action="atmosphere"]'];
  }
  if(route==='s1b') {
    if(!d.cells.length&&d.conclusion!=='global')return ['① 지도 칸을 누르거나 손가락으로 문질러 칠해요.','.area-grid'];
    if(!d.conclusion)return ['② 칠한 칸과 남은 칸을 세어 보고, 어느 쪽이 더 넓은지 골라요.',choice('conclusion')];
    if(!d.areaReason)return ['③ 그렇게 말할 수 있는 근거를 골라요.',choice('areaReason')];
  }
  if(route==='s2a'&&d.tried) {
    if(d.fresh!==d.sea)return ['그릇 속 물을 위아래로 끌어 두 물의 양을 같게 맞춰요.',choice('sea')];
    if(d.heatFresh!==d.heatSea)return ['가열판 다이얼을 돌려 두 가열 세기도 같게 맞춰요.',choice('heatSea')];
  }
  if(route==='s2a') {
    if(!d.prediction)return ['가열하면 무엇이 남을지 예상해요.',choice('prediction')];
  }
  if(route==='s2b') {
    if(!d.heated)return ['가열판 다이얼을 돌려 두 그릇을 함께 가열해요.','[data-action="heat"]'];
    if(labDiff(d))return d.fix!==labDiff(d)?['두 그릇에서 무엇이 달랐는지 견주고, 같게 맞출 것을 골라요.',choice('fix')]:['준비 화면으로 가서 고른 조건을 같게 맞춰요.','.lab-refit'];
    if(!d.seenBefore)return ['가열 전을 눌러 처음 모습을 확인해요.','[data-action="experiment-view"][data-value="before"]'];
    if(!d.seenAfter)return ['가열 후를 눌러 남은 흔적을 확인해요.','[data-action="experiment-view"][data-value="after"]'];
    if(!d.residue)return ['두 그릇의 바닥을 비교하고 관찰한 결과를 골라요.',choice('residue')];
    if(!d.reason)return ['남은 물질이 어디에서 왔는지 설명을 골라요.',choice('reason')];
  }
  if(route==='s3a'){
    const next=terrains.find(t=>!d.photos.includes(t.id));
    if(next)return ['카메라 표시를 눌러 촬영해요.',`[data-action="target"][data-value="${next.id}"]`];
  }
  if(route==='s3b') {
    const next=terrains.find(t=>d.pins[t.id]&&d.features[t.id]!==t.feature)??terrains.find(t=>!d.pins[t.id]);// 화면의 focus(screens.js)와 같은 차례
    if(next)return !d.pins[next.id]?[`틀을 ${next.name} 사진의 특징에 맞추고 찰칵을 눌러요.`,'.coast-aim']:[`${next.name} 사진에 알맞은 특징을 골라요.`,choice(`features.${next.id}`)];
    if(!d.compare)return ['동굴과 구멍 난 바위의 차이를 골라요.',choice('compare')];
  }
  if(route==='s4a'){
    // 몇 시에 찍는지는 정확히 알려 준다. 물이 어떻게 변했는지는 다음 화면에서 학생이 고른다.
    const shot=tideShotTarget(d),at=timeLabel(shot.time),name=shot.slot.toUpperCase(),shutter=`[data-action="tide-save"][data-value="${shot.slot}"]`;
    if(d.time===shot.time)return [`지금이 ${at}이에요. 셔터를 눌러 ${name} 사진을 찍어요.`,shutter];
    if(shot.slot==='b'&&tideIntervalDirection(d.a,d.time))return ['물 높이가 달라졌어요. 셔터를 눌러 B 사진을 찍어요.',shutter];
    return [`해를 ${at}까지 끌어요. ${name} 사진은 그때 찍어요.`,choice('time')];
  }
  if(route==='s4b') {
    if(d.markers.length<2)return ['손잡이를 끌어 기둥과 바위를 지나가 봐요.','.wipe-handle'];
    if(!d.direction)return ['A에서 B로 물 높이가 어떻게 변했는지 골라요.',choice('direction')];
    if(!d.flat&&!state.completed.includes(4))return ['A와 B에서 물 밖으로 드러난 갯벌의 넓이를 견줘 골라요.',choice('flat')];
    if(!d.concept)return ['관찰한 변화의 이름을 골라요.',choice('concept')];
  }
  if(route==='s5a') {
    if(d.selected&&!d.found.includes(d.selected))return ['그림에서 보이는 특징을 직접 골라요.','[data-action="observe-feature"]'];
    const next=creatures.find(c=>!d.found.includes(c.id));
    if(next)return ['돋보기를 흔적 위로 끌거나 돋보기 표시를 눌러 가까이 봐요.',`[data-action="creature"][data-value="${next.id}"]`];
  }
  if(route==='s5b') {
    if(!d.value)return ['보기를 골라요.',choice('value')];
    if(!d.reason&&!state.completed.includes(5))return ['근거 하나를 골라요.',choice('reason')];
    if(!d.action)return ['',choice('action')];
  }
  return ['관찰 자료를 살펴보고 아직 고르지 않은 곳을 채워요.','.activity'];
}

// 틀렸을 때의 도움(2026-12-01): 틀린 횟수에 따라 다시 볼 곳 → 견줄 단서 → 절반 함께 풀기. 정답은 말하지 않는다.
// 비교를 맞게 마치고 도전으로 넘어갈 때, 방금 본 증거를 한 문장으로 되짚는다(2026-12-01).
export function stageRecap(state,n){
  const d=state.drafts[n],said=predictionRecall(state,n),mine=said?`내 예상은 「${said.text}」였어. `:'';
  return mine+recapLine(state,d,n);
}
// 해 보기 전에 예상 고르기(120점 L1, 2026-12-01): 1·3·4장 첫 조작 전에 한 번 묻고, 비교를 마칠 때 위 되짚기에 붙인다.
// 5장 흔적 예상처럼 이번 방문 동안만 쓰고 저장하지 않는다(저장 형식 그대로). 무엇을 골라도 그대로 진행한다.
// 4장(2026-12-22): 원인을 외우는 대신, A 사진을 찍은 뒤 B를 찍기 전에 물 높이와 드러난 갯벌을 차례로 예상한다.
// 한 줄은 [열쇠, 물음(글 또는 d=>글), 보기, 물을 때, 이름표]. 열쇠의 첫 글자가 장 번호다.
const awaitingB=d=>tideShotTarget(d).slot==='b'&&d.b===null;
const PREDICT={
  s1b:[['1','예상해 봐. 지구에서 더 넓은 쪽은?',[['sea','바다'],['land','육지'],['same','비슷해']],d=>!d.cells.length&&!d.conclusion]],
  s3a:[['3','예상해 봐. 바닷가 지형은 어떤 모습일까?',[['differ','곳마다 생김새가 달라'],['alike','모두 비슷해']],d=>!d.photos.length]],
  s4a:[
    ['4h',d=>`예상해 봐. ${timeLabel(d.a)}에서 ${timeLabel(tideShotTarget(d).time)}가 되면 물 높이는?`,[['up','높아져'],['same','그대로야'],['down','낮아져']],awaitingB,'물 높이'],
    ['4f','그러면 물 밖으로 드러난 갯벌은?',[['less','좁아져'],['same','그대로야'],['more','넓어져']],awaitingB,'드러난 갯벌'],
  ],
};
const predicted={};
export function predictAsk(state){
  const d=state.drafts[state.route[1]],p=PREDICT[state.route]?.find(p=>!predicted[p[0]]&&p[3](d));
  return p?[p[0],typeof p[1]==='function'?p[1](d):p[1],p[2]]:null;
}
// 연타(2026-12-22): 보기를 고르면 화면이 바뀌어 같은 자리에 다음 물음의 보기가 온다. 방금 고른 자리를 0.4초 안에 또 두드렸는지 본다(누른 시각만 견준다. 기다리는 타이머는 없다).
export const sameSpotAgain=(last,now,x,y)=>now-last.t<400&&Math.hypot(x-last.x,y-last.y)<40;
export function setPrediction(state,value){const p=predictAsk(state),o=p?.[2].find(([id])=>id===value);if(!o)return false;predicted[p[0]]={id:value,label:o[1]};return true;}
// 이번 방문에 한 예상을 되짚는 글과, 4장에서는 관찰한 답과 같았는지(hits: 아직 답하지 않았으면 null). 예상이 없으면 null.
export function predictionRecall(state,n){
  const asks=Object.values(PREDICT).flat().filter(p=>p[0][0]===String(n)&&predicted[p[0]]);
  if(!asks.length)return null;
  const d=state.drafts[n],seen={'4h':d.direction,'4f':d.flat};
  return {text:asks.map(p=>(p[4]?p[4]+': ':'')+predicted[p[0]].label).join(' · '),hits:asks.map(p=>seen[p[0]]?seen[p[0]]===predicted[p[0]].id:null)};
}
function recapLine(state,d,n){
  if(n===1){const land=d.cells.length,sea=AREA_GRID.cells.length-land;return land?`칠해 보니 바다 ${sea}칸, 육지 ${land}칸이었지. 바다가 육지보다 넓어.`:'바다가 육지보다 넓어.';}// 칸 칠하기 이전 옛 저장은 칠한 칸이 없다
  if(n===2)return '가열하고 나니 바닷물 쪽에만 흰 물질이 뚜렷하게 남았지. 바닷물에는 물질이 녹아 있어.';
  if(n===3)return '사진을 견줘 보니 동굴은 안쪽이 어둡고, 구멍 난 바위는 구멍 너머로 바다가 보였지.';
  if(n===4){const rise=tideHeight(d.b)>tideHeight(d.a);return `A ${timeLabel(d.a)}보다 B ${timeLabel(d.b)}에 물이 ${rise?'더 높았고 드러난 갯벌은 좁아졌지. 바닷물이 들어오는 밀물이야.':'더 낮았고 드러난 갯벌은 넓어졌지. 바닷물이 빠지는 썰물이야.'}`;}
  const mine=creatures.find(c=>c.id===d.reason)?.evidence;
  return `도감에 게, 짱뚱어, 갈대를 적었지. ${mine?`내가 남긴 근거는 「${mine}」야. `:''}갯벌은 여러 생물이 사는 곳이야.`;
}
const step3=(tries,lines)=>lines[Math.min(3,Math.max(1,tries))-1];
// 비교 단계(2~5장)에서 틀린 설명을 냈을 때. 어느 물음이 어긋났는지 보고 그 물음에 맞는 말을 고른다.
export function stageMistake(state,n,tries=1){
  const d=state.drafts[n];
  // 1장 비교: 틀릴 때마다 도움만 준다. 2번째부터는 다시 볼 곳 둘레에 테두리가 생긴다. 정답을 대신 보여 주고 넘기지 않는다(2026-12-10).
  if(n===1){
    const wrong=areaCellsWrong(d).length,land=d.cells.length,sea=AREA_GRID.cells.length-land;
    if(wrong)return step3(tries,['지도를 다시 봐요. 땅이 절반보다 많은 칸만 칠했나요?',`테두리 안에 다시 볼 칸이 ${wrong}개 있어요. 지도를 보고 칠할지 지울지 정해요.`,`테두리 안에 다시 볼 칸이 ${wrong}개 있어요. 지도를 보고 칠할지 지울지 정해요.`]);
    if(d.conclusion!=='sea')return step3(tries,['위쪽 칸 그림을 봐요. 바다 칸과 육지 칸 가운데 어느 쪽이 더 많나요?',`바다는 ${sea}칸, 육지는 ${land}칸이에요. 칸이 많은 쪽이 더 넓어요.`,`바다는 ${sea}칸, 육지는 ${land}칸이에요. 칸이 많은 쪽이 더 넓어요.`]);
    // 근거 물음(2026-12-22): 고른 근거가 왜 모자란지 되묻는다. 지구본에서 본 몇 곳은 넓이의 근거가 못 되고, 칸의 크기는 모두 같다.
    const total=AREA_GRID.cells.length;
    return d.areaReason==='spots'
      ?step3(tries,['근거를 다시 골라요. 넓이를 견줄 때 무엇을 세었나요?','지구본에서 누른 곳은 몇 곳뿐이에요. 지구 전체에서 어느 쪽이 넓은지는 무엇을 세어야 알 수 있을까요?',`지구본에서 본 것은 몇 곳뿐이에요. 위쪽 칸 그림에는 넓이가 같은 칸 ${total}개가 모두 있어요.`])
      :step3(tries,['근거를 다시 골라요. 넓이를 견줄 때 무엇을 세었나요?',`칸 ${total}개의 실제 넓이는 모두 같아요. 그러면 무엇이 달라서 넓이가 다를까요?`,`칸 ${total}개의 실제 넓이는 모두 같아요. 위쪽 칸 그림에서 바다 칸과 육지 칸의 수를 견줘 봐요.`]);
  }
  if(n===2)return d.residue!=='sea'
    ?step3(tries,['「가열 전 보기」부터 차례로 눌러 두 그릇의 바닥을 다시 봐요.','바닥에 흰 것이 뚜렷하게 보이는 그릇은 하나일까요, 둘일까요?','육지의 물 그릇 바닥은 거의 비어 있어요. 바닷물 그릇 바닥과 견줘 봐요.'])
    :step3(tries,['「가열 전 보기」로 돌아가 봐요. 그때 바닷물 속에 흰 것이 보였나요?','가열 장치는 두 그릇에 똑같이 있었어요. 그런데 흰 물질은 한쪽에만 뚜렷해요.','물이 날아가기 전에는 안 보였고, 날아간 뒤에 보였어요. 흰 물질은 처음부터 어디에 있었을까요?']);
  if(n===3)return terrains.some(t=>d.features[t.id]!==t.feature)
    ?step3(tries,['「다시 확인」이 붙은 사진의 특징을 다시 골라요.','그 사진에서 가장 넓게 보이는 것이 모래인지, 높은 바위인지, 구멍인지 살펴봐요.','「다시 확인」이 붙은 사진만 고치면 돼요. 핀을 찍은 곳에 무엇이 보이나요?'])
    :step3(tries,['동굴 사진과 구멍 난 바위 사진을 나란히 다시 봐요.','두 사진에서 구멍 안쪽 끝에 무엇이 보이는지 견줘 봐요.','한 사진은 구멍 안쪽이 어둡고, 다른 사진은 구멍 너머로 바다가 보여요. 두 사진이 정말 똑같나요?']);
  if(n===4){
    const rise=tideHeight(d.b)>tideHeight(d.a);
    return d.direction!==(rise?'up':'down')
      ?step3(tries,['비교선을 기둥 위로 옮겨 봐요. A와 B에서 물이 닿은 눈금을 살펴봐요.','물이 닿은 눈금이 더 위에 있는 쪽은 A일까요, B일까요?',`A ${timeLabel(d.a)}보다 B ${timeLabel(d.b)}에 바위가 더 많이 ${rise?'잠겼어요':'드러났어요'}. 물 높이는 어떻게 된 걸까요?`])
      :!state.completed.includes(4)&&d.flat!==(rise?'less':'more')
      ?step3(tries,['비교선을 바위 위로 옮겨 봐요. A와 B에서 물 밖으로 나온 모래와 바위를 견줘요.','물 밖으로 나온 바닥이 더 넓은 쪽은 A일까요, B일까요?',`물 높이가 ${rise?'높아지면':'낮아지면'} 물에 잠기는 바닥이 늘까요, 줄까요? 그림에서 물 밖 바닥을 다시 봐요.`])
      :step3(tries,['먼저 물 높이가 어떻게 변했는지 떠올려요.','바닷물이 들어오면 물 높이가 높아지고, 빠지면 낮아져요.',`이번에는 물 높이가 ${rise?'높아졌어요':'낮아졌어요'}. 바닷물이 들어온 걸까요, 빠진 걸까요?`]);
  }
  if(n===5)return d.value!=='habitat'
    ?step3(tries,['내 도감을 다시 봐요. 갯벌에서 생물을 몇 가지 찾았나요?','게, 짱뚱어, 갈대가 모두 갯벌에서 살고 있었어요.','생물이 셋이나 사는 곳을 비어 있는 땅이라고 할 수 있을까요?'])
    :step3(tries,['게의 구멍과 갈대는 생물의 집이에요. 집이 그대로 남는 약속을 찾아요.','약속을 지킨 뒤에도 생물과 구멍이 갯벌에 남아 있을지 하나씩 따져 봐요.','모두 잡아 오거나 바닥을 덮으면 생물의 집이 없어져요. 집을 그대로 두는 약속은 어느 것일까요?']);
  return '관찰한 것을 다시 살펴보고 골라요.';
}
// 5장 관찰에서 생물의 특징을 틀리게 골랐을 때.
export function featureMistake(id,tries=1){
  const look={crab:'몸 앞쪽에 무엇이 달려 있는지, 다리가 어느 쪽으로 뻗었는지 봐요.',skipper:'눈이 어디에 붙어 있는지, 몸 옆에 무엇이 달렸는지 봐요.',reed:'땅속으로 뻗은 부분과 위로 자란 부분을 봐요.'}[id]??'그림의 생김새를 하나씩 봐요.';
  return step3(tries,['그림을 다시 봐요. 지금 고른 특징이 이 그림에서 보이나요?',look,'「다시 보기」가 붙은 특징은 이 생물의 것이 아니에요. 남은 것에서 골라요.']);
}
// 증거 연결에서 기록이나 이유가 어긋났을 때. 2번째부터 어느 쪽을 다시 볼지, 3번째에는 이어지는 장소를 알려 준다.
export function linkMistake(index,stage,reason,tries=1){
  const c=finalCases[index],stageOk=c.stage===stage,reasonOk=c.answer===reason;
  return step3(tries,['상황 글을 다시 읽어요. 어느 조사에서 본 것과 닮았나요?',
    stageOk?'조사 기록은 잘 골랐어요. 이유를 다시 골라 봐요.':reasonOk?'이유는 좋아요. 그 이유를 보여 주는 조사 기록을 다시 골라 봐요.':'조사 기록부터 다시 골라요. 상황에 나온 것을 어느 조사에서 봤나요?',
    stageOk?'조사 기록은 맞아요. 그 조사에서 내가 직접 본 것을 말하는 이유를 골라요.':`이 상황은 「${chapters[c.stage-1].title}」에서 한 조사와 이어져요. 그 기록을 골라요.`]);
}

export function mountActivityFlow(app,ctx) {
  const {state,save,render,tideScene,sound}=ctx,route=state.route;
  if(playback.route!==route)Object.assign(playback,{route,playing:false,heating:false,progress:0,phase:0});
  if(!/^s[1-5][ab]$/.test(route)){activeHeat=null;return ()=>{};}
  const n=Number(route[1]),d=state.drafts[n],button=app.querySelector('[data-autoplay]'),speed=app.querySelector('[data-playback-speed]');
  let disposed=false,timer,last=performance.now(),automatic=false,boiled=0;
  const listeners=[];
  const on=(el,type,fn,options)=>{el?.addEventListener(type,fn,options);listeners.push(()=>el?.removeEventListener(type,fn,options));};
  const clear=()=>{clearTimeout(timer);timer=null;};
  function guide(message) {
    app.querySelectorAll('.next-target').forEach(el=>el.classList.remove('next-target'));
    const hint=app.querySelector('#hint'),look=app.querySelector('.look-again');
    // 5장 비교가 잠긴 동안(12-12 오후): 틀렸을 때의 도움 글은 그대로 두고 「살펴보고 다시 고르기」만 가리킨다.
    // 2·3·5장의 다른 잠금(2026-12-26)은 다시 볼 곳에 data-hint를 달아, 다시 그린 뒤에도 무엇을 다시 볼지 말한다.
    const [text,target]=look?[hint?.textContent||look.dataset.hint||'','.look-again']:playback.heating
      ?[playback.playing?'물의 변화를 관찰해요. 가열이 끝나면 결과를 골라요.':'잠시 멈췄어요. 가열판 다이얼을 다시 돌리면 이어져요.',playback.playing?'#experiment-visual':'[data-action="heat"]']
      :route==='s5a'&&app.querySelector('[data-action="trace-guess"]')?['가까이 본 흔적이에요. 누구의 흔적일지 예상해요.','.trace-guesses']
      // 예상 창의 물음이 이미 「예상해 봐」라고 말하므로 아래 말풍선은 비운다(2026-12-22 글 양 점검: 같은 안내는 한 곳에만).
      :app.querySelector('[data-action="predict"]')?['','.predict-choices']
      :stageGuide(state);
    if(hint)hint.textContent=message||text;
    const advance=app.querySelector('.mission-footer > .primary');
    if(advance){
      const ready=activityReady(state)&&!playback.heating&&!look;
      advance.disabled=!ready;
      advance.setAttribute('aria-describedby','hint');
      advance.classList.toggle('is-ready',ready);
      if(route.endsWith('b'))advance.textContent='설명 확인 · 다음 →';
    }
    const el=app.querySelector(target);
    // Outline the choice group, regardless of which answer the learner selects.
    // 2장 실험대의 숨은 range 입력은 손잡이·다이얼 자리에 테두리를 그린다(2026-12-11).
    (el?.closest('.choices')||el?.closest('.lab-reach,.lab-dial')||el)?.classList.add('next-target');
  }
  function sync() {
    if(button){
      const label=playback.playing?'직접 해보기':playback.heating?'이어 보기':'자동재생';
      button.setAttribute('aria-pressed',String(playback.playing));
      button.setAttribute('aria-label',label);
      button.title=label;
      button.innerHTML=`${icon(playback.playing?'pause':'play')}<span>${label}</span>`;
    }
    app.classList.toggle('activity-playing',playback.playing);
    if(playback.heating) {
      const visual=app.querySelector('#experiment-visual');visual?.classList.add('playback-heating');visual?.classList.toggle('is-paused',!playback.playing);visual?.style.setProperty('--boil',playback.progress.toFixed(3));
      let progress=app.querySelector('.experiment-progress');
      if(!progress){progress=document.createElement('progress');progress.className='experiment-progress';progress.max=1;progress.setAttribute('aria-label','가열 진행률');visual?.after(progress);}
      progress.value=playback.progress;
    }
  }
  function stop(message) {clear();playback.playing=false;sync();guide(message);}
  function click(selector) {
    const el=app.querySelector(selector);if(!el||el.disabled)return false;
    automatic=true;try{el.click();}finally{automatic=false;}
    return true;
  }
  function field(name,value) {
    const el=app.querySelector(`[data-field="${name}"]`);if(!el)return;
    automatic=true;try{el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));}finally{automatic=false;}
  }
  function heat() {
    // 가열 중에 다이얼을 또 돌리면: 끓는 중이면 그대로, 멈춰 있으면 이어서 끓인다.
    if(playback.heating){if(!playback.playing){playback.playing=true;last=performance.now();sync();guide();schedule();}return;}
    Object.assign(playback,{heating:true,progress:0,playing:true});boiled=performance.now();
    Object.assign(d,{view:'before',heated:false,seenBefore:true});
    sound('heat');sound('boil');save();render();
  }
  function tick() {
    if(disposed||!playback.playing)return;
    if(document.hidden||document.querySelector('dialog[open]')){stop();return;}
    if(playback.heating) {
      const now=performance.now();playback.progress=Math.min(1,playback.progress+(now-last)*playback.speed/HEAT_MS);last=now;sync();
      if(now-boiled>950){boiled=now;sound('boil');}
      if(playback.progress===1){Object.assign(playback,{heating:false,playing:false});Object.assign(d,{heated:true,seenBefore:true,seenAfter:true,view:'after'});save();render();sound('reveal');return;}
    } else if(route==='s1a') {
      const stage=app.querySelector('.earth-observation');
      if(stage.dataset.mode==='loading'){schedule();return;}
      const site=sites.find(site=>!d.samples.includes(site.id));
      if(site)click(`[data-action="site"][data-value="${site.id}"]`);
      else if(!d.atmosphere)click('[data-action="atmosphere"]');
      if(d.samples.length===sites.length&&d.atmosphere){stop();return;}
    } else if(route==='s2a') {
      if(d.fresh!==d.sea)field('sea',d.fresh);
      else if(d.heatFresh!==d.heatSea)field('heatSea',d.heatFresh);
      else {stop('조건을 맞췄어요. 결과는 직접 예상해 주세요.');return;}
    } else if(route==='s2b') {d.view='before';d.seenBefore=true;heat();return;
    } else if(route==='s3a') {
      const target=terrains.find(t=>!d.photos.includes(t.id));
      if(target)click(`[data-action="target"][data-value="${target.id}"]`);
      else {stop('네 지형을 촬영했어요. 다음 · 비교하기를 눌러요.');return;}
    } else if(route==='s4a') {
      if(playback.phase===0){d.time=0;recordTideObservation(state,'a',0);playback.phase=1;save();render();return;}
      const t=Math.min(3,d.time+1);d.time=t;
      showTideTime(app,t);
      if(t===3){recordTideObservation(state,'b',3);playback.playing=false;playback.phase=0;save();render();return;}save();
    } else if(route==='s4b') {
      const positions=[0,25,50,75,100,75,50],value=positions[playback.phase++];
      if(value===undefined){playback.phase=0;stop();return;}
      // 비교선만 움직여 보여 준다. 기둥·바위 견주기(markers)는 학생이 직접 끌거나 눌러야 남는다(12-12 오후, detail.auto).
      const input=app.querySelector('[data-compare]');input.value=value;automatic=true;try{input.dispatchEvent(new CustomEvent('input',{bubbles:true,detail:{auto:true}}));}finally{automatic=false;}
    } else if(route==='s5a') {
      const next=creatures.find(c=>!d.found.includes(c.id));
      playback.playing=false;
      if(next){click(`[data-action="creature"][data-value="${next.id}"]`);sync();guide('가까이 본 흔적이에요. 누구의 흔적일지 직접 예상하고, 다음 흔적도 자동재생으로 찾아요.');}
      else stop('생물 관찰을 마쳤어요. 다음 · 비교하기를 눌러요.');
      return;
    }
    if(!disposed){guide(playback.heating?'물의 변화를 관찰해요.':undefined);schedule();}
  }
  function schedule() {clear();if(playback.playing&&!disposed)timer=setTimeout(tick,playback.heating?60:1400/playback.speed);}
  on(button,'click',()=>{if(playback.playing)stop('잠시 멈췄어요. 재생 버튼을 누르면 이어져요.');else{playback.playing=true;last=performance.now();sync();schedule();}});
  on(speed,'change',()=>{playback.speed=Number(speed.value);last=performance.now();schedule();});
  on(app,'click',e=>{if(automatic||e.target.closest('[data-autoplay],.activity-playback'))return;if(playback.playing&&!playback.heating)stop();if(e.target.closest('[data-action="next"],[data-action="complete"],[data-action="tide-save"]'))return;queueMicrotask(()=>{if(!disposed)guide();});},{capture:true});
  on(app,'pointerdown',e=>{if(e.target.closest('input[data-field],[data-compare],.survey-lens,.coast-view')&&playback.playing)stop();});
  on(app,'input',e=>{if(!automatic&&e.target.matches('[data-field],[data-compare]')){if(route==='s4a')playback.phase=0;if(playback.playing)stop();}});
  on(app,'change',e=>{if(e.target.matches('[data-field],[data-compare]'))queueMicrotask(()=>{if(!disposed)guide();});});
  on(app,'earth-observation-change',()=>guide());
  on(document,'visibilitychange',()=>{if(document.hidden)stop();});
  activeHeat=heat;guide();sync();schedule();
  return ()=>{disposed=true;clear();listeners.forEach(off=>off());activeHeat=null;};
}
