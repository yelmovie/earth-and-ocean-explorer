import {mountCertificateWax} from './certificate-wax.js';
import { saveCertificatePng } from './certificate-png.js';
import { playShutter, coastMiss, coastNudge } from './upgrade-coast.js';
import { nudgeAim, shootAim, resetAim } from './coast-aim.js';
import './npc-button.css';
import { showChapterReward } from './chapter-reward.js';
let closeResidentScene, closeGuideScene;
import './styles.css';
import './settings.css';
import './diagnostics.js';
import './experience.css';
import './science-stages.css';
import './field-stages.css';
import './challenge-stages.css';
import './responsive-stages.css';
import './glass-ui.css';
import './flow-polish.css';
import './reward-cards.css';
import './map-shells.css';
import './certificate.css';
import './earth-observation.css';
import './learning-scene.css';
import './final-journey.css';
import './area-compare.css';
import './upgrade-earth.css';
import './activity-polish.css';
import './upgrade-challenge.css';
import './upgrade-lab.css';
import { labMistake, labDiff, LAB_LOOK } from './upgrade-lab.js';
import './upgrade-coast.css';
import './upgrade-tide.css';
import './upgrade-flat.css';
import './upgrade-apply.css';
import './link-upgrade.css';
// 저사양 기기(메모리 4GB 이하 또는 코어 4개 이하)는 넓은 면의 흐림(backdrop-filter)을 끄고 불투명 면을 쓴다(glass-ui.css `.lite-glass`).
if((navigator.deviceMemory&&navigator.deviceMemory<=4)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4))document.documentElement.classList.add('lite-glass');
const loadConcepts = () => import('./concepts.js');
import { mountInteractions } from './interactions.js';
import { chapters, sites, terrains, creatures, routes, asset, tideHeight, finalCases } from './data.js';
import { freshState, loadState, saveState, selectFinalCase, recordPrediction, recordTideObservation, tideIntervalDirection, previewState, aReady, canAccess, completeStage, allLinked, linkEvidence, earthProgress, explainOk, baseStageValid, areaCellsWrong, noteMiss, noteLinkTry } from './state.js';
import { home, hub, learning, report, link, ending, certificate, recordDetail, tideScene, esc, character } from './screens.js';
import { icon } from './icons.js';
import { openStoryVideo } from './story-video.js';
import { createAudio } from './audio.js';
import { bindRewardSound, rewardSlotsHtml, awardRewardCards, rewardCardPending } from './map-reward-cards.js';
import { shellChipHtml } from './map-shells.js';
import { createVoice, hasVoice } from './voice.js';
import { VOICE_TEXT } from './voice-ids.js';
let copy;
const loadSettings = async () => copy ??= (await import('./settingsContent.js')).settingsContent;
import { handleChallenge, mountChallenges, judgeWalk, walkPlanLabel, forgetTries } from './challenges.js';
import { teacherSummary } from './achievement.js';
import './achievement.css';
import { tideShot, tideShotAt, tideMiss, tideLook } from './upgrade-tide.js';
import { lensRect, lensLand, flatMiss } from './upgrade-flat.js';
import { mountActivityFlow, startActivityHeating, stageGuide, stageMistake, featureMistake, linkMistake, predictAsk, setPrediction, predictionRecall, sameSpotAgain } from './activity-flow.js';
let cleanupActivityFlow;
// 4장 적용 문제의 3D 탐사길 걷기 창. 필요할 때만 불러오고, 열 수 없으면 기존 고르기 화면으로 바꾼다.
let closeWalk=null;
// 걷기를 맞게 끝냈을 때 문제 화면에 이미 나와 있는 「다음」 버튼(탐사 배지 받기 등). 걷기 결과 카드가 같은 이름으로 보여 주고, 누르면 이 버튼을 대신 누른다.
const walkNext=()=>document.querySelector('#app .mission-footer .next-target:is([data-action="challenge-finish"],[data-action="challenge-replay-end"])');
async function openWalk({plan}){
  if(closeWalk)return;const ticket=epoch;
  const flat=message=>{handleChallenge({...context(),action:'challenge-walk-flat'});feedback(message);};
  try{
    const {mountTideWalk}=await import('./tide-walk.js');
    if(ticket!==epoch||state.route!=='s4d'||closeWalk)return;
    closeWalk=mountTideWalk({planLabel:walkPlanLabel(plan),sound,speak:speakText,footstep:()=>audioPlayer.step('flat'),footstepStop:()=>audioPlayer.stopStep(),onJudge:log=>{const result=judgeWalk(context(),log),next=result?.correct&&walkNext();return next?{...result,next:next.textContent.trim()}:result;},onClosed:reason=>{closeWalk=null;if(state.route!=='s4d')return;if(reason==='lost')flat('3D 화면이 멈춰서 걷지 않고 푸는 화면으로 바꿨어.');else handleChallenge({...context(),action:reason==='flat'?'challenge-walk-flat':'challenge-walk-closed'});if(reason==='next')walkNext()?.click();}});
  }catch{if(ticket===epoch&&state.route==='s4d')flat('3D 탐사길을 열 수 없어서 걷지 않고 푸는 화면으로 바꿨어.');}
}

const app=document.querySelector('#app');
let storage;try{storage=window.localStorage;}catch{storage={getItem(){throw Error();},setItem(){throw Error();}};}
const loaded=loadState(storage);let state=loaded.state,warning=loaded.warning,local={},controller=null,cleanupChallenges=null,cleanupInteractions=null,epoch=0,toastTimer,focusBeforeModal;
let studentState=null;
if(state.settings.unlockAll){state.settings.unlockAll=false;studentState=state;state=previewState(studentState);}
const audioPlayer=createAudio(()=>state.settings);
const tone=(frequency=520)=>audioPlayer.tone(frequency);
const sound=name=>audioPlayer.effect(name);
// Map villain encounter cues → files in public/assets/audio (see assets/CREDITS.md).
const mapCues={swing:()=>'map-swing',hit:n=>n===1?'map-hit-1':'map-hit-2',finish:()=>'map-hit-3',exit:()=>'map-exit',appear:()=>'map-appear',contact:()=>'map-bump',victory:()=>'map-victory'};
// 성취 카드(map-reward-cards.js): 악당의 세 번째 타격이 저장되면 퇴장 뒤 카드가 뜬다. 카드가 열린 동안 #app이 inert라 지도·악당·파이널 영상이 기다린다.
// 마지막 악당은 카드의 컬렉션 완성 징글이 격퇴 징글을 대신한다(효과음은 한 번에 하나만 나서 겹치면 서로 끊긴다). 파이널 영상이 열리면 audio.js가 징글을 멈춘다.
bindRewardSound(sound);
// 캐릭터 대사 음성: 화면 글과 같은 문장을 읽고, 화면 이동·대화창 닫기·소리 끄기에서 멈춘다. '다시 듣기'는 마지막 대사를 다시 읽는다.
// 목소리는 설정의 「목소리」 스위치를 따른다(효과음과 따로). 끄면 글·말풍선·자막만 보이고 음성 길이를 기다리는 곳은 「음성 없음」 시간으로 돈다.
function voiceOn(){return !state.settings.muted&&state.settings.voiceEnabled!==false;}
const voice=createVoice({enabled:voiceOn,duck:v=>audioPlayer.duck(v)});
let lastVoice=null,voiceRoute=null;
const voiceIdOf=text=>Object.keys(VOICE_TEXT).find(id=>VOICE_TEXT[id]===text);
// 화면 글 그대로 읽기: 한 줄이면 그 대사, 여러 대사를 이어 붙인 글이면 순서대로 읽는다. 맞는 음성이 없으면 읽지 않는다.
const voiceIdsOf=text=>{const one=voiceIdOf(text);if(one)return [one];const parts=Object.keys(VOICE_TEXT).filter(id=>VOICE_TEXT[id].length>12&&text.includes(VOICE_TEXT[id])).sort((a,b)=>text.indexOf(VOICE_TEXT[a])-text.indexOf(VOICE_TEXT[b]));return parts.map(id=>VOICE_TEXT[id]).join(' ')===text?parts:[];};
const speakText=text=>{if(!text){voice.stop();return;}const ids=voiceIdsOf(text);if(ids.length)speak(ids);};
// 악당 대사와 다른 인물 대사는 서로 끊지 않는다: 악당 반응은 다른 대사 중이면 끝나길 기다리고(최대 2초) 아니면 건너뛰며,
// 악당 대사 중에 온 안내 대사는 악당 대사 뒤로 미룬다(최대 2초).
const villainLine=id=>/^villain-/.test(id||'');
function afterVoice(busy,run){const route=state.route,until=performance.now()+2000;const tick=()=>{if(state.route!==route)return;if(busy()&&performance.now()<until){setTimeout(tick,100);return;}run();};tick();}
const otherTalking=()=>!!voice.playing&&!villainLine(voice.playing);
const villainSay=text=>{const ids=voiceIdsOf(text);if(!ids.length)return;afterVoice(otherTalking,()=>{if(!otherTalking())speak(ids);});};
function speak(ids,{replayHost}={}){const list=[].concat(ids).filter(hasVoice);if(!list.length)return false;if(villainLine(voice.playing)&&!list.some(villainLine)){afterVoice(()=>villainLine(voice.playing),()=>speak(list,{replayHost}));return true;}lastVoice=list;document.querySelector('[data-action="voice-replay"]')?.removeAttribute('hidden');if(replayHost&&!replayHost.querySelector('[data-action="voice-replay"]')){const b=document.createElement('button');b.type='button';b.className='secondary voice-replay';b.dataset.action='voice-replay';b.innerHTML=`${icon('sound')}<span>다시 듣기</span>`;replayHost.prepend(b);}return voice.play(list);}
// 지도에서 열린 장소(장 1~5 입구, 다섯 장을 마치면 최종 보고서). 앱을 연 순간의 진행을 기준으로 두고,
// 그 뒤 지도에 처음 보이는 새 열림만 한 번 알린다(새로고침·재방문 땐 기준이 다시 잡혀 울리지 않는다). 교사 전체 해금은 알리지 않는다.
const openPlaces=s=>[...chapters.filter(c=>canAccess(s,`s${c.id}a`)).map(c=>`s${c.id}`),...(canAccess(s,'report')?['report']:[])];
let announcedPlaces=new Set(openPlaces(state));
// 장소 열림 소리(딸깍 0.26초 + 0.12초 뒤 반짝 1.2초)가 끝난 뒤에 지도 목표 대사를 시작한다(2026-12-22 소리 검사: 0.3초 뒤 시작해 반짝과 1초 겹쳤다).
const OPEN_CUE_MS=1350;
function newlyOpenedPlaces(){const open=openPlaces(state),fresh=state.settings.unlockAll?[]:open.filter(id=>!announcedPlaces.has(id));announcedPlaces=new Set(open);return fresh;}
// 화면 첫 대사(홈 타이틀·지도 목표·엔딩)는 브라우저가 첫 입력 전 재생을 막으니(새로고침 직후 포함), 시도하지 않고 미뤄 두었다가
// 첫 입력 뒤 같은 화면에 그대로 있으면 한 번 읽는다(그 입력이 화면을 바꿨거나 대화창·다른 대사가 나오면 읽지 않는다).
let pendingEntry=null,homeGuideTalking=false,userActed=!!navigator.userActivation?.hasBeenActive;
const firstInput=()=>{if(userActed)return;userActed=true;if(!pendingEntry)return;setTimeout(()=>{const pending=pendingEntry;if(!pending)return;pendingEntry=null;if(state.route===pending.route&&!homeGuideTalking&&!voice.playing&&!document.querySelector('dialog[open]'))speak(pending.ids);},400);};
document.addEventListener('pointerdown',firstInput,{capture:true});document.addEventListener('keydown',firstInput,{capture:true});
const playConcept=(n,options={})=>openOptional(loadConcepts,({showConcept})=>showConcept(n,{audio:audioPlayer,voice,...options}));
const context=()=>({state,save,render,feedback,navigate,sound,tideScene,openWalk,finishChapter:n=>{
 const ticket=epoch;
 const reward=()=>{if(ticket!==epoch)return;const shown=showChapterReward(n,{navigate,completed:state.completed.length});const dialog=document.querySelector('.chapter-reward[open]');if(shown&&dialog){/* 보상 효과음(0.2초)이 끝난 뒤 대사를 시작해 둘이 겹치지 않게(2026-12-05 소리 검사) */setTimeout(()=>{if(dialog.open)speak(`reward-${n}`,{replayHost:dialog.querySelector('.modal-footer')});},650);dialog.addEventListener('close',()=>voice.stop(),{once:true});}return shown;};
 voice.stop();
 loadConcepts().then(({showConcept})=>{
   if(ticket!==epoch)return;
   if(!showConcept(n,{audio:audioPlayer,voice,onDone:reward,label:'복구 배지 보기'}))reward();
 },reward);
 return true;
}});
function save(options){if(studentState){const status=document.querySelector('#save-status');if(status)status.textContent='미리보기 · 저장하지 않음';return;}warning=saveState(storage,state,options);const status=document.querySelector('#save-status');if(status)status.textContent=warning?'저장 확인 필요':'자동 저장됨';if(!warning)document.querySelector('.storage-warning')?.remove();else if(!document.querySelector('.storage-warning')){const p=document.createElement('div');p.className='storage-warning';p.setAttribute('role','alert');p.textContent=warning;app.prepend(p);}}
function routeName(r){const m=/^s([1-5])([abcd])$/.exec(r);return m?`${chapters[+m[1]-1].title} · ${({a:'관찰',b:'연결',c:'도전',d:'적용'}[m[2]])}`:({home:'시작 화면',hub:'탐사 지도',report:'최종 보고서',link:'DATA LINK',ending:'2D 엔딩',certificate:'조사원 인증서'}[r]||'탐사 지도');}
function navigate(route,{back=false,push=true}={}){
  if(!canAccess(state,route)){feedback('앞선 조사를 마치면 열리는 곳이에요. 탐사 지도에서 다음 장소를 확인해요.');return;}
  voice.stop();lastVoice=null;
  document.querySelector('.concept-dialog[open], .chapter-reward[open]')?.close();
  clearTimeout(toastTimer);const oldToast=document.querySelector('#toast');if(oldToast)oldToast.className='';
  if(route!==state.route&&!back)state.history.push(state.route);
  state.history=state.history.slice(-40);state.route=route;if(route!=='home')state.resume=route;local={};save();
  if(push)window.history.pushState({route},'',`#${route}`);render();window.scrollTo({top:0,behavior:'instant'});document.querySelector('h1')?.focus({preventScroll:true});
}
function previous(){let r;while(state.history.length){const candidate=state.history.pop();if(candidate!==state.route&&canAccess(state,candidate)){r=candidate;break;}}navigate(r||'hub',{back:true});}
function feedback(message,good=false){const hint=document.querySelector('.challenge-page .challenge-feedback')??[...document.querySelectorAll('#hint, .challenge-feedback')].find(el=>el.getClientRects().length);if(hint){hint.textContent=message;hint.classList.toggle('good',good);}else{let toast=document.querySelector('#toast');if(!toast){toast=document.createElement('div');toast.id='toast';toast.setAttribute('role','status');document.body.append(toast);}toast.textContent=message;toast.className=good?'show good':'show';clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.className='',3600);}tone(good?660:330);}
function restoreLinkDraft(){
  if(state.finalDraft.stage!==null||state.finalDraft.reason!==null)return;
  const saved=state.links[state.finalDraft.caseIndex];
  if(saved){state.finalDraft.stage=saved.stage;state.finalDraft.reason=saved.reason;}
}
function syncLinkGuidance(){
  if(state.route!=='link')return;
  const index=state.finalDraft.caseIndex,saved=state.links[index],complete=allLinked(state);
  const linked=Boolean(saved)&&saved.stage===state.finalDraft.stage&&saved.reason===state.finalDraft.reason;
  const ready=state.finalDraft.stage!==null&&state.finalDraft.reason!==null;
  const check=app.querySelector('[data-action="check-link"]'),hint=app.querySelector('#hint');
  const next=app.querySelector('[data-link-next],.link-actions [data-action="case"]');
  const ending=app.querySelector('.link-actions [data-action="go"][data-value="ending"]');
  app.querySelectorAll('.next-target').forEach(element=>element.classList.remove('next-target'));
  if(check){
    check.disabled=linked||!ready;
    // 증거와 이유를 고르면 바로 확인되므로, 누를 일이 없을 때는 꺼진 주 버튼을 보이지 않는다.
    check.hidden=check.disabled;
    check.setAttribute('aria-describedby','hint');
    check.classList.toggle('is-ready',ready&&!linked);
    check.textContent=linked?'✓ 연결 완료':'연결 확인';
  }
  let target;
  if(complete&&linked){
    if(hint)hint.textContent='다섯 상황 연결 완료! 복구된 이야기 보기를 눌러요.';
    target=ending;
  }else if(linked){
    if(hint)hint.textContent='연결 완성! 아래 버튼을 눌러 남은 상황을 이어 풀어요.';
    target=next;
  }else if(state.finalDraft.stage===null){
    if(hint)hint.textContent='기록 하나를 눌러요.';
    target=app.querySelector('.lk-records-step');
  }else if(state.finalDraft.reason===null){
    if(hint)hint.textContent='이 기록이 상황을 설명하는 까닭을 「이유」에서 골라요.';
    target=app.querySelector('.lk-reasons-step');
  }else if(linkStillWrong()){
    if(hint){hint.textContent=local.linkWrong.text;hint.classList.add('is-help');}
    if(check)check.hidden=true;
    if(local.linkLocks?.has(index))target=app.querySelector('.lk-restage');
  }else{
    if(hint)hint.textContent='증거와 이유를 골랐어요. 연결 확인을 눌러요.';
    target=check;
  }
  target?.classList.add('next-target');
  next?.classList.toggle('is-ready',linked&&!complete);
  ending?.classList.toggle('is-ready',complete&&linked);
}
// The final mission checks as soon as both evidence and reason are chosen.
// 맞힌 뒤에는 저절로 넘어가지 않는다(2026-12-10): 「다음 상황」이나 「복구된 이야기 보기」를 눌러야 넘어간다.
function runLinkCheck(index){
  if(state.finalDraft.stage===null||state.finalDraft.reason===null){syncLinkGuidance();return;}
  const result=linkEvidence(state,index,state.finalDraft.stage,state.finalDraft.reason);
  if(result==='already-saved'){syncLinkGuidance();return;}
  // 막기(2026-12-26): 틀리면 이유가 잠기고 「기록 다시 고르기」로 내 기록을 다시 펼쳐 골라야 열린다(이미 이은 상황을 다시 볼 때는 잠그지 않는다, 저장 안 함).
  if(result==='wrong'){state.revised++;noteLinkTry(state,index,false);save();const tries=(local.linkFails?.[index]??0)+1,lock=!state.links[index];local.linkFails={...local.linkFails,[index]:tries};if(lock)(local.linkLocks??=new Set()).add(index);local.linkWrong={key:linkPair(),text:linkMistake(index,state.finalDraft.stage,state.finalDraft.reason,tries)+(lock?' 「기록 다시 고르기」로 기록을 다시 보면 이유가 열려요.':'')};if(lock)render();feedback(local.linkWrong.text);markLinkWrong(index,tries);return;}
  if(result==='practice'){feedback('연습 연결은 맞았어요! 그 장을 조사하면 내 기록으로 진짜 연결할 수 있어요.',true);return;}
  noteLinkTry(state,index,true);save();render();tone(660);
  app.querySelectorAll(`.case-tabs ${allLinked(state)?'button':'[aria-current]'}, .link-page [aria-pressed="true"], .link-page .lk-done`).forEach(el=>el.classList.add('link-just'));
  if(allLinked(state))sound('reward');
  // 키보드로도 바로 누를 수 있게, 눌러야 할 버튼으로 초점을 옮긴다.
  app.querySelector('.link-actions .next-target')?.focus({preventScroll:true});
}
// 방금 틀린 같은 짝을 다시 눌러도 다시 채점하지 않는다(같은 답으로 도움 단계만 올라가지 않게).
const linkPair=()=>`${state.finalDraft.caseIndex}:${state.finalDraft.stage}:${state.finalDraft.reason}`;
const linkStillWrong=()=>local.linkWrong?.key===linkPair();
// 틀리면 고른 기록과 이유가 함께 흔들리고(어느 쪽이 틀렸는지는 말하지 않음), 도움 글이 가리키는 곳만 빛난다.
function markLinkWrong(index,tries){
  app.querySelectorAll('.link-page :is([aria-pressed="true"],.lk-slot.filled)').forEach(el=>{el.classList.remove('link-wrong','link-just');void el.offsetWidth;el.classList.add('link-wrong');});
  const check=app.querySelector('[data-action="check-link"]');if(check)check.hidden=true;
  app.querySelectorAll('.link-page .next-target').forEach(el=>el.classList.remove('next-target'));
  const look=local.linkLocks?.has(index)||tries>=2&&finalCases[index].stage!==state.finalDraft.stage?'.lk-restage':tries<2?'.case-copy':'.lk-reasons-step';
  app.querySelector(`.link-page ${look}`)?.classList.add('next-target');
  app.querySelector('.link-page #hint')?.classList.add('is-help');
}
// 방금 고른 카드가 상황 옆 빈칸에 끼워지는 움직임(다시 그릴 때마다 되풀이되지 않게 고른 직후에만 붙인다).
const plugLinkSlot=kind=>app.querySelector(`.link-page .lk-slot-${kind}`)?.classList.add('link-just');
function autoLink(){const d=state.finalDraft;if(state.route==='link'&&Number.isInteger(d?.caseIndex)&&d.stage!==null&&d.reason!==null&&!state.links[d.caseIndex]&&!linkStillWrong())runLinkCheck(d.caseIndex);}
const allSoundOff=()=>state.settings.muted||(state.settings.bgmEnabled===false&&state.settings.sfxEnabled===false&&state.settings.voiceEnabled===false);
function header(){const silent=allSoundOff();return `<header class="topbar" aria-label="공통 도구"><div class="nav-group"><button class="icon-button" data-action="home" aria-label="홈" ${state.route==='home'?'disabled':''}>${icon('home')}</button><button class="icon-button" data-action="back" aria-label="이전 화면" ${state.route==='home'?'disabled':''}>${icon('back')}</button>${['home','hub'].includes(state.route)?'':`<button class="icon-button" data-action="go" data-value="hub" aria-label="탐사 지도로 돌아가기" title="탐사 지도">${icon('map')}</button>`}</div>${state.route==='home'?'':`<span class="sr-only" id="save-status" role="status">${studentState?'미리보기 · 저장하지 않음':warning?'저장 확인 필요':'자동 저장됨'}</span>`}<div class="nav-group">${['hub','home'].includes(state.route)?'':`<button class="icon-button" data-action="voice-replay" aria-label="대사 다시 듣기" title="대사 다시 듣기" ${lastVoice?'':'hidden'}>${icon('play')}</button>`}${state.route==='hub'?shellChipHtml(state.shells)+rewardSlotsHtml(state.mapHits):''}<button class="icon-button" data-action="sound" aria-label="${silent?'소리 켜기':'소리 끄기'}" aria-pressed="${silent}">${icon(silent?'mute':'sound')}</button><button class="icon-button" data-action="settings" aria-label="설정">${icon('settings')}</button></div></header>`;}
async function render(){
  if(state.route!=='s4d')closeWalk?.();
  cleanupActivityFlow?.();cleanupActivityFlow=null;
  closeResidentScene?.();closeResidentScene=null;
  if(state.route==='s4b'&&app.classList.contains('route-s4b'))local.tideWipe=app.querySelector('[data-compare]')?.value??local.tideWipe;
  const focused=document.activeElement?.closest('[data-action],[data-field]');const focusSelector=focused?.dataset.action?`[data-action="${CSS.escape(focused.dataset.action)}"][data-value="${CSS.escape(focused.dataset.value??'')}"]${focused.dataset.field?`[data-field="${CSS.escape(focused.dataset.field)}"]`:''}`:focused?.dataset.field?`[data-field="${CSS.escape(focused.dataset.field)}"]`:null;
  cleanupInteractions?.();cleanupInteractions=null;cleanupChallenges?.();cleanupChallenges=null;controller?.dispose();controller=null;const ticket=++epoch;const r=state.route,m=/^s([1-5])([abcd])$/.exec(r);
  if(r==='link')restoreLinkDraft();
  audioPlayer.music(r==='ending'||r==='certificate'?'final':'main');
  let content=r==='home'?home(state):r==='hub'?hub(state):m?learning(state,+m[1],m[2],{areaReveal:local.areaReveal,areaCheck:local.areaCheck,traceGuess:local.traceGuess,featureMissed:local.featureMissed,coastMissed:local.coastMissed,flatLock:local.flatLock,flatLooks:local.flatLooks,coastLock:local.coastLock,traceLock:local.traceLock,labLock:local.labLock,predict:predictAsk(state),predicted:m[1]==='4'?predictionRecall(state,4):null}):r==='report'?report(state):r==='link'?link(state,{caseIndex:state.finalDraft.caseIndex,linkStage:state.finalDraft.stage,linkReason:state.finalDraft.reason,linkLock:local.linkLocks?.has(state.finalDraft.caseIndex)}):r==='ending'?ending(state):certificate(state);
  const bg=r==='home'?'home':m?chapters[+m[1]-1].asset:r==='ending'?'ending':'terrace';
  document.body.classList.toggle('title-font',r==='home');
  app.className=`app route-${r}`;app.style.setProperty('--scene',`url("${asset(bg)}")`);
  const teacher=teacherNav(r);app.classList.toggle('has-teacher-nav',!!teacher);
  app.innerHTML=`${header()}${warning?`<div class="storage-warning" role="alert">${esc(warning)}</div>`:''}${state.settings.unlockAll?'<div class="admin-label">교사 미리보기 · 체험 내용은 저장되지 않아요</div>':''}<main id="main">${content}</main>${teacher}<span class="orientation-hint">가로로 돌리면 탐사 화면을 더 넓게 볼 수 있어.</span>`;
  if(r==='certificate')mountCertificateWax(app.querySelector('.cert-paper'),{label:'푸른행성\n탐사 인증',onImpact:()=>audioPlayer.effect('map-hit-2')});
  app.querySelectorAll('.learning [data-note]').forEach(note=>app.querySelector('.moa-bubble')?.append(note));
  if(r==='s4b'&&local.tideWipe!==undefined){app.querySelector('[data-compare]').value=local.tideWipe;app.querySelector('.tide-wipe').style.setProperty('--wipe',`${local.tideWipe}%`);}
  cleanupChallenges=mountChallenges(app,context());
  cleanupInteractions=mountInteractions(app,context());
  cleanupActivityFlow=mountActivityFlow(app,context());
  syncLinkGuidance();
  document.querySelector('h1')?.setAttribute('tabindex','-1');
  if(focusSelector)document.querySelector(focusSelector)?.focus({preventScroll:true});
  if(r!==voiceRoute){voiceRoute=r;const next=chapters.find(c=>!state.completed.includes(c.id));const entry=r==='home'?['title-bubble']:r==='hub'?(state.completed.length?(next?[`goal-${next.id}`]:[]):['hub-first','goal-1']):r==='ending'&&!state.settings.unlockAll&&allLinked(state)?['ending-jjang']:[];if(!userActed){pendingEntry=entry.length?{route:r,ids:[...entry]}:null;entry.length=0;}else pendingEntry=null;const opened=r==='hub'&&newlyOpenedPlaces().length>0;if(opened)audioPlayer.opened();if(entry.length){if(opened)setTimeout(()=>{if(state.route===r&&!voice.playing&&!document.querySelector('dialog[open]'))speak(entry);},OPEN_CUE_MS);else speak(entry);}}
  if(r==='hub'){
    const wrap=app.querySelector('.map-wrap'),next=chapters.find(c=>!state.completed.includes(c.id)&&canAccess(state,`s${c.id}a`));
    const status=document.createElement('section');status.className='hub-load-status';status.setAttribute('role','status');
    status.textContent='탐사 지도를 준비하고 있어…';wrap.append(status);
    let timeout;
    try{
      const {mountHub}=await Promise.race([
        import('./hub.js'),
        new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('map timeout')),10000);})
      ]);
      if(ticket!==epoch)return;
      controller=mountHub(wrap.querySelector('#hub-map'),state,id=>navigate(`s${id}a`),save,{encounterTone:(kind,n)=>sound(mapCues[kind==='victory'&&rewardCardPending()?'exit':kind]?.(n)??'click'),encounterSay:villainSay,encounterTalking:otherTalking,encounterSpeaking:()=>villainLine(voice.playing),encounterHold:rewardCardPending,encounterSave:(before,patch)=>awardRewardCards(before,patch,()=>state.mapHits,()=>state.route==='hub',()=>villainLine(voice.playing)),cue:name=>sound(name),footstep:()=>audioPlayer.step('map'),footstepStop:()=>audioPlayer.stopStep()});
      status.remove();
    }catch{
      if(ticket!==epoch)return;
      status.textContent='탐사 지도를 불러오지 못했어. 기록은 그대로야.';
      const retry=document.createElement('button');retry.className='btn';retry.textContent='다시 열기';retry.onclick=()=>location.reload();status.append(retry);
      if(next){const start=document.createElement('button');start.className='btn primary';start.textContent=next.id===1?'첫 관찰 시작':'다음 관찰 시작';start.onclick=()=>navigate(`s${next.id}a`);status.append(start);}
    }finally{clearTimeout(timeout);}
  }
  if(r==='s5a')for(const c of creatures)for(const name of [`trace-${c.id}`,c.id])new Image().src=asset(`illustrations/${name}`);
  if(r==='s1a'){
    const el=app.querySelector('#globe'),stage=el.parentElement;
    const mode=stage.querySelector('#globe-mode');
    try{
      const {mountGlobe}=await import('./globe.js');
      if(ticket!==epoch)return;
      const globe=await mountGlobe(el,{
        flat:state.settings.flatGlobe,
        atmosphere:state.drafts[1].atmosphere,
        onReady:(text,source)=>{mode.textContent=text;stage.dataset.mode='globe';stage.dataset.model=source;},
        onExplore:()=>closeEarthCard(),
        onLayout:()=>placeEarthCard(stage),
      });
      if(ticket!==epoch){globe.dispose();return;}
      controller=globe;
    }catch{
      if(ticket!==epoch)return;
      stage.dataset.mode='text';
      mode.textContent='텍스트 대체 관찰';
      el.hidden=stage.querySelector('.earth-reset').hidden=true;
      stage.querySelector('.earth-text-mode').hidden=false;
      stage.querySelectorAll('.earth-pin').forEach(button=>{
        button.hidden=false;
        const site=sites.find(site=>site.id===button.dataset.value);
        button.querySelector('span').textContent=button.classList.contains('collected')?`✓ ${site.name}`:site.name;
      });
    }
    if(local.earthCard==='atmosphere')showEarthCard('atmosphere');
    else if(local.earthCard){
      controller?.focus(local.earthCard);
      showEarthCard(local.earthCard);
    }
  }
}
function earthTrigger(stage,id){
  return id==='atmosphere'?stage.querySelector('.earth-atmosphere'):stage.querySelector(`[data-action="site"][data-value="${id}"]`);
}
function placeEarthCard(stage){
  const card=stage.querySelector('#site-detail');
  if(card.hidden||!local.earthCard)return;
  const anchor=earthTrigger(stage,local.earthCard);
  if(anchor.hidden)return;
  const margin=12,stageRect=stage.getBoundingClientRect(),pin=anchor.getBoundingClientRect();
  const x=pin.left-stageRect.left+pin.width/2,y=pin.top-stageRect.top+pin.height/2;
  const toolsTop=stage.querySelector('.earth-tools').getBoundingClientRect().top-stageRect.top;
  const cardBottom=toolsTop-margin;
  // 넓은 화면에서는 커진 카드가 왼쪽 위 진행 표시(HUD)를 덮지 않게 그 아래부터 놓는다.
  const cardTop=stage.clientWidth<640?margin:stage.querySelector('.earth-hud').getBoundingClientRect().bottom-stageRect.top+margin;
  card.style.maxHeight=`${Math.max(0,cardBottom-cardTop)}px`;
  const width=card.offsetWidth,height=card.offsetHeight;
  const stageWidth=stage.clientWidth,stageHeight=stage.clientHeight;
  const leftEdge=(stageWidth-Math.min(stageWidth,stageHeight)*.92)/2;
  const rightSide=x>=stageWidth/2;
  let left,top;
  if(stageWidth<640){
    left=(stageWidth-width)/2;
    top=y>stageHeight/2?margin+44:stageHeight-height-62;
  }else{
    if(leftEdge>=width+margin){
      left=rightSide?stageWidth-leftEdge+margin:leftEdge-width-margin;
    }else{
      left=rightSide?x+pin.width/2+margin:x-pin.width/2-width-margin;
    }
    top=y-height/2;
  }
  card.style.left=`${Math.max(margin,Math.min(stageWidth-width-margin,left))}px`;
  card.style.top=`${Math.max(cardTop,Math.min(cardBottom-height,top))}px`;
  const bounds=card.getBoundingClientRect();
  for(const marker of stage.querySelectorAll('.earth-pin,.earth-atmosphere')){
    const rect=marker.getBoundingClientRect();
    const centerX=rect.left+rect.width/2,centerY=rect.top+rect.height/2;
    const covered=!marker.hidden&&centerX>=bounds.left&&centerX<=bounds.right&&centerY>=bounds.top&&centerY<=bounds.bottom;
    marker.classList.toggle('behind-earth-card',covered);
  }
}
const atmosphereCard={
  id:'atmosphere',name:'지구를 둘러싼 대기',picture:'육지와 바다 위로 공기층이 이어지는 그림',
  detail:'지구를 둘러싼 공기를 대기라고 해요. 지구 가장자리의 푸른 띠로 그 공기층을 표시했어요.',
};
function showEarthCard(id,keyboard=false){
  const stage=app.querySelector('.earth-observation'),card=stage.querySelector('#site-detail');
  const point=id==='atmosphere'?atmosphereCard:sites.find(item=>item.id===id);
  if(local.earthCard)earthTrigger(stage,local.earthCard).setAttribute('aria-expanded','false');
  local.earthCard=id;
  const trigger=earthTrigger(stage,id);
  trigger.setAttribute('aria-expanded','true');
  card.querySelector('h2').textContent=point.name;
  card.querySelector('p').textContent=point.detail;
  card.querySelector('.earth-picture').setAttribute('aria-label',point.picture);
  card.dataset.picture=id;
  card.hidden=false;
  placeEarthCard(stage);
  if(keyboard)card.querySelector('h2').focus({preventScroll:true});
}
function closeEarthCard(restoreFocus=false){
  const stage=app.querySelector('.earth-observation'),id=local.earthCard;
  if(!stage||!id)return;
  const trigger=earthTrigger(stage,id),card=stage.querySelector('#site-detail');
  const moveFocus=restoreFocus||card.contains(document.activeElement);
  local.earthCard=null;
  trigger.setAttribute('aria-expanded','false');
  card.hidden=true;
  stage.querySelectorAll('.behind-earth-card').forEach(marker=>marker.classList.remove('behind-earth-card'));
  if(moveFocus)(trigger.hidden?stage.querySelector('#globe'):trigger).focus({preventScroll:true});
}
function observeSite(id,keyboard){
  const site=sites.find(item=>item.id===id);
  if(!site)return;
  const stage=app.querySelector('.earth-observation'),button=earthTrigger(stage,id);
  if(button.hidden)controller?.focus(id);
  showEarthCard(id,keyboard);
  if(controller?.validated===false){feedback('지리 자료 확인에 문제가 있어요. 화면을 새로 열어 주세요.');return;}
  const d=state.drafts[1];
  if(d.samples.includes(id))return;
  d.samples.push(id);save();
  button.classList.add('collected');
  button.setAttribute('aria-label',`${site.name}, 관찰함`);
  button.querySelector('span').textContent=stage.dataset.mode==='text'?`✓ ${site.name}`:'✓';
  syncEarthObservation();
  sound('scan');
}
function syncEarthObservation(){
  const progress=earthProgress(state.drafts[1]),stage=app.querySelector('.earth-observation');
  stage.querySelector('[data-earth-sites]').textContent=`${progress.sites}/3`;
  stage.querySelector('[data-earth-air]').textContent=`${progress.air}/1`;
  const compare=app.querySelector('[data-action="go"][data-value="s1b"]');
  compare.disabled=!canAccess(state,'s1b');
  if(!compare.disabled)compare.querySelector('.tab-lock')?.remove();
  app.dispatchEvent(new Event('earth-observation-change'));
}
// 접힌 질문 단계(1·2)에 고를 답이 남아 있으면 그 단계를 다시 펼쳐 보여 준다(✓ 표시만 보고 지나치지 않게).
// 막 눌러 통과 막기(2026-12-12): 빈 곳을 섞어 마구 누르는 동안(3.2초 안에 네 번 넘게, 그중 빈 곳이 두 번 이상)에는 답 고르기·확인을 받지 않는다.
// 누른 시각만 견준다. 기다리게 하는 타이머·벌점은 없고, 조작할 수 있는 곳만 누르면 아무리 빨라도 막지 않는다.
const lastPick={t:-1e9,x:0,y:0};
const mash=[],MASH_WINDOW=3200,MASH_GUARDED=['choose','complete','challenge-answer','challenge-check','challenge-next','challenge-finish','challenge-look','flat-look','link-stage','check-link'];
const MASH_TOUCHABLE='button,a,input,select,textarea,summary,label,canvas,dialog,[data-action],[data-field],[data-order-slot],[data-area-half],.lab-station,.lab-bench,.tide-wipe,.survey-lens,.mudflat-view,.coast-view,.photo-card,.sort-card,.order-card,.link-card,.order-pile,.challenge-observation';
function openWrongStep(n){if(n===5)return flatMiss(app,state.drafts[5]);if(![1,2,4].includes(n))return;const d=state.drafts[n],rise=tideHeight(d.b)>tideHeight(d.a),want=n===1?{conclusion:'sea',areaReason:d.areaReason==='twice'?'twice':'tally'}:n===2?{residue:'sea',reason:'dissolved'}:{direction:rise?'up':'down',flat:rise?'less':'more',concept:rise?'in':'out'};const field=Object.keys(want).find(k=>d[k]!==want[k]);if(field)app.querySelectorAll('.question-step').forEach(el=>{el.open=!!el.querySelector(`[data-field="${field}"]`);});}
function updateField(field,value){const m=/^s([1-5])/.exec(state.route);if(field==='linkReason'){state.finalDraft.reason=+value;save();render();plugLinkSlot('reason');autoLink();return;}if(!m)return;const n=+m[1],d=state.drafts[n],[key,sub]=field.split('.');if(!Object.hasOwn(d,key))return;if(typeof d[key]==='number')value=+value;if(key==='features')sound('click');if(n===2&&key==='prediction')recordPrediction(state,value);else if(sub)d[key][sub]=value;else d[key]=value;save();if(key==='time'||key==='pan'){render();}else if(['fresh','sea','heatFresh','heatSea'].includes(key)){d.prepared=false;d.heated=false;d.seenBefore=false;d.seenAfter=false;d.view='before';save();render();}else if(document.activeElement?.tagName!=='SELECT')render();}
const paragraphs=lines=>lines.map(line=>`<p>${esc(line)}</p>`).join('');
const details=(title,content)=>`<details><summary>${esc(title)}</summary><div class="settings-details-content">${content}</div></details>`;
async function openOptional(load, open, valid = () => true){
  const ticket=epoch;
  const isCurrent=()=>ticket===epoch&&valid();
  try{const module=await load();if(isCurrent())open(module);}
  catch{if(isCurrent())feedback('불러오지 못했어요. 다시 눌러 주세요.');}
}
// 첫 화면에 있던 부리 안내 목소리는 설정의 「안내 목소리 듣기」에서 연다(2026-11-22).
const welcomeGuide=()=>({name:'탐사원 부리',portrait:asset('dialogue/buri'),src:import.meta.env.BASE_URL+'assets/audio/voices/el-welcome.mp3',text:'탐사대에 온 걸 환영해! 육지와 바다의 모습을 관찰하고, 사진과 실험에서 찾은 증거로 지구 탐사 지도를 완성해 보자.',enabled:voiceOn,quiet:value=>{homeGuideTalking=value;if(value){pendingEntry=null;voice.stop();}audioPlayer.quiet(value);}});
async function openWelcomeGuide(){
  closeSettings();
  try{
    const {openNpcScene}=await import('./npc-scene.js');
    if(document.querySelector('dialog[open]'))return;
    closeGuideScene?.();closeGuideScene=openNpcScene({...welcomeGuide(),trigger:document.querySelector('[data-action="settings"]')});
  }catch{feedback('대화를 불러오지 못했어요. 다시 눌러 주세요.');}
}
function resetProgress(){const sounds={muted:state.settings.muted,volume:state.settings.volume,sfxVolume:state.settings.sfxVolume,bgmEnabled:state.settings.bgmEnabled,sfxEnabled:state.settings.sfxEnabled,voiceEnabled:state.settings.voiceEnabled};local={};forgetTries();state=freshState();Object.assign(state.settings,sounds);warning='';if(studentState)state.settings.unlockAll=true;save({reset:true});audioPlayer.sync();}
// 첫 화면 「새로 시작」: 기록이 있을 때만 확인창을 띄우고, 지우면 처음 시작 흐름(인트로 영상 → 지도)을 그대로 탄다.
function confirmRestart(){
  if(document.querySelector('dialog[open]'))return;
  const dialog=document.createElement('dialog');dialog.className='settings-modal restart-dialog';dialog.setAttribute('aria-labelledby','restart-title');
  dialog.innerHTML=`<div class="modal-head"><h2 id="restart-title">기존 탐사 기록을 지우고 새로 시작할까요?</h2></div><div class="settings-body"><p>복구한 기록과 탐사 내용이 이 기기에서 모두 지워져요. 소리 설정은 그대로예요.</p></div><footer class="modal-footer"><button data-restart="cancel">취소</button><button class="danger" data-restart="confirm">기록 지우고 시작</button></footer>`;
  document.body.append(dialog);
  dialog.addEventListener('click',event=>{const choice=event.target.closest('[data-restart]')?.dataset.restart;if(!choice)return;event.stopPropagation();dialog.close(choice);});
  dialog.addEventListener('close',()=>{const ok=dialog.returnValue==='confirm';dialog.remove();if(!ok){document.querySelector('.title-start')?.focus();return;}resetProgress();render();const story=storyBefore(document.querySelector('.title-start'),state.resume);if(story&&playStory(story,{onDone:()=>navigate(state.resume)}))return;navigate(state.resume);},{once:true});
  dialog.showModal();dialog.querySelector('[data-restart="cancel"]').focus();
}
function settings(){
  if(document.querySelector('dialog[open]'))return;
  focusBeforeModal=document.activeElement;
  const overlay=document.createElement('dialog');
  overlay.className='settings-modal settings-panel';overlay.dataset.scienceSettings='';overlay.setAttribute('aria-labelledby','settings-title');
  const audioSwitch=(name,label)=>`<div class="sound-row"><span id="${name}-label">${esc(label)}</span><button type="button" class="sound-toggle" data-action="toggle-setting" data-value="${name}" aria-labelledby="${name}-label" aria-pressed="${state.settings[name]!==false}"><span>${state.settings[name]!==false?copy.sounds.on:copy.sounds.off}</span></button></div>`;
  const volumeSlider=(key,output,label,gate)=>`<label class="volume-label">${esc(label)}<output id="${output}">${Math.round(state.settings[key]*100)}%</output><input aria-label="${esc(label)}" type="range" min="0" max="100" step="5" value="${Math.round(state.settings[key]*100)}" data-setting="${key}" ${state.settings[gate]===false?'disabled':''}></label>`;
  const finalReady=allLinked(state);
  const appContent=copy.appLines.map(([label,text])=>`<p class="settings-app-line"><b>${esc(label)}</b><span>${esc(text)}</span></p>`).join('')+`<p class="settings-signature">${esc(copy.signature)}</p>`;
  const teacherContent=paragraphs(copy.teacherLines)+details(copy.standardTitle,paragraphs([copy.standardIntro,...copy.standards]))+details('학생 성취 요약',`${teacherSummary(studentState??state)}<button class="secondary achv-print" data-action="print-summary">${icon('book')}요약 인쇄 (한 장)</button>`)+details(copy.toolsTitle,`<p>${esc(copy.toolsIntro)}</p><button class="admin-toggle" data-action="toggle-unlock" aria-pressed="${state.settings.unlockAll}">${icon(state.settings.unlockAll?'unlock':'lock')}<span>${esc(state.settings.unlockAll?copy.unlocked:copy.unlock)}</span></button><p>${esc(copy.toolsNote)}</p><label class="switch-row">${esc(copy.flatGlobe)}<input type="checkbox" data-setting="flatGlobe" ${state.settings.flatGlobe?'checked':''}></label><label class="switch-row">${esc(copy.showAutoplay)}<input type="checkbox" data-setting="showAutoplay" ${state.settings.showAutoplay?'checked':''}></label>`);
  const sources=`<p>${esc(copy.sourceIntro)}</p>`+copy.sources.map(([title,text])=>`<p class="settings-source"><b>${esc(title)}</b>${esc(text)}</p>`).join('');
  const credits=paragraphs(copy.creditLines)+details(copy.sourcesTitle,sources)+copy.legal.map(text=>`<p class="legal-copy">${esc(text)}</p>`).join('');
  overlay.innerHTML=`<div class="modal-head"><div><h2 id="settings-title">설정</h2></div></div><div class="settings-body science-settings-body"><section aria-label="소리" class="science-settings-audio">${audioSwitch('bgmEnabled',copy.sounds.bgm)}${volumeSlider('volume','music-volume-output',copy.sounds.volume,'bgmEnabled')}${audioSwitch('sfxEnabled',copy.sounds.sfx)}${volumeSlider('sfxVolume','sfx-volume-output',copy.sounds.sfxVolume,'sfxEnabled')}${audioSwitch('voiceEnabled',copy.sounds.voice)}</section><div class="settings-replays science-settings-actions"><button class="secondary" data-action="replay-story">${icon('play')}${esc(copy.replay)}</button><button class="secondary" data-action="story-video" data-value="intro">${icon('play')}인트로 영상 보기</button><button class="secondary" data-action="guide-voice">${icon('sound')}안내 목소리 듣기<small class="ai-voice-tag">AI 생성 음성</small></button>${finalReady?`<button class="secondary" data-action="story-video" data-value="finale">${icon('play')}파이널 영상 보기</button>`:''}${finalReady?`<button data-action="settings-go" data-value="ending">${icon('star')}${esc(copy.endingReplay)}</button>`:''}<button data-action="settings-go" data-value="certificate" ${!finalReady?'disabled':''}>${icon(finalReady?'award':'lock')}${esc(copy.certificate)}</button>${!finalReady?`<p class="settings-locked">${esc(copy.finalLocked)}</p>`:''}</div>${['hub','home'].includes(state.route)&&lastVoice?`<button class="secondary" data-action="voice-replay">${icon('play')}대사 다시 듣기</button>`:''}${state.resume!=='hub'&&state.route!=='hub'?`<button class="secondary settings-map" data-action="settings-map">${icon('map')}탐사 지도 보기</button>`:''}${details(copy.appTitle,appContent)}${details(copy.studentTitle,paragraphs([...copy.studentLines,'탐사 지도에서 악당 부표에게 다가가 동그란 공격 버튼이나 스페이스바를 눌러 공격해요.']))}${details(copy.teacherTitle,teacherContent)}${details(copy.copyrightTitle,credits)}<section id="reset-confirm" hidden aria-labelledby="reset-title"><h3 id="reset-title">${esc(copy.resetTitle)}</h3><p>${esc(copy.resetDescription)}</p><div class="reset-actions"><button data-action="reset-cancel">${esc(copy.resetCancel)}</button><button data-action="reset-confirm" class="danger">${esc(copy.resetConfirm)}</button></div></section></div><footer class="modal-footer science-settings-footer"><button class="text-button" data-action="reset-ask">${icon('reset')}${esc(copy.reset)}</button><span class="settings-record-count">복구한 기록 ${state.completed.length} / 5</span><button class="primary" data-action="close-settings">${esc(copy.close)}</button></footer>`;
  document.body.append(overlay);overlay.showModal();
  overlay.querySelector('[data-action="close-settings"]').focus();
  overlay.addEventListener('close',()=>{overlay.remove();render();if(!document.querySelector('dialog[open]'))(focusBeforeModal?.isConnected?focusBeforeModal:document.querySelector('[data-action="settings"]'))?.focus();},{once:true});
}
// 학생 성취 요약 인쇄(2026-12-01): 요약만 담은 종이를 잠깐 붙여 인쇄하고, 인쇄 창이 닫히면 뗀다.
function printSummary(){document.querySelector('#print-summary')?.remove();const sheet=document.createElement('section');sheet.id='print-summary';sheet.innerHTML=`<h2>푸른행성 조사본부 · 학생 성취 요약</h2>${teacherSummary(studentState??state)}<p class="achv-date">${new Date().toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul'})}</p>`;document.body.append(sheet);document.body.classList.add('print-summary');addEventListener('afterprint',()=>{sheet.remove();document.body.classList.remove('print-summary');},{once:true});window.print();}
function closeSettings(){document.querySelector('.settings-panel')?.close();}
// 저장 기록이 없는 첫 「탐사 시작하기」는 인트로, 다섯 기록을 처음 다 연결하고 엔딩으로 넘어가는 순간은 파이널 영상을 먼저 보여 준다(2026-11-21).
function storyBefore(button,value){
  const started=state.completed.length||aReady(state,1)||state.drafts[1].samples.length;
  if(button.classList.contains('title-start')&&!started&&!state.storyVideos?.intro)return 'intro';
  if(value==='ending'&&state.route!=='ending'&&!state.settings.unlockAll&&allLinked(state)&&!state.storyVideos?.finale)return 'finale';
  return null;
}
// 영상 소리 트랙은 대사뿐이다: 목소리가 꺼져 있으면 음소거(자막은 영상 안에 남음).
// 영상이 열려 있는 동안 인트로는 메인 테마, 파이널은 파이널 곡이 대사 아래로 깔린다(2026-12-16 사용자 지시, audio.js DUCK). 닫으면 그 화면의 곡을 0.25초에 걸쳐 다시 올린다.
function playStory(kind,{closeLabel,onDone,focus}={}){
  const audible=voiceOn();
  const opened=()=>{voice.stop();audioPlayer.video(true);audioPlayer.music(kind==='finale'?'final':'main');if(state.storyVideos&&!state.storyVideos[kind]){state.storyVideos[kind]=true;save();}};
  const closed=()=>{
    audioPlayer.video(false);
    if(onDone){onDone();return;}
    audioPlayer.music(['ending','certificate'].includes(state.route)?'final':'main');
    if(!document.querySelector('dialog[open]'))document.querySelector(focus)?.focus();
  };
  return openStoryVideo(kind,{muted:!audible,closeLabel,onOpen:opened,onDone:closed});
}
function showStory(){
  const dialog=document.createElement('dialog');dialog.className='settings-modal story-dialog';dialog.setAttribute('aria-labelledby','story-title');
  dialog.innerHTML=`<div class="modal-head"><h2 id="story-title">${esc(copy.storyTitle)}</h2><button class="icon-button" data-action="close-story" aria-label="이야기 닫기">${icon('close')}</button></div><div class="settings-body"><div class="story-friends" aria-hidden="true">${character('buri')}${character('jjang')}</div>${paragraphs(copy.storyLines)}</div><footer class="modal-footer"><span></span><button class="primary" data-action="close-story">${esc(copy.close)}</button></footer>`;
  document.body.append(dialog);dialog.showModal();speak(['story-1','story-2','story-3','story-4'],{replayHost:dialog.querySelector('.modal-footer')});dialog.addEventListener('close',()=>{voice.stop();dialog.remove();document.querySelector('[data-action="settings"]')?.focus();},{once:true});
}
function syncSettingControls(){
  for(const key of ['bgmEnabled','sfxEnabled','voiceEnabled']){
    const control=document.querySelector(`[data-action="toggle-setting"][data-value="${key}"]`);if(!control)continue;
    control.setAttribute('aria-pressed',String(state.settings[key]!==false));control.querySelector('span').textContent=state.settings[key]!==false?copy.sounds.on:copy.sounds.off;
  }
  for(const [key,gate,id] of [['volume','bgmEnabled','music-volume-output'],['sfxVolume','sfxEnabled','sfx-volume-output']]){
    const slider=document.querySelector(`[data-setting="${key}"]`);if(slider)slider.disabled=state.settings[gate]===false;
    const output=document.querySelector('#'+id);if(output)output.textContent=`${Math.round(state.settings[key]*100)}%`;
  }
  audioPlayer.sync();
}
// Teacher preview: with every stage unlocked, screens can be skimmed without
// solving them. Movement never completes a stage or writes evidence.
function teacherTargets(r){
  const i=routes.indexOf(r);if(!state.settings.unlockAll||i<2)return null;
  const m=/^s([1-5])/.exec(r),n=m?+m[1]:0;
  return{left:routes[i-1],right:routes[i+1]??null,up:n?(n>1?`s${n-1}a`:'hub'):i>2?'s5a':null,down:n?(n<5?`s${n+1}a`:'report'):routes[i+1]??null};
}
function teacherNav(r){
  const t=teacherTargets(r);if(!t)return '';
  const pad=[['up','↑','이전 스테이지'],['left','←','이전 화면'],['down','↓','다음 스테이지'],['right','→','다음 화면']].map(([dir,arrow,label])=>`<button class="teacher-key" data-action="go" data-value="${t[dir]??''}" data-teacher-key="${dir}" aria-label="${label}${t[dir]?`: ${esc(routeName(t[dir]))}`:''}" title="${label}" ${t[dir]?'':'disabled'}>${arrow}</button>`).join('');
  const skip=t.down?`<button class="teacher-skip" data-action="go" data-value="${t.down}"><span><small>다음 스테이지로 바로 가기</small>${esc(routeName(t.down))}</span>${icon('arrow')}</button>`:'';
  const controls=`<div class="teacher-pad"><div class="teacher-keys">${pad}</div><p><b>교사용 이동</b>키보드 방향키도 돼요<br>← → 화면 · ↑ ↓ 스테이지</p></div>${skip}`;
  return /^s[1-5][abcd]$/.test(r)?`<details class="teacher-nav"><summary>교사 이동</summary><nav aria-label="교사용 빠른 이동">${controls}</nav></details>`:`<nav class="teacher-nav" aria-label="교사용 빠른 이동">${controls}</nav>`;
}
document.addEventListener('keydown',e=>{
  const dir={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[e.key],t=dir&&teacherTargets(state.route);
  if(!t||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||document.querySelector('dialog[open]')||e.target.closest?.('input,select,textarea,[contenteditable="true"],[role="slider"],canvas'))return;
  e.preventDefault();if(t[dir]){tone();navigate(t[dir]);}
});
document.addEventListener('toggle', event => {
  const details = event.target;
  if (!details.matches?.('.moa-hint')) return;
  const route = /^s([1-5])([abcd])$/.exec(state.route);
  if (!route) return;
  const chapter = Number(route[1]);
  const text = details.querySelector('.moa-bubble p')?.textContent || '';
  const clue = state.route === 's1a' ? 'hint-1a' : voiceIdOf(text);
  const ids = [clue, state.completed.includes(chapter) ? `concept-summary-${chapter}` : null].filter(Boolean);
  if (!details.open) {
    if (ids.includes(lastVoice?.[0])) voice.stop();
    return;
  }
  sound('hint');
  if (ids.length) speak(ids);
}, true);
// 탐사 지도: 모아 안내·주민 말풍선 글과 같은 대사를 읽는다(지도 코드가 띄운 글을 그대로 찾아 읽음).
document.addEventListener('click',e=>{
  const trigger=e.target.closest?.('[data-hub-guide],[data-hub-resident]');
  if(!trigger)return;
  queueMicrotask(async()=>{
    if(state.route!=='hub'||!trigger.isConnected)return;
    const box=document.querySelector('#arrival');
    const text=box?.classList.contains('is-visible')?box.textContent.replace(/^[^:]{1,6}: /,''):'';
    const who=trigger.matches('[data-hub-guide]')?'moa':trigger.dataset.hubResident;
    const id=who==='moa'?'hub-guide-'+(chapters.find(ch=>!state.completed.includes(ch.id))?.id??'done'):voiceIdOf(text);
    if(id&&['moa','jjang','crab'].includes(who)){
      const base=import.meta.env.BASE_URL;
      const names={moa:'수달 모아',jjang:'갯벌 길잡이 짱이',crab:'갯벌의 게 친구'};
      let openNpcScene;
      try{({openNpcScene}=await import('./npc-scene.js'));}catch{if(trigger.isConnected)speak(id);return;}
      if(state.route!=='hub'||!trigger.isConnected)return;
      closeResidentScene?.();voice.stop();
      closeResidentScene=openNpcScene({
        name:names[who],portrait:asset('dialogue/'+who),
        src:base+'assets/audio/voices/el-'+id+'.mp3',text:VOICE_TEXT[id],trigger,
        enabled:voiceOn,quiet:v=>audioPlayer.quiet(v)
      });
    }else if(id)speak(id);else voice.stop();
  });
});
// 손바닥이나 다른 손가락이 화면에 닿아 있으면 브라우저는 그다음 손가락(isPrimary=false)에 click을 만들지 않는다(12-26).
// 그 손가락으로 단추를 톡 누르면(14px 안) 뗄 때 게임이 그 단추에 click을 보내고, 브라우저가 뒤늦게 보내는 click은 0.35초만 버린다.
// 누르는 순간 스스로 처리하는 것(끌기·다이얼·해 끌기 등 pointerdown을 막거나 멈추는 것)과 마우스는 그대로 둔다.
// 0.7초 넘게 닿아 있던 것은 톡 누른 게 아니라 단추 위에 놓인 손바닥이라 보내지 않는다(12·15번과 같은 기준).
const palmTaps=new Map();let palmPressed=null;
document.addEventListener('pointerdown',e=>{if(e.isPrimary===false&&e.pointerType!=='mouse'&&!e.defaultPrevented)palmTaps.set(e.pointerId,{x:e.clientX,y:e.clientY,t:e.timeStamp,el:e.target.closest?.('button,[data-action],summary,a[href],label,[role="button"]')});});
document.addEventListener('pointercancel',e=>palmTaps.delete(e.pointerId));
document.addEventListener('pointerup',e=>{
  const tap=palmTaps.get(e.pointerId);palmTaps.delete(e.pointerId);
  if(!tap?.el||e.defaultPrevented||!tap.el.isConnected||tap.el.disabled||e.timeStamp-tap.t>700||Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>14)return;
  const click=new MouseEvent('click',{bubbles:true,cancelable:true,view:window,detail:1,clientX:e.clientX,clientY:e.clientY});
  palmPressed={el:tap.el,at:performance.now(),x:e.clientX,y:e.clientY,click};tap.el.dispatchEvent(click);
});
// 단추가 눌리고 화면이 다시 그려졌으면 늦게 온 click은 새 단추에 떨어지니, 그때는 같은 자리(20px 안)로 본다.
document.addEventListener('click',e=>{const p=palmPressed;if(e.isTrusted&&p&&performance.now()-p.at<350&&(p.el.contains(e.target)||!p.el.isConnected&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<=20)){e.preventDefault();e.stopImmediatePropagation();}},true);
// 도움말 말풍선이 카드·되돌리기 버튼을 덮어도 막히지 않게, 말풍선 글이나 다른 곳을 누르면 접는다.
document.addEventListener('pointerdown',e=>{for(const hint of document.querySelectorAll('.moa-hint[open]'))if(!hint.querySelector('summary').contains(e.target)&&!e.target.closest?.('.moa-bubble button'))hint.open=false;},true);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&state.route==='s1a'&&local.earthCard&&!document.querySelector('dialog[open]')){
    e.preventDefault();closeEarthCard(true);
  }
});
document.addEventListener('input',e=>{const key=e.target.dataset.setting;if(!['volume','sfxVolume'].includes(key))return;state.settings[key]=Number(e.target.value)/100;syncSettingControls();});
document.addEventListener('change',e=>{
  const field=e.target.dataset.field;if(field)updateField(field,e.target.value);
  const setting=e.target.dataset.setting;if(!['volume','sfxVolume','flatGlobe','showAutoplay'].includes(setting))return;
  state.settings[setting]=e.target.type==='checkbox'?e.target.checked:Number(e.target.value)/100;save();syncSettingControls();
});
document.addEventListener('click',async e=>{
  audioPlayer.start();
  const now=performance.now();while(mash.length&&now-mash[0].t>MASH_WINDOW)mash.shift();mash.push({t:now,stray:!e.target.closest(MASH_TOUCHABLE)});
  const note=e.target.closest('[data-note]');
  if(note){sound('page');const dialog=document.createElement('dialog');dialog.className='settings-modal activity-note';dialog.setAttribute('aria-label','더 알아보기');dialog.innerHTML=`<div class="modal-head"><h2>더 알아보기</h2><button class="icon-button" aria-label="닫기">${icon('close')}</button></div><div class="settings-body"><p>${esc(note.dataset.note)}</p></div>`;dialog.querySelector('button').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{dialog.remove();note.focus();},{once:true});document.body.append(dialog);dialog.showModal();return;}
  const button=e.target.closest('[data-action]');if(!button||button.disabled)return;const action=button.dataset.action,value=button.dataset.value;const match=/^s([1-5])/.exec(state.route),n=match?+match[1]:0,d=state.drafts[n];
  if(MASH_GUARDED.includes(action)&&mash.length>3&&mash.filter(tap=>tap.stray).length>1){feedback('천천히 하나씩 눌러요.');return;}
  // 두 번 두드림: 둘째 탭이 그 자리에 새로 온 다음 물음의 보기·예상을 고르지 않게 한다(손가락·마우스로 누른 것만. 키보드와 자동 시범은 그대로).
  if((e.isTrusted||e===palmPressed?.click)&&e.detail&&['choose','predict'].includes(action)){const again=sameSpotAgain(lastPick,now,e.clientX,e.clientY);Object.assign(lastPick,{t:now,x:e.clientX,y:e.clientY});if(again)return;}
  if(['challenge-pick','challenge-task','case','tide-save','marker','link-stage','flat-look'].includes(action))sound(action==='tide-save'?'camera':action==='challenge-pick'?'pickup':'click');
  if(action==='go'||action==='home'){tone();const story=action==='go'?storyBefore(button,value):null;if(story&&playStory(story,{onDone:()=>navigate(value)}))return;navigate(action==='home'?'home':value);return;}
  if(action==='story-video'){const back=button.closest('.settings-panel')?'[data-action="settings"]':`[data-action="story-video"][data-value="${value}"]`;closeSettings();playStory(value,{closeLabel:'닫기',focus:back});return;}
  if(action==='back'){previous();return;}
  if(action==='sound'){const enable=allSoundOff();if(!enable)voice.stop();state.settings.muted=!enable;state.settings.bgmEnabled=enable;state.settings.sfxEnabled=enable;state.settings.voiceEnabled=enable;save();audioPlayer.sync();render();if(enable)tone();return;}
  if(action==='settings'){await openOptional(loadSettings,settings,()=>button.isConnected);return;}
  if(action==='toggle-setting'){if(!['bgmEnabled','sfxEnabled','voiceEnabled'].includes(value))return;state.settings[value]=state.settings[value]===false;if(value==='voiceEnabled'&&state.settings.voiceEnabled===false)voice.stop();state.settings.muted=false;save();syncSettingControls();return;}
  if(action==='toggle-unlock'){local={};forgetTries();if(studentState){state=studentState;studentState=null;}else{studentState=state;state=previewState(studentState);}save();button.setAttribute('aria-pressed',String(state.settings.unlockAll));button.innerHTML=`${icon(state.settings.unlockAll?'unlock':'lock')}<span>${esc(state.settings.unlockAll?copy.unlocked:copy.unlock)}</span>`;if(!canAccess(state,state.route)){state.route='hub';state.resume='hub';save();window.history.replaceState({route:'hub'},'','#hub');}window.history.replaceState({route:state.route},'','#'+state.route);audioPlayer.sync();return;}
  if(action==='view-record'){sound('page');const dialog=document.createElement('dialog');dialog.className='settings-modal record-modal';dialog.setAttribute('aria-label',chapters[+value-1].evidence);dialog.innerHTML=`<div class="modal-head"><h2>${chapters[+value-1].evidence}</h2><button data-action="close-record" class="icon-button" aria-label="기록 닫기">${icon('close')}</button></div><div class="settings-body">${recordDetail(state,+value)}</div>`;document.body.append(dialog);dialog.showModal();dialog.querySelector('button').setAttribute('aria-label','기록 닫기');dialog.addEventListener('close',()=>{dialog.remove();button.focus();});return;}
  if(action==='close-record'){document.querySelector('.record-modal')?.close();return;}
  if(action==='close-settings'){closeSettings();return;}
  if(action==='replay-story'){closeSettings();showStory();return;}
  if(action==='close-story'){document.querySelector('.story-dialog')?.close();return;}
  if(action==='settings-go'){if(!allLinked(state))return;closeSettings();navigate(value);return;}
  if(action==='reset-ask'){const confirmation=document.querySelector('#reset-confirm');confirmation.hidden=false;confirmation.scrollIntoView({block:'nearest'});confirmation.querySelector('[data-action="reset-cancel"]').focus();return;}
  if(action==='reset-cancel'){document.querySelector('#reset-confirm').hidden=true;document.querySelector('[data-action="reset-ask"]').focus();return;}
  if(action==='reset-confirm'){resetProgress();closeSettings();navigate('home');return;}
  if(action==='restart'){tone();confirmRestart();return;}
  if(action==='guide-voice'){openWelcomeGuide();return;}
  if(action==='settings-map'){closeSettings();navigate('hub');return;}
  if(n===4&&['next','complete'].includes(action)&&!tideIntervalDirection(d.a,d.b)){
    feedback('「1. 관찰」에서 물이 높아지기만 하거나 낮아지기만 하는 두 순간을 다시 골라요.');return;
  }
  if(handleChallenge({...context(),action,value,button,event:e}))return;
  if(action==='concept'){voice.stop();playConcept(+value);return;}
  if(action==='voice-replay'){if(lastVoice)voice.play(lastVoice);return;}
  if(action==='travel'){controller?.travel?.(+value-1);return;}
  if(action==='enter'){navigate(`s${value}a`);return;}
  if(action==='choose'){
    // 4장 비교: 기둥과 바위를 직접 견준 뒤에만 답을 고를 수 있다(막 눌러 통과 막기, 2026-12-12). 기다리는 시간·벌점은 없다.
    if(state.route==='s4b'&&d.markers.length<2){feedback(stageGuide(state)[0]);return;}
    // 3장 비교: 사진 특징은 고르는 즉시 맞고 틀림을 알려 준다(틀리면 그 보기와 사진만 흔들고 단계별 도움, 맞으면 쪽지가 살짝 튄다).
    const field=button.dataset.field,coast=state.route==='s3b'&&field.startsWith('features.')&&value,miss=coast?coastMiss(local,field,value):0;
    // 막기(2026-12-26): 3장 특징이 틀리면 그 사진을, 2장 「무엇을 같게」가 틀리면 가열 전·후 그림을 다시 눌러 볼 때까지 보기를 잠근다(저장 안 함).
    if(miss)local.coastLock=field.slice('features.'.length);
    if(state.route==='s2b'&&field==='fix'&&value!==labDiff(d))local.labLock=[];
    updateField(field,value);
    // 2장 다르게 끓인 뒤: 맞출 것을 바르게 고르면 기록에 남기고 준비 화면으로 보낸다. 틀리면 견줄 곳만 말한다.
    if(state.route==='s2b'&&field==='fix'){const k=labDiff(d);if(value===k){d.tried=k;save();}feedback(value===k?'좋아요. 준비 화면에서 고른 조건을 같게 맞추고 다시 가열해요.':LAB_LOOK[k],value===k);tone();return;}
    if(miss){local.lockHelp=stageMistake(state,3,miss);feedback('빛나는 사진을 눌러 다시 봐요.');coastNudge(app,`[data-field="${field}"][data-value="${value}"],.photo-card.is-focus .photo-image`,'is-wrong');}
    else if(coast){tone(660);coastNudge(app,`.feature-chip[data-field="${field}"]`,'is-pop');}
    else tone();
    return;
  }
  // 1장 비교: 다시 볼 곳 테두리는 다음 「설명 확인」까지 그대로 둔다(누른 칸에서 지우면 그 칸이 틀린 칸이었다고 알려 주게 된다, 2026-12-26).
  if(action==='area-cell'){const cells=state.drafts[1].cells,i=cells.indexOf(value);if(i<0)cells.push(value);else cells.splice(i,1);save();render();sound('paint');return;}
  if(action==='site'){observeSite(value,e.isTrusted&&e.detail===0);return;}
  if(action==='earth-close'){closeEarthCard(true);return;}
  if(action==='earth-reset'){sound('click');closeEarthCard();controller?.home();return;}
  if(action==='atmosphere'){
    if(!d.atmosphere){
      d.atmosphere=true;save();controller?.setAtmosphere();
      button.textContent='✓ 대기 관찰함';
      syncEarthObservation();
      sound('scan');
    }
    showEarthCard('atmosphere',e.isTrusted&&e.detail===0);
    return;
  }
  if(action==='next'){
    if(n===2)d.prepared=Boolean(d.prediction);
    // 안내 줄(#hint)은 활동 안내(stageGuide)와 같이 존댓말로 말한다(2026-12-25, 한 줄에 「~해 줘」와 「~해요」가 섞이지 않게).
    if(!aReady(state,n)){const hints=['세 곳 이상에서 육지와 바다를 모두 관찰하고, 대기도 관찰해요.','가열하면 무엇이 남을지 예상을 골라요.','네 가지 지형을 모두 촬영해요.','A보다 나중 시각을 B에 저장해요. 물 높이가 서로 달라야 비교할 수 있어요.','세 생물마다 그림에서 보이는 특징을 골라 도감에 기록해요.'];feedback(hints[n-1]);return;}save();sound('ding');navigate(`s${n}b`);return;
  }
  if(action==='heat'){startActivityHeating();return;}
  if(action==='experiment-view'){sound('click');if(value==='before')d.seenBefore=true;else d.seenAfter=true;d.view=value;if(local.labLock&&!local.labLock.includes(value)){local.labLock=[...local.labLock,value];if(local.labLock.length>=2){local.labLock=null;if(d.residue!=='sea')d.residue='';if(d.reason!=='dissolved')d.reason='';const k=labDiff(d);if(k&&d.fix!==k)d.fix='';}}save();render();return;}
  if(action==='target'){const terrain=terrains.find(t=>t.id===value);if(!terrain)return;d.target=value;const fresh=!d.photos.includes(value);if(fresh)d.photos.push(value);save();render();if(fresh){feedback(d.photos.length===4?stageGuide(state)[0]:`${terrain.name} 촬영 완료 · ${d.photos.length} / 4`,true);sound('camera');playShutter(app,value);}else coastNudge(app,`.photo-slots [data-photo="${value}"]`,'is-bumped');return;}
  // 3장 비교 특징 맞춰 찍기(2026-12-25): 틀이 특징에 맞으면 그 자리가 핀으로 저장되고, 어긋나면 막지 않고 다시 볼 곳만 말한다.
  if(action==='coast-look'){if(local.coastLock!==value)return;local.coastLock=null;sound('click');render();if(local.lockHelp)feedback(local.lockHelp);coastNudge(app,`[data-photo-of="${value}"]`,'is-look');app.querySelector('.coast-feature-panel .choice:not([disabled])')?.focus({preventScroll:true});return;}
  if(action==='aim-move'){nudgeAim(app,d,value);sound('click');return;}
  if(action==='aim-shot'){const t=terrains.find(t=>t.id===value),p=t&&shootAim(app,d);if(!t)return;if(!p){feedback(t.aim.look);coastNudge(app,'.coast-frame','is-miss');sound('click');return;}d.pins[value]=p;resetAim();save();render();sound('camera');coastNudge(app,`[data-photo-of="${value}"] .photo-pin`,'is-landing');return;}
  if(action==='tide-save'){
    const result=recordTideObservation(state,value,d.time);
    // 마지막 시각(18:00)에 찍은 A는 받아 주되, 그 뒤로 B를 찍을 시각이 없다는 것을 바로 알려 준다.
    if(result==='saved'){save();render();tideShot(app,value);if(value==='a'&&d.a===6){feedback(`A를 18:00에 찍으면 B를 찍을 나중 시각이 없어요. 해를 ${tideShotAt(d)}까지 끌어 A를 다시 찍어요.`);tideMiss(app);}return;}
    const at=tideShotAt(d);
    const messages={
      'choose-a':'A 사진부터 찍어요. 그런 다음 해를 끌어 B 사진을 찍어요.',
      'not-later':`B 사진은 A보다 나중에 찍어요. 해를 ${at}까지 끌어요.`,
      turns:`물이 높아지기만 하거나 낮아지기만 한 순간을 찍어요. 해를 ${at}에 맞춰요.`,
    };
    feedback(messages[result]||'서로 다른 물 높이를 A와 B 사진에 담아요.');tideMiss(app);return;
  }
  if(action==='marker'){const line=app.querySelector('[data-compare]');if(line)line.value=value==='pole'?68:34;if(!d.markers.includes(value))d.markers.push(value);save();render();return;}
  if(action==='creature'){sound('scan');const from=lensRect(app),opened=local.traceLock===value;if(opened)local.traceLock=null;d.selected=value;save();render();lensLand(app,from);if(opened&&local.lockHelp)feedback(local.lockHelp);return;}
  // 흔적을 보고 한 예상은 맞든 틀리든 받아 주고 생물을 보여 준다(저장하지 않음).
  if(action==='predict'){if(setPrediction(state,value)){sound('reveal');render();}return;}
  if(action==='trace-guess'){if(!creatures.some(c=>c.id===value)||!d.selected)return;local.traceGuess={...local.traceGuess,[d.selected]:value};local.guessAt=performance.now();render();lensLand(app,null,'just-revealed');sound('reveal');return;}
  if(action==='observe-feature'){const creature=creatures.find(c=>c.id===button.dataset.creature);if(!creature||d.selected!==creature.id)return;if(performance.now()-(local.guessAt??-1e9)<450)return;const id=creature.id;if(d.features[id]===value&&(value!==creature.feature||d.found.includes(id)))return;d.features[id]=value;if(value!==creature.feature){d.found=d.found.filter(found=>found!==id);state.revised++;const missed=[...(local.featureMissed?.[id]??[]),value];local.featureMissed={...local.featureMissed,[id]:missed};local.traceLock=id;local.lockHelp=featureMistake(id,missed.length);noteMiss(state,'5a',missed.length);save();render();feedback('돋보기를 눌러 흔적을 다시 봐요.');return;}if(!d.found.includes(id))d.found.push(id);save();render();lensLand(app,null,'just-recorded');feedback(d.found.length===3?`${creature.name}까지 세 생물을 모두 도감에 적었어!`:`${creature.name}: ${creature.feature}. 도감에 적고 다른 흔적도 찾아봐.`,true);return;}
  // 5장 비교: 도감을 다시 보라고 카드를 빛내고, 보기를 새 순서로 연다. 기다리는 시간·벌점은 없다.
  // 다시 열 때 틀린 답만 지워 비어 있는 물음으로 안내가 간다(4장 비교와 같은 방식).
  if(action==='flat-look'){if(!local.flatLock)return;local.flatLock=false;local.flatLooks=(local.flatLooks??0)+1;const d5=state.drafts[5];if(d5.value!=='habitat')d5.value='';if(d5.action!=='observe')d5.action='';save();render();app.querySelector('.creature-cards')?.classList.add('flat-look');app.querySelector('.choices .choice:not([disabled])')?.focus({preventScroll:true});return;}
  if(action==='complete'){
    if(n===5&&local.flatLock)return;
    if(!aReady(state,n)){feedback('연습 화면이에요. 앞의 관찰을 완료해야 실제 증거로 저장할 수 있어요.');return;}
    // 1장 비교: 틀리면 다시 볼 곳과 단서를 준다(2번째부터는 다시 볼 곳 둘레에 테두리). 정답을 대신 채워 주거나 넘기지 않는다. 아이가 직접 맞혀야 도전으로 간다(2026-12-10).
    // 5장 비교: 근거 한 가지를 아직 남기지 않았으면 틀린 것으로 치지 않고(잠그지 않고) 고를 곳만 알려 준다(2026-12-22).
    if(n===5&&!d.reason&&!state.completed.includes(5)){feedback(stageGuide(state)[0]);return;}
    if(n===1&&!(baseStageValid(state,1)&&explainOk(state,1))){
      state.revised++;local.areaFails=(local.areaFails??0)+1;const wrong=areaCellsWrong(state.drafts[1]);noteMiss(state,'1b',local.areaFails);
      local.areaCheck=local.areaFails>=2?wrong:[];save();render();feedback(stageMistake(state,1,local.areaFails));if(!wrong.length)openWrongStep(1);return;
    }
    if(!explainOk(state,n)||!completeStage(state,n)){state.revised++;const failKey=stageMistake(state,n,1);local.failCounts??={};local.stageFails=local.failCounts[failKey]=(local.failCounts[failKey]??0)+1;noteMiss(state,n+state.route.at(-1),local.stageFails);const help=stageMistake(state,n,local.stageFails);
      // 4장 비교: 틀리면 틀린 답과 견준 표시를 지운다. 비교선을 직접 다시 옮겨 기둥·바위를 견줘야 보기가 다시 열린다(2026-12-12).
      if(n===4){const rise=tideHeight(d.b)>tideHeight(d.a);if(d.direction!==(rise?'up':'down'))d.direction='';if(d.flat!==(rise?'less':'more'))d.flat='';d.concept='';d.markers=[];}
      // 5장 비교: 틀리면 보기가 잠긴다. 「살펴보고 다시 고르기」를 눌러야 새 순서로 다시 열린다(12-12 오후, 저장 안 함).
      if(n===5)local.flatLock=true;
      // 2장 비교(2026-12-26 막기): 틀리면 보기가 잠기고 「가열 전 보기」와 「가열 후 보기」를 둘 다 다시 눌러야 열린다.
      if(n===2)local.labLock=[];
      // 잠긴 화면은 안내 줄이 비어 숨으므로 도움 글을 먼저 적어 둔다(그래야 feedback이 토스트 대신 안내 줄에 쓴다).
      save();if(n===2||n===4||n===5)render();if(n===2||n===5)app.querySelector('#hint').textContent=help;feedback(help);openWrongStep(n);if(n===2)labMistake(app,state.drafts[2]);if(n===4)tideLook(app);if(n===3&&state.drafts[3].compare!=='through'){coastNudge(app,'.coast-feature-panel .choice.selected','is-wrong');coastNudge(app,'[data-photo-of="cave"],[data-photo-of="arch"]','is-look');}return;}save();navigate('hub');feedback(chapters[n-1].reward,true);return;
  }
  if(action==='case'){if(selectFinalCase(state,+value)){save();render();}return;}
  // 빈 값은 「기록 다시 고르기」: 고른 기록을 비우고 기록 카드를 다시 연다(고른 이유는 그대로).
  if(action==='link-stage'){const ci=state.finalDraft.caseIndex;if(value!==''&&local.linkLocks?.delete(ci)&&state.finalDraft.reason!==finalCases[ci].answer)state.finalDraft.reason=null;state.finalDraft.stage=value===''?null:+value;save();render();if(value!=='')plugLinkSlot('record');autoLink();return;}
  if(action==='check-link'){runLinkCheck(+value);return;}
  if(action==='print-summary'){printSummary();return;}
  if(action==='print'){if(!studentState&&allLinked(state))window.print();return;}
  if(action==='cert-png'){
    if(studentState||!allLinked(state)||!state.issuedAt)return;
    const paper=app.querySelector('.cert-paper'),message=app.querySelector('.cert-error');
    if(!paper||button.disabled)return;
    button.disabled=true;if(message)message.textContent='';
    saveCertificatePng(paper,'푸른행성-조사원-인증서.png').catch(()=>{if(message)message.textContent='PNG를 저장하지 못했어. 다시 눌러 줘.';}).finally(()=>{button.disabled=false;});
    return;
  }
});
window.addEventListener('popstate',()=>{const r=location.hash.slice(1)||'home';if(canAccess(state,r))navigate(r,{back:true,push:false});else{window.history.replaceState({route:'hub'},'','#hub');navigate('hub',{back:true,push:false});}});
const requested=location.hash.slice(1);if(routes.includes(requested)&&canAccess(state,requested))state.route=requested;
window.history.replaceState({route:state.route},'',`#${state.route}`);render();
// 오프라인 재방문: 배포 빌드에서만 서비스워커를 쓴다. 자리 잡기 전에 받은 파일 목록도 넘겨 저장하게 한다.
if(import.meta.env?.PROD&&'serviceWorker' in navigator&&location.protocol.startsWith('http')){window.addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(reg=>reg.active?.postMessage({cacheUrls:performance.getEntriesByType('resource').map(entry=>entry.name)})).catch(()=>{});});}
