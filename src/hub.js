import {mountMapEncounters} from './map-encounters.js';
import {mountMapShells} from './map-shells.js';
import {mapVillainStages} from './map-villain-content.js';
import {planVoyage,midVoyage,nearestDock,nearestLane,laneRoute,docks,seaLane,berthOf,SAIL_SPEED,drawTide,drawBoat,drawBunting,drawSplash,drawDockPosts,drawRoute,drawPin,stamp,preloadMapArt,tideFraction,tideRising,nextEntryTide,tideView,tideSceneAt,tideSceneTruth} from './map-voyage.js';
// 물때 예측(2026-11-30): 두 장면의 예측과 확인 여부. 물때처럼 앱을 연 동안만 기억하고 저장하지 않는다.
const tideLab={guess:{low:'',high:''},seen:{low:false,high:false}};
import {ownedRewardCards,rewardCardPending} from './map-reward-cards.js';
import './hub.css';
// After hub.css: the painted HUD replaces the glass chips at the same selector weight.
import './map-voyage.css';
import { chapters } from './data.js';
import { illustration } from './illustrations.js';
import { canAccess } from './state.js';
import { separateHubLabel, hubMap, hubDoors, hubResidents, hubPointBehind, hubViewZoom, hubCoverScale, clampHubZoom, clampHubView, hubScreenToWorld, anchorHubView, glideHubView, hubSegments, hubDistance, nearestHubRoad, canStandInHub, moveHubPoint, findHubPath, createHubInput } from './hub-world.js';

const seenCompleted = new WeakMap();
// Keep the decoded map for return visits and load it on the first map entry.
const background=new Image();background.decoding='async';
const rect=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
function poly(c,points,color){c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
function ellipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();}
function pixelTree(c,x,y,size=1){c.save();c.translate(x,y);c.scale(size,size);rect(c,-3,-7,6,23,'#76553e');poly(c,[[0,-55],[-20,-22],[-11,-22],[-27,0],[24,0],[12,-22],[20,-22]],'#23594b');poly(c,[[0,-50],[-14,-24],[-6,-24],[-18,-5],[0,-5]],'#4c8361');rect(c,1,-34,7,5,'#669166');c.restore();}
function fallbackTerrain(c){
  rect(c,0,0,960,540,'#1686a4');for(let i=0;i<200;i++)rect(c,(i*73)%960,(i*97)%540,9+i%13,1,i%2?'#3eabb8':'#50b9c3');
  const outline=[[126,57],[360,13],[650,33],[822,93],[887,253],[790,390],[659,484],[410,512],[173,457],[77,316],[63,169]];
  poly(c,outline.map(([x,y])=>[x,y+17]),'#46746d');poly(c,outline,'#d5bf83');poly(c,outline.map(([x,y])=>[480+(x-480)*.94,270+(y-270)*.94]),'#8ba96d');
  for(let i=0;i<470;i++){const x=130+(i*71)%650,y=60+(i*47)%410;rect(c,x,y,2+i%3,2,i%5?'#83a265':'#e6d58f');}
  c.lineCap='round';for(const [a,b]of hubSegments){c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.strokeStyle='#bba678';c.lineWidth=43;c.stroke();c.strokeStyle='#ead7a4';c.lineWidth=36;c.stroke();}
  for(const door of hubDoors)ellipse(c,door.buildingX,door.buildingY+2,64,38,'#e7d4a2');
  [[130,165],[320,100],[430,100],[520,70],[750,80],[816,185],[830,350],[640,450],[420,435],[155,343],[365,345],[650,290]].forEach(([x,y],i)=>pixelTree(c,x,y,.8+i%3*.2));
}
function building(c,door,index,done,t,reduced){
  const x=door.buildingX,y=door.buildingY,roof=['#528baf','#ca8854','#72946f','#6f90b8','#aa775a'][index];
  if(done){const glow=c.createRadialGradient(x,y,2,x,y,80);glow.addColorStop(0,'#fff5b66b');glow.addColorStop(1,'#ffec9d00');c.fillStyle=glow;c.fillRect(x-80,y-80,160,160);}
  ellipse(c,x+3,y+26,54,15,'#3459483b');
  poly(c,[[x-38,y-8],[x+1,y-27],[x+39,y-9],[x,y+11]],'#f2e4bd');poly(c,[[x-38,y-8],[x,y+11],[x,y+43],[x-38,y+23]],'#dfc99b');poly(c,[[x,y+11],[x+39,y-9],[x+39,y+23],[x,y+43]],'#b29c72');rect(c,x-34,y+20,31,3,'#c0a67a');
  poly(c,[[x-45,y-10],[x-5,y-50],[x+46,y-11],[x,y+15]],roof);poly(c,[[x-45,y-10],[x-5,y-50],[x-4,y-13],[x,y+15]],'#3b656b');
  for(let k=0;k<4;k++)poly(c,[[x-31+k*8,y-9-k*7],[x-24+k*8,y-16-k*7],[x+9+k*6,y+8-k*4],[x+3+k*6,y+12-k*4]],'#ffffff15');
  poly(c,[[x-16,y+12],[x-6,y+17],[x-6,y+39],[x-16,y+34]],'#385751');poly(c,[[x-29,y+3],[x-21,y+7],[x-21,y+20],[x-29,y+16]],done?'#fff1a0':'#85b3b7');poly(c,[[x+11,y+12],[x+28,y+3],[x+28,y+16],[x+11,y+25]],done?'#ffe69a':'#6c9299');poly(c,[[x-19,y+34],[x-6,y+40],[x-12,y+44],[x-25,y+39]],'#f4e2b4');
  if(index===0){ellipse(c,x-3,y-47,23,17,'#d3e6dc');rect(c,x-26,y-48,46,5,'#739a9e');rect(c,x-2,y-70,3,11,'#f6e5af');rect(c,x+1,y-69,14,7,'#65b3c1');poly(c,[[x+14,y-43],[x+31,y-58],[x+36,y-51],[x+20,y-36]],'#345d70');ellipse(c,x+33,y-55,5,6,'#a5d4df');}
  if(index===1){rect(c,x+20,y-47,11,28,'#9dbcc0');rect(c,x+18,y-49,15,5,'#e3e8d2');rect(c,x+23,y-58,5,10,'#b2d9ce');rect(c,x+43,y+13,24,17,'#7b6648');rect(c,x+46,y+9,6,10,'#93d3bb');rect(c,x+56,y+4,7,15,'#efc975');}
  if(index===2){rect(c,x-6,y-60,12,20,'#ecdcad');rect(c,x-10,y-62,20,5,'#759ba4');rect(c,x-2,y-72,3,12,'#3f6f77');poly(c,[[x-2,y-73],[x+21,y-68],[x-2,y-63]],done?'#f7de7a':'#8da8a3');rect(c,x+40,y+12,25,5,'#886548');rect(c,x+43,y+16,3,17,'#795c43');rect(c,x+59,y+16,3,17,'#795c43');rect(c,x+45,y+4,13,9,'#e5e4be');}
  if(index===3){rect(c,x-10,y-75,22,37,'#e5ead5');rect(c,x-10,y-64,22,8,'#598da3');rect(c,x-14,y-81,30,9,'#476b7a');rect(c,x-8,y-91,18,10,done?'#fff4ab':'#afcec9');poly(c,[[x-16,y-91],[x+1,y-104],[x+17,y-91]],'#bc765d');rect(c,x-12,y-38,26,6,'#e4d6aa');}
  if(index===4){rect(c,x+25,y-13,7,38,'#846646');ellipse(c,x+30,y-32,26,17,'#61804e');ellipse(c,x+42,y-39,17,16,'#779553');ellipse(c,x+13,y-35,20,18,'#8ca55e');rect(c,x-49,y+18,16,16,'#987e54');rect(c,x-47,y+21,12,8,done?'#cce7a5':'#b8c69b');}
  rect(c,x+44,y-44,3,47,'#8b704c');rect(c,x+47,y-44,16,11,done?'#f5d572':'#e2dcc0');
  if(done){rect(c,x+50,y-41,3,3,'#3e8067');rect(c,x+53,y-38,5,3,'#3e8067');for(let i=0;i<3;i++){const phase=reduced?.5:(t/1800+i/3)%1;rect(c,x-30+i*28+Math.sin(i*2)*9,y+17-phase*65,2,2,'#fff8bd');}}
}
// Unrestored facilities stay quiet even after the door is unlocked.
function sleeping(image){
  const sheet=document.createElement('canvas');sheet.width=image.naturalWidth;sheet.height=image.naturalHeight;
  const g=sheet.getContext('2d',{willReadFrequently:true});g.drawImage(image,0,0);
  try{const art=g.getImageData(0,0,sheet.width,sheet.height),d=art.data;for(let i=0;i<d.length;i+=4){const l=d[i]*.3+d[i+1]*.59+d[i+2]*.11;d[i]=(l*.84+d[i]*.16)*.78+10;d[i+1]=(l*.84+d[i+1]*.16)*.78+15;d[i+2]=(l*.84+d[i+2]*.16)*.78+22;}g.putImageData(art,0,0);}catch{return image;}
  return sheet;
}
function gulls(c,t){
  c.strokeStyle='#ffffffd9';c.lineWidth=1.4;c.lineCap='round';
  for(let i=0;i<3;i++){const x=(t/(70+i*12)+i*340)%1100-70,y=70+i*150+Math.sin(t/1400+i)*9,flap=2+Math.sin(t/190+i*2)*1.6;c.beginPath();c.moveTo(x-6,y-flap);c.quadraticCurveTo(x-2,y-1,x,y+1);c.quadraticCurveTo(x+2,y-1,x+6,y-flap);c.stroke();}
}
const actorOutlines=new WeakMap();
function outlineActor(image,height,frame,pixelArt=false){
 const byFrame=actorOutlines.get(image)??new Map(),key=frame?.index??-1;
 const old=byFrame.get(key);if(old)return old;
 const width=frame?.w??image.naturalWidth,sourceHeight=frame?.h??image.naturalHeight;
 const ratio=2,w=Math.round(height*ratio*width/sourceHeight),h=height*ratio,pad=5;
 const canvas=document.createElement('canvas'),mask=document.createElement('canvas');
 canvas.width=mask.width=w+pad*2;canvas.height=mask.height=h+pad*2;
 const c=canvas.getContext('2d'),silhouette=mask.getContext('2d');
 if(!c||!silhouette)return null;
 c.imageSmoothingEnabled=silhouette.imageSmoothingEnabled=!pixelArt;
 const draw=target=>target.drawImage(image,frame?.x??0,frame?.y??0,width,sourceHeight,pad,pad,w,h);
 draw(silhouette);silhouette.globalCompositeOperation='source-in';silhouette.fillStyle='#fff4d2';silhouette.fillRect(0,0,mask.width,mask.height);
 for(let i=0;i<8;i++){const angle=i*Math.PI/4;c.drawImage(mask,Math.round(Math.cos(angle)*3),Math.round(Math.sin(angle)*3));}
 draw(c);
 const art={canvas,padding:pad/ratio};byFrame.set(key,art);actorOutlines.set(image,byFrame);return art;
}
// All frames share a transparent 256px cell and a stable foot pivot.
function paintMapReaction(context,atlas,point,pose,height){
  if(!pose||atlas?.naturalWidth!==1024||atlas.naturalHeight!==1024)return false;
  const row=(pose.kind==='hurt'?2:0)+(pose.direction>0?1:0),scale=height/208,size=256*scale;
  context.drawImage(atlas,pose.frame*256,row*256,256,256,point.x+(pose.dx||0)-size/2,point.y-240*scale,size,size);
  return true;
}
// GPT walk sheets (scripts/prepare-walk-sheets.mjs): rows front, left, right, back; 4 walk frames each; feet on the cell's base line.
const WALK={buri:{w:192,h:224,base:218,tall:204,stride:8},moa:{w:160,h:144,base:140,tall:128,stride:6}},WALK_ROWS=['front','left','right','back'];
// Frames advance with distance walked, so feet keep pace with any speed; standing uses the first contact frame.
function walkFrame(sheet,spec,direction,travelled,walking,reduced){
  if(!sheet.complete||sheet.naturalWidth!==spec.w*4)return;
  const col=walking&&!reduced?Math.floor(travelled/spec.stride)%4:0,row=WALK_ROWS.indexOf(direction);
  return{x:col*spec.w,y:row*spec.h,w:spec.w,h:spec.base,index:row*4+col};
}
function explorer(c,image,x,y,t,walking,facing,reduced,height,outlined=false,frame,pose,atlas){
  if(!image.complete||!image.naturalWidth)return;
  if(paintMapReaction(c,atlas,{x,y},pose,height)){ellipse(c,x,y+2,height*.22,4,'#173d4b3b');return;}
  const bob=walking&&!reduced&&!frame?Math.sin(t/110)*1.8:0;
  const lean=walking&&!reduced&&!frame?Math.sin(t/220)*.025:0;
  const width=height*(frame?.w??image.naturalWidth)/(frame?.h??image.naturalHeight);
  ellipse(c,x,y+2,height*.22,4,'#173d4b3b');
  c.save();c.translate(x+(pose?.dx??0),y+bob);if((pose?.direction??facing)<0)c.scale(-1,1);c.rotate(lean+(pose&&!reduced?(pose.kind==='hurt'?1:-1)*[0,.11,.065,0][pose.frame]:0));
  if(pose?.kind==='hurt')c.filter='sepia(.35) saturate(1.6)';else if(pose)c.filter='brightness(1.18)';
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  const art=outlined?outlineActor(image,height,frame):null;
  if(art){const p=art.padding;c.drawImage(art.canvas,-width/2-p,-height+3-p,width+p*2,height+p*2);}
  else if(frame)c.drawImage(image,frame.x,frame.y,frame.w,frame.h,-width/2,-height+3,width,height);
  else c.drawImage(image,-width/2,-height+3,width,height);
  c.restore();
}
export function mountHub(canvas,s,onArrive,onPosition,{encounterTone,encounterSay,encounterTalking,encounterSpeaking,encounterSave,encounterHold,footstep,footstepStop,cue}={}){
  if(!background.src)background.src=`${import.meta.env?.BASE_URL??'/'}assets/expedition-map.webp`;
  const c=canvas.getContext('2d'),wrap=canvas.closest('.map-wrap'),input=createHubInput(),pads=new Set(),padPointers=new Map(),listeners=[];
  let pos=canStandInHub(s.mapPosition)?{...s.mapPosition}:{...hubMap.spawn};
  let friend={x:pos.x-25,y:pos.y+15};if(!canStandInHub(friend))friend=hubPointBehind(pos,27);
  let friendDirection='front',friendLastStep=-Infinity;
  const footsteps=[{...friend},{...pos}];
  // The research boat waits at the dock nearest the party; it sails empty to another dock when called.
  const firstDock=nearestDock(pos);
  let tidePhase=nextEntryTide();
  const berth=dock=>seaLane[berthOf(docks[dock],tideFraction(tidePhase)).lane];
  let boat={...berth(firstDock),dock:firstDock,route:[],facing:1,moving:false},aboard=false;
  let tideGoal=null,tideShown='',tideDrawn=-1,yieldAt=0;
  const splashes=[];let dipAt=-Infinity;preloadMapArt();
  const tideButton=wrap.querySelector('[data-hub-tide]'),tideLabEl=wrap.querySelector('[data-tide-lab]');
  let labKey='';const labOpen=()=>!!tideLabEl&&!tideLabEl.hidden;
  let path=[],target=null,raf=0,previous=0,stopped=false,facing=1,entered=false,manualIntent=false,arrivalTimer=0;
  // Footsteps sound every 300 ms while Buri actually moves (held key, pad or a guided walk) and stop with him.
  let stepAt=-Infinity;
  const quietSteps=()=>{if(stepAt>-Infinity){stepAt=-Infinity;footstepStop?.();}};
  let width=960,height=540,scale=1,zoom=1,view={x:480,y:270},camera={x:0,y:0},lastView=null,guideOpen=false;
  // Dragging frees the camera; walking again hands it back to Buri.
  const touches=new Map(),controls='.hub-tide,.hub-tide-lab,.hub-next-stack,.hub-art-status,.hub-companion,.hub-resident,.map-shell-card';
  let hand=false,autoHand=false,free=null,beforeOverview=null,grab=null,pinch=null,glide=null,dragged=false,overview=false,wasMoving=false,guide=[],guideAt=0;
  const handButton=document.querySelector('[data-hub-hand]'),overviewButton=document.querySelector('[data-hub-overview]');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Transparent facility illustrations can replace the procedural fallback
  // independently, while the navigation and door coordinates stay unchanged.
  const buriSprite=new Image(),moa=new Image(),walkSheets={buri:new Image(),moa:new Image()};
  // Without a sheet the still pictures bob and lean as before.
  for(const [name,image] of Object.entries(walkSheets)){image.decoding='async';image.src=`${import.meta.env?.BASE_URL??'/'}assets/map-walk/${name}-walk.webp`;}
  let buriDirection='front',buriTravel=0,moaTravel=0;
  const artStatus=document.createElement('div');artStatus.className='hub-art-status';artStatus.setAttribute('role','status');
  artStatus.innerHTML='<p>탐사원과 만날 준비 중…</p><button type="button" hidden>다시 불러오기</button>';wrap.append(artStatus);
  const artReady=()=>buriSprite.complete&&buriSprite.naturalWidth>0&&moa.complete&&moa.naturalWidth>0;
  const syncArt=()=>{if(stopped)return;artStatus.hidden=artReady();};
  const failArt=()=>{if(stopped)return;artStatus.hidden=false;artStatus.querySelector('p').textContent='탐사원 그림을 불러오지 못했어. 다시 만나 볼까?';artStatus.querySelector('button').hidden=false;};
  const loadArt=()=>{artStatus.hidden=false;artStatus.querySelector('p').textContent='탐사원과 만날 준비 중…';artStatus.querySelector('button').hidden=true;buriSprite.src=illustration('buri-map');moa.src=`${import.meta.env?.BASE_URL??'/'}assets/moa-map.webp`;};
  buriSprite.onload=moa.onload=syncArt;buriSprite.onerror=moa.onerror=failArt;
  listen(artStatus.querySelector('button'),'click',loadArt);loadArt();
  const facilities=hubDoors.map((_,index)=>{const image=new Image();image.decoding='async';image.src=`${import.meta.env?.BASE_URL??'/'}assets/facility-${index+1}.webp`;return image;});
  const sleepers=[],residents=hubResidents.map(resident=>{const image=new Image();image.decoding='async';image.src=illustration(resident.id);return{...resident,image,cue:wrap.querySelector(`[data-hub-resident="${resident.id}"]`)};});
  const fallback=document.createElement('canvas');fallback.width=960;fallback.height=540;fallbackTerrain(fallback.getContext('2d'));
  const previousCompletion=seenCompleted.get(s),newlyCompleted=previousCompletion?s.completed.filter(id=>!previousCompletion.has(id)):[];seenCompleted.set(s,new Set(s.completed));let startedAt=0;
  const labels=[...wrap.querySelectorAll('[data-hub-stage]')],arrival=wrap.querySelector('#arrival'),companion=wrap.querySelector('[data-hub-guide]');
  const enabled=i=>canAccess(s,`s${i+1}a`),next=chapters.find(ch=>!s.completed.includes(ch.id));
  const nextButton=wrap.querySelector('.hub-next[data-action=travel]'),nextText=nextButton?.querySelector('span');
  function listen(el,type,fn,options){el?.addEventListener(type,fn,options);listeners.push(()=>el?.removeEventListener(type,fn,options));}
  function message(text,persist=false){if(!arrival)return;clearTimeout(arrivalTimer);arrival.textContent=text;arrival.classList.add('is-visible');arrivalTimer=setTimeout(()=>{if(!guideOpen)arrival.classList.remove('is-visible');},persist?9500:5200);}
  function paused(){return !artReady()||document.hidden||!!document.querySelector('dialog[open]')||!!canvas.closest('[inert]');}
  const reactionAtlases={};
  if(!s.settings.unlockAll&&s.completed.length){
   for(const [asset,url] of Object.entries(import.meta.glob('/public/assets/map-encounter/map-*-reaction.webp',{eager:true,import:'default',query:'?url'}))){
    const role=asset.includes('-hero-')?'hero':'ally',image=new Image();
    image.decoding='async';image.src=url;reactionAtlases[role]=image;
   }
  }
  const encounters=mountMapEncounters({requiredFoes:5,host:wrap,controls:wrap.querySelector('.hub-next-stack')??wrap,clearStage:()=>newlyCompleted.at(-1),stages:s.settings.unlockAll?[]:mapVillainStages.filter(stage=>s.completed.includes(Number(stage.id))),idleText:s.settings.unlockAll?'교사 미리보기에서는 악당 부표가 나오지 않아요.':undefined,
    // encounterSave(before,patch) lets main.js award the achievement card for a villain's third hit.
    progress:s.mapHits,onSave:patch=>{const before=s.mapHits;s.mapHits={...s.mapHits,...patch};onPosition?.();encounterSave?.(before,patch);},
    art:{left:import.meta.env.BASE_URL+'assets/map-encounter/map-villain-poses-left.webp',frames:6,nativeFacing:1},palette:'#44cfea',reach:82,contact:23,onPress:()=>forgetPalm(),
    blocked:()=>stopped||entered||overview||hand||target!==null||guideOpen||paused(),reduced:()=>reduced,tone:encounterTone,say:encounterSay,talking:encounterTalking,speaking:encounterSpeaking,finaleHold:encounterHold});
  // 길 위의 조개껍데기(보너스): 걸어서 가까이 가면 줍는다. 주운 목록만 저장한다.
  // 장소로 가는 길(「다음 장소」·건물 누르기)에는 줍지 않는다: 도착하면 화면이 바뀌어 조개 카드를 읽을 수 없다.
  const shells=mountMapShells({host:wrap,collected:s.shells,done:n=>s.settings.unlockAll||s.completed.includes(n),onPick:id=>{s.shells=[...(s.shells??[]),id];onPosition?.();},tone:cue,blocked:()=>stopped||entered||target!==null});
  function clearInput(){input.clear();pads.clear();padPointers.clear();wrap.querySelectorAll('.is-held').forEach(button=>button.classList.remove('is-held'));previous=0;}
  function syncNext(){
    if(!nextButton)return;
    const moving=target!==null;
    nextButton.disabled=moving;
    nextButton.setAttribute('aria-busy',String(moving));
    nextText.textContent=moving?'이동 중…':next.title;
  }
  function cancelTravel(){const guided=target!==null;
    // Half-way to or on the water, the party finishes the crossing and lands at the door instead of stopping at sea.
    if(midVoyage(pos,path)){target=null;if(guided)syncNext();return;}
    path=[];target=null;manualIntent=false;if(guided)syncNext();}
  function travel(i){
    if(!Number.isInteger(i)||i<0||i>=hubDoors.length||entered||target===i||midVoyage(pos,path))return;
    cancelTravel();clearInput();guideOpen=false;arrival?.classList.remove('is-visible');
    if(!enabled(i)){message(`먼저 ${chapters[i-1]?.title??chapters[0].title}의 조사를 마쳐 주세요.`);return;}
    resumeFollow();canvas.focus({preventScroll:true});
    if(reduced||hubDistance(pos,hubDoors[i])<11){enter(i);return;}
    const voyage=planVoyage(pos,i,findHubPath,tideFraction(tidePhase));
    path=voyage?voyage.path:findHubPath(pos,hubDoors[i]);
    if(voyage&&boat.dock!==voyage.origin){boat.route=[{x:boat.x,y:boat.y},...laneRoute(nearestLane(boat),nearestLane(voyage.path.find(p=>p.board)))];boat.dock=voyage.origin;}
    if(!path.length){message('길을 찾지 못했어요. 길 위에서 다시 눌러 주세요.');return;}
    target=i;syncNext();
  }
  function enter(i){if(entered)return;cancelTravel();if(!enabled(i)){message(`이곳은 아직 준비 중이에요. 먼저 ${chapters[i-1]?.title??chapters[0].title}의 조사를 마쳐 주세요.`,true);return;}entered=true;s.mapPosition={x:hubDoors[i].x,y:hubDoors[i].y+21};clearInput();onArrive(i+1);}
  function size(){const box=wrap.getBoundingClientRect();width=box.width;height=box.height;const dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);canvas.style.width=`${width}px`;canvas.style.height=`${height}px`;zoom=clampHubZoom(zoom,width);scale=viewScale();lastView=null;}
  function viewScale(){return overview?Math.min(width/hubMap.width,height/hubMap.height):hubCoverScale(width,height)*hubViewZoom(width)*zoom;}
  function setHand(on){if(on&&overview)setOverview(false,false);hand=on;autoHand=false;free=on?{...view}:null;glide=null;if(!on)zoom=1;handButton?.setAttribute('aria-pressed',String(hand));}
  function setOverview(on,restore=true){
    if(on===overview)return;
    if(on)beforeOverview={zoom,hand,center:{...(free??view)}};
    const saved=beforeOverview;
    overview=on;glide=null;
    hand=!on&&restore&&!!saved?.hand;
    free=hand?{...saved.center}:null;
    zoom=on?zoom:clampHubZoom(restore?(saved?.zoom??1):1,width);
    if(!on)beforeOverview=null;
    if(hand){scale=viewScale();view=clampHubView(free,scale,width,height);lastView=view;}
    const label=on?'이전 지도 보기로 돌아가기':'지도 전체 보기';
    handButton?.setAttribute('aria-pressed',String(hand));
    overviewButton?.setAttribute('aria-pressed',String(on));overviewButton?.setAttribute('aria-label',label);if(overviewButton)overviewButton.title=label;
    wrap.classList.toggle('is-overview',on);
  }
  // 「공격」을 누를 때 지도를 끌던 손가락은 손바닥으로 본다: 그 끌기를 멈추고, 한 손가락 끌기가 켠 손 모드도 끈다(손 모드에서는 악당을 칠 수 없다, 12-26).
  // 손바닥이 먼저 떨어졌어도 그 손 모드는 끈다. 손 단추나 두 손가락 확대로 켠 손 모드는 그대로 둔다.
  function forgetPalm(){if(grab&&(autoHand||!hand)){grab=null;wrap.classList.remove('grabbing');}if(hand&&autoHand)setHand(false);}
  function cancelGesture(){if(touches.size){touches.clear();grab=null;pinch=null;wrap.classList.remove('grabbing');}}
  function resumeFollow(){cancelGesture();if(overview)setOverview(false,false);if(hand)setHand(false);}
  // A quick tap can start and end between frames, so it still takes one visible step.
  function nudge(){const v=input.vector(pads);if(paused()||midVoyage(pos,path)||(!v.x&&!v.y))return;resumeFollow();cancelTravel();manualIntent=true;pos=moveHubPoint(pos,{x:v.x*6,y:v.y*6});wasMoving=true;if(v.x)facing=Math.sign(v.x);}
  function worldToScreen(p){return{x:p.x*scale-camera.x,y:p.y*scale-camera.y};}
  function overlays(){
    const placedLabels=[];
    // Place names keep clear of the tide dial at the top (the same rule once kept them off the photo work).
    const photo=tideButton&&!tideButton.classList.contains('is-yielding')?tideButton.getBoundingClientRect():null;
    labels.forEach(label=>{const id=Number(label.dataset.hubStage),door=hubDoors[id-1];if(!door)return;const point=worldToScreen({x:door.buildingX,y:door.buildingY-61});const center=worldToScreen({x:door.x,y:door.y-30}),offscreen=center.x<0||center.x>width||center.y<0||center.y>height;
      // `top` is the bottom edge because CSS translates the label up 100%.
      // Reserve the complete label height below the floating common controls.
      const labelWidth=label.offsetWidth||160,labelHeight=label.offsetHeight||52;
      let x=Math.max(labelWidth/2+16,Math.min(width-labelWidth/2-16,point.x));
      const labelFloorAt=cx=>{
        const clearsPhoto=!photo||cx+labelWidth/2<photo.left-8||cx-labelWidth/2>photo.right+8;
        return (clearsPhoto?82:Math.max(82,photo.bottom+10))+labelHeight;
      };
      const labelFloor=labelFloorAt(x);
      let y=Math.max(labelFloor,Math.min(height-147,point.y));
      if(!offscreen||label===document.activeElement){y=separateHubLabel({x,y,width:labelWidth,height:labelHeight,minY:labelFloor,maxY:Math.max(labelFloor,height-147)},placedLabels);
        const collides=(cx,cy)=>placedLabels.some(p=>cx-labelWidth/2<p.x+p.width/2+8&&cx+labelWidth/2+8>p.x-p.width/2&&cy-labelHeight<p.y+8&&cy+8>p.y-p.height);
        if(collides(x,y)){
          for(const cx of [x-labelWidth-10,x+labelWidth+10,width/2]){
            if(cx<labelWidth/2+16||cx>width-labelWidth/2-16)continue;
            const candidateFloor=labelFloorAt(cx);
            const cy=separateHubLabel({
              x:cx,y,width:labelWidth,height:labelHeight,
              minY:candidateFloor,maxY:Math.max(candidateFloor,height-147),
            },placedLabels);
            if(!collides(cx,cy)){x=cx;y=cy;break;}
          }
        }
        placedLabels.push({x,y,width:labelWidth,height:labelHeight});}
      label.style.left=`${x}px`;label.style.top=`${y}px`;label.classList.toggle('is-offscreen',offscreen);
    });
    if(companion){companion.hidden=aboard;const p=worldToScreen(friend);companion.style.left=`${Math.max(30,Math.min(width-30,p.x))}px`;companion.style.top=`${Math.max(84,Math.min(height-20,p.y-46*scale))}px`;}
    for(const resident of residents){if(!resident.cue)continue;const p=worldToScreen({x:resident.x,y:resident.y-resident.height-3});resident.cue.style.left=`${p.x}px`;resident.cue.style.top=`${p.y}px`;resident.cue.hidden=overview||target!==null||hubDistance(pos,resident)>54||p.x<30||p.x>width-30||p.y<84||p.y>height-20;}    yieldOverlays();
  }
  // One thing at a time in one spot: speech bubble > attack pips and villain > place label > chat icons and the tide dial.
  // The weaker one fades out while they overlap and comes back by itself.
  function yieldOverlays(){
    const now=performance.now();if(now-yieldAt<110)return;yieldAt=now;
    const box=el=>{if(!el||el.hidden)return null;const b=el.getBoundingClientRect();return b.width&&b.height?b:null;};
    const hit=(a,b,pad=4)=>a.left<b.right+pad&&a.right+pad>b.left&&a.top<b.bottom+pad&&a.bottom+pad>b.top;
    const strong=[...wrap.querySelectorAll('.map-encounter-say:not([hidden]),.map-encounter-clear:not([hidden]),.map-encounter-foe:not([hidden]) .map-encounter-meter,.map-encounter-foe:not([hidden]) .map-encounter-body')].map(box).filter(Boolean);
    // The open tide panel hides place labels and chat icons beneath it, but never its own dial.
    const shown=[],labBox=box(tideLabEl),over=labBox?[...strong,labBox]:strong;
    for(const label of labels){const b=box(label),off=!!b&&over.some(s=>hit(b,s));label.classList.toggle('is-yielding',off);if(b&&!off&&!label.classList.contains('is-offscreen'))shown.push(b);}
    for(const cue of [companion,...residents.map(r=>r.cue),tideButton]){const b=box(cue);cue?.classList.toggle('is-yielding',!!b&&(cue===tideButton?strong:[...over,...shown]).some(s=>hit(b,s)));}
    arrival?.classList.toggle('is-yielding',strong.length>0&&!!wrap.querySelector('.map-encounter-say:not([hidden]),.map-encounter-clear:not([hidden])'));
  }
  function render(t){
    if(stopped||entered)return;raf=requestAnimationFrame(render);if(!startedAt)startedAt=t;
    // Character art may still be loading: keep drawing the map, but hold movement.
    const dt=Math.min((t-previous)||16,40);previous=t;const blocked=paused();if(blocked){clearInput();wasMoving=false;glide=null;quietSteps();if(artReady()){encounters.update({hero:pos,ally:friend,project:worldToScreen,scale});return;}}
    // Keys wait while the party is on the gangway or at sea, so nobody is left standing on the water.
    const vector=midVoyage(pos,path)?{x:0,y:0}:input.vector(pads);let moving=false;const from=pos;
    if(!blocked&&target===null&&!midVoyage(pos,path)){if(tideGoal!==null){const step=dt/600;if(reduced||tideGoal-tidePhase<=step){tidePhase=tideGoal;tideGoal=null;}else tidePhase+=step;}else if(!reduced&&!labOpen())tidePhase+=dt/7000;}
    syncTide();syncLab();
    if(vector.x||vector.y||path.length)resumeFollow();
    if(vector.x||vector.y){cancelTravel();manualIntent=true;const before=pos;pos=moveHubPoint(pos,{x:vector.x*dt*.105,y:vector.y*dt*.105});moving=hubDistance(pos,before)>.01;if(vector.x)facing=Math.sign(vector.x);}
    else if(!blocked&&path.length&&!(path[0].board&&boat.route.length)){
      // Gangway and sea points are free: they leave the road on purpose (stairs, pier, water).
      const p=path[0],distance=hubDistance(pos,p),step=dt*(aboard?SAIL_SPEED:.13);
      if(distance<=step){pos={...p};path.shift();
        if(p.board){aboard=true;boat.dock=-1;splashes.push({x:pos.x,y:pos.y,start:t});dipAt=t;cue?.('boat-splash');}
        if(p.unboard){aboard=false;boat.dock=p.dock;friend={x:pos.x-facing*8,y:pos.y};footsteps.length=0;footsteps.push({...friend},{...pos});splashes.push({x:pos.x,y:pos.y,start:t});dipAt=t;cue?.('boat-splash');}}
      else{const dx=(p.x-pos.x)/distance,dy=(p.y-pos.y)/distance;pos=p.free?{x:pos.x+dx*step,y:pos.y+dy*step}:moveHubPoint(pos,{x:dx*step,y:dy*step});if(Math.abs(dx)>.05)facing=Math.sign(dx);}
      moving=true;if(!path.length&&target!==null){enter(target);if(entered)return;}}
    // Keys turn Buri to the pressed direction, even against a wall or while the road slides him sideways; guided walks face the way they go.
    {const key=vector.x||vector.y,dx=key?vector.x:pos.x-from.x,dy=key?vector.y:pos.y-from.y;if(moving)buriTravel+=hubDistance(pos,from);if(key||moving&&(dx||dy))buriDirection=Math.abs(dx)>Math.abs(dy)*.75?(dx<0?'left':'right'):(dy<0?'back':'front');}
    if(aboard){boat.x=pos.x;boat.y=pos.y;boat.facing=facing;boat.moving=moving;}
    else if(!blocked&&boat.route.length){const p=boat.route[0],d=hubDistance(boat,p),step=dt*SAIL_SPEED;if(d<=step){boat.x=p.x;boat.y=p.y;boat.route.shift();}else{if(Math.abs(p.x-boat.x)>.05)boat.facing=Math.sign(p.x-boat.x);boat.x+=(p.x-boat.x)/d*step;boat.y+=(p.y-boat.y)/d*step;}boat.moving=true;}
    else{boat.moving=false;if(!blocked&&boat.dock>=0&&docks[boat.dock].low){const home=berth(boat.dock);if(hubDistance(boat,home)>3)boat.route=[{x:boat.x,y:boat.y},...laneRoute(nearestLane(boat),nearestLane(home))];}}
    // A won card is about to show (map-reward-cards.js): stay on the map until it has, so it is not missed.
    if(manualIntent&&moving&&!path.length&&!rewardCardPending()){const i=hubDoors.findIndex(door=>hubDistance(pos,door)<11);if(i>=0){enter(i);if(entered)return;}}
    if(moving&&!blocked&&!aboard){if(t-stepAt>=300){stepAt=t;footstep?.();}}else quietSteps();
    // Follow the recorded footsteps, so the helper turns at the same bends and
    // never cuts across a cliff to catch up with the player.
    if(hubDistance(footsteps.at(-1),pos)>1){footsteps.push({...pos});if(footsteps.length>180)footsteps.shift();}
    const oldFriend=friend;
    let remaining=27;
    for(let i=footsteps.length-1;i>0;i--){const a=footsteps[i],b=footsteps[i-1],distance=hubDistance(a,b);if(distance>=remaining){const ratio=remaining/(distance||1);friend={x:a.x+(b.x-a.x)*ratio,y:a.y+(b.y-a.y)*ratio};break;}remaining-=distance;if(i===1)friend={...b};}
    if(moving&&hubDistance(oldFriend,friend)>.025){
      friendLastStep=t;moaTravel+=hubDistance(oldFriend,friend);
      const dx=friend.x-oldFriend.x,dy=friend.y-oldFriend.y;
      if(Math.abs(dx)>Math.abs(dy)*.75)friendDirection=dx<0?'left':'right';
      else friendDirection=dy<0?'back':'front';
    }
    // On board, Moa sits behind Buri.
    if(aboard){friend={x:pos.x-facing*8,y:pos.y};friendDirection=facing<0?'left':'right';friendLastStep=-Infinity;}
    // A new footstep can span several display frames on fast screens.
    const friendMoving=t-friendLastStep<80;
    if(wasMoving&&!moving){s.mapPosition={...pos};onPosition?.();}wasMoving=moving;
    const blend=1-Math.exp(-dt/140),goal=viewScale();scale=!lastView||reduced||free?goal:scale+(goal-scale)*blend;
    if(glide&&free){const step=glideHubView(free,glide,dt,scale,width,height);free=step.view;glide=step.velocity.x||step.velocity.y?step.velocity:null;}
    const desired=clampHubView(overview?{x:hubMap.width/2,y:hubMap.height/2}:free??{x:pos.x,y:pos.y-height*.06/scale},scale,width,height);
    view=!lastView||reduced||free?desired:clampHubView({x:view.x+(desired.x-view.x)*blend,y:view.y+(desired.y-view.y)*blend},scale,width,height);lastView=view;camera={x:view.x*scale-width/2,y:view.y*scale-height/2};
    const dpr=canvas.width/width;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,width,height);c.translate(-camera.x,-camera.y);c.scale(scale,scale);c.imageSmoothingEnabled=false;c.drawImage(background.complete&&background.naturalWidth?background:fallback,0,0,960,540);
    drawTide(c,tidePhase,t,reduced);
    const festive=ownedRewardCards(s.mapHits).every(Boolean)&&!rewardCardPending();if(festive)drawBunting(c,t,reduced);drawDockPosts(c);
    const elapsed=t-startedAt,revealing=!reduced&&elapsed<1800;
    if(target!==null&&path.length){drawRoute(c,[pos,...path],t,reduced);if(!next||target!==next.id-1)drawPin(c,hubDoors[target],t,reduced);}
    else if(next&&enabled(next.id-1)&&!(revealing&&newlyCompleted.length)){if(t-guideAt>350){guideAt=t;guide=(!midVoyage(pos,path)&&planVoyage(pos,next.id-1,findHubPath,tideFraction(tidePhase))?.path)||findHubPath(pos,hubDoors[next.id-1]);}drawRoute(c,guide,t,reduced);}
    const reaction=encounters.update({hero:pos,ally:friend,project:worldToScreen,scale});
    shells.update({hero:aboard?null:pos,project:worldToScreen,scale});
    const ordered=hubDoors.map((door,index)=>({y:door.buildingY+32,draw:()=>{
      const sprite=facilities[index],done=s.completed.includes(index+1);
      const rise=done?(revealing&&newlyCompleted.includes(index+1)?Math.min(1,elapsed/1100):1):0;
      if(!sprite.complete||!sprite.naturalWidth){building(c,door,index,rise>.5,t,reduced);return;}
      const x=door.buildingX-70,y=door.y-140*440/512;
      if(rise<1)c.drawImage(sleepers[index]??=sleeping(sprite),x,y,140,140);
      if(rise){c.save();c.globalAlpha=rise;c.drawImage(sprite,x,y,140,140);
        const glow=c.createRadialGradient(door.x,door.y-18,2,door.x,door.y-18,65);
        glow.addColorStop(0,'#fff0b198');glow.addColorStop(1,'#fff2b800');c.fillStyle=glow;c.fillRect(door.x-65,door.y-83,130,130);
        c.restore();}

    }}));// On board, the boat picture already shows Buri and Moa.
    const dip=Math.max(0,1-(t-dipAt)/420);
    // Reaction poses keep the still picture; the sheet cell adds room under the feet, so the height grows to keep the body size.
    const buriFrame=reaction.hero?undefined:walkFrame(walkSheets.buri,WALK.buri,buriDirection,buriTravel,moving,reduced),moaFrame=reaction.ally?undefined:walkFrame(walkSheets.moa,WALK.moa,friendDirection,moaTravel,friendMoving,reduced);
    if(!aboard)ordered.push({y:pos.y,draw:()=>explorer(c,buriFrame?walkSheets.buri:buriSprite,pos.x,pos.y,t,moving,buriFrame?1:facing,reduced,buriFrame?Math.round(66*WALK.buri.base/WALK.buri.tall):66,true,buriFrame,reaction.hero,reactionAtlases.hero)},{y:friend.y,draw:()=>explorer(c,moaFrame?walkSheets.moa:moa,friend.x,friend.y,t,friendMoving,moaFrame?1:friendDirection==='left'?-1:1,reduced,moaFrame?Math.round(43*WALK.moa.base/WALK.moa.tall):43,true,moaFrame,reaction.ally,reactionAtlases.ally)});
    ordered.push({y:boat.y+10,draw:()=>drawBoat(c,{x:boat.x,y:boat.y,facing:boat.facing,moving:boat.moving,crew:aboard,festive,dip:reduced?0:dip*Math.sin((1-dip)*Math.PI)},t,reduced)},...residents.map(r=>({y:r.y,draw:()=>explorer(c,r.image,r.x,r.y+(reduced?0:Math.sin(t/520+r.x)*.7),t,false,r.facing,reduced,r.height)})));ordered.sort((a,b)=>a.y-b.y).forEach(item=>item.draw());
    if(!reduced)gulls(c,t);
    for(let i=splashes.length-1;i>=0;i--)if(!drawSplash(c,splashes[i],t,reduced))splashes.splice(i,1);
    // All five records restored: sparkles twinkle in turn over the plaza.
    if(s.completed.length===5)for(const [i,[dx,dy]] of [[-30,-4],[0,-14],[30,-4]].entries()){const glow=reduced?.8:.35+.65*Math.abs(Math.sin(t/600+i*1.3));stamp(c,'fx-sparkle',hubMap.spawn.x+dx,hubMap.spawn.y+dy,13,{alpha:glow,anchorY:.5,scale:.7+glow*.4});}
    // A place restored just now: a burst that rises, then settles into a twinkle.
    if(newlyCompleted.length&&!reduced&&elapsed<3600)for(const id of newlyCompleted){const door=hubDoors[id-1],k=elapsed/3600;for(let i=0;i<5;i++){const a=i/5*Math.PI*2+k*2,r=14+Math.min(1,k*3)*22;stamp(c,'fx-sparkle',door.x+Math.cos(a)*r,door.y-34+Math.sin(a)*r*.55-k*10,12,{alpha:1-k,anchorY:.5,scale:.6+Math.sin(k*Math.PI)*.7});}}
    overlays();
  }
  const keydown=e=>{if(e.defaultPrevented||paused()||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,select,textarea,[contenteditable]:not([contenteditable="false"])'))return;if(input.press(e.key,e.code)){e.preventDefault();guideOpen=false;if(!e.repeat)nudge();}else if((e.code==='Enter'||e.code==='Space')&&e.target===canvas){e.preventDefault();if(rewardCardPending())return;const i=hubDoors.findIndex(door=>hubDistance(pos,door)<35);if(i>=0)enter(i);else message('건물 이름을 누르면 부리와 수달 모아가 함께 걸어가요.');}};
  const suspend=()=>{clearInput();cancelTravel();cancelGesture();glide=null;};
  listen(window,'keydown',keydown);listen(window,'keyup',e=>input.release(e.key,e.code));listen(window,'blur',suspend);listen(document,'visibilitychange',suspend);
  const local=e=>{const box=canvas.getBoundingClientRect();return{x:e.clientX-box.left,y:e.clientY-box.top};};
  const fingers=()=>{const [a,b]=touches.values();return{mid:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},gap:Math.hypot(a.x-b.x,a.y-b.y)||1};};
  // The pointer may already be gone by the time a gesture claims it.
  const capture=id=>{try{canvas.setPointerCapture(id);}catch{}};
  function freeZoom(){if(overview){setOverview(false,false);zoom=clampHubZoom(0,width);}if(!hand){hand=true;free={...view};handButton?.setAttribute('aria-pressed','true');}autoHand=false;glide=null;cancelTravel();}
  function zoomTo(ratio,world,screen){zoom=clampHubZoom(ratio,width);scale=viewScale();free=anchorHubView(world,screen,scale,width,height);}
  // Gestures listen on the wrap so one can start on a building name as well as on the map.
  listen(wrap,'pointerdown',e=>{
    if(e.button>0||paused()||e.target.closest(controls))return;if(!touches.size)dragged=false;touches.set(e.pointerId,local(e));glide=null;
    if(touches.size===2){grab=null;dragged=true;wrap.classList.remove('grabbing');freeZoom();for(const id of touches.keys())capture(id);const {mid,gap}=fingers();pinch={gap,ratio:zoom,world:hubScreenToWorld(view,scale,mid,width,height)};}
    else if(touches.size===1&&!overview)grab={id:e.pointerId,x:e.clientX,y:e.clientY,view:{...view},at:e.timeStamp,velocity:{x:0,y:0}};
  });
  listen(wrap,'pointermove',e=>{
    if(!touches.has(e.pointerId))return;touches.set(e.pointerId,local(e));
    if(pinch){const {mid,gap}=fingers();zoomTo(pinch.ratio*gap/pinch.gap,pinch.world,mid);return;}
    if(grab?.id!==e.pointerId)return;const dx=e.clientX-grab.x,dy=e.clientY-grab.y;if(!dragged&&Math.hypot(dx,dy)<8)return;
    if(!dragged){dragged=true;capture(e.pointerId);wrap.classList.add('grabbing');cancelTravel();const auto=autoHand||!hand;setHand(true);autoHand=auto;}
    const next=clampHubView({x:grab.view.x-dx/scale,y:grab.view.y-dy/scale},scale,width,height),elapsed=e.timeStamp-grab.at;
    if(elapsed>0)grab.velocity={x:grab.velocity.x*.3+(next.x-free.x)/elapsed*.7,y:grab.velocity.y*.3+(next.y-free.y)/elapsed*.7};grab.at=e.timeStamp;free=next;
  });
  const letGo=e=>{
    if(!touches.delete(e.pointerId))return;
    // No click follows some gestures, so the swallow must not outlive them.
    if(!touches.size)setTimeout(()=>{if(!touches.size)dragged=false;},350);
    if(pinch){if(touches.size<2)pinch=null;grab=null;return;}
    if(grab?.id!==e.pointerId)return;
    // A map let go while still moving slides on; one held still first stays put.
    if(e.type==='pointerup'&&dragged&&!reduced&&e.timeStamp-grab.at<80)glide=grab.velocity;
    grab=null;wrap.classList.remove('grabbing');
  };
  listen(wrap,'pointerup',letGo);listen(wrap,'pointercancel',letGo);listen(wrap,'lostpointercapture',letGo);
  listen(wrap,'wheel',e=>{if(paused()||e.target.closest(controls))return;e.preventDefault();freeZoom();const at=local(e);zoomTo(zoom*Math.exp(-e.deltaY*.0015),hubScreenToWorld(view,scale,at,width,height),at);},{passive:false});
  // The click that ends a gesture must not walk Buri or open the building under the finger.
  listen(wrap,'click',e=>{if(!dragged||e.target.closest(controls))return;dragged=false;e.stopPropagation();e.preventDefault();},true);
  listen(handButton,'click',()=>{cancelTravel();setHand(!hand);canvas.focus({preventScroll:true});});
  listen(overviewButton,'click',()=>{cancelTravel();setOverview(!overview);canvas.focus({preventScroll:true});});
  for(const resident of residents)listen(resident.cue,'click',()=>message(`${resident.name}: ${s.completed.includes(resident.chapter)?resident.after:resident.before}`));
  listen(canvas,'click',e=>{if(paused()||hand||midVoyage(pos,path))return;const box=canvas.getBoundingClientRect(),point={x:(e.clientX-box.left+camera.x)/scale,y:(e.clientY-box.top+camera.y)/scale};const door=hubDoors.find(d=>Math.abs(point.x-d.buildingX)<54&&Math.abs(point.y-d.buildingY)<66);if(door){travel(door.id-1);return;}const road=nearestHubRoad(point);cancelTravel();path=findHubPath(pos,road.point);canvas.focus({preventScroll:true});});
  function syncTide(){
    if(!tideButton)return;
    const level=tideFraction(tidePhase);if(Math.abs(level-tideDrawn)>.004){tideDrawn=level;tideButton.style.setProperty('--tide',level.toFixed(3));}
    // The words come from the same thresholds as the mudflat picture and the boat's berth (tideView).
    const view=tideView(tidePhase),rising=view.rising,step=Math.floor(tidePhase),key=`${step}${rising}${view.water}`;if(key===tideShown)return;tideShown=key;
    tideButton.dataset.rising=String(rising);tideButton.dataset.tideStep=String(step);tideButton.dataset.covered=String(view.covered);tideButton.querySelector('[data-tide-word]').textContent=view.flow;
    const levelWord=tideButton.querySelector('[data-tide-level]');if(levelWord)levelWord.textContent=view.water;
    tideButton.setAttribute('aria-label',`물때 다이얼. 지금은 ${rising?'밀물이에요. 물이 들어와 높아지고 있어요':'썰물이에요. 물이 빠져 낮아지고 있어요'}. ${view.water}, ${view.path}. 누르면 길이 잠길지 예측하고 직접 움직여 봐요. 학습용 관측 모형이에요.`);
  }
  // 물때 예측판: 두 장면을 먼저 예측한 뒤에만 물을 움직일 수 있고, 그 장면에 닿으면 예측과 견준다. 열려 있는 동안 물때는 저절로 흐르지 않는다.
  function syncLab(){
    if(!labOpen())return;
    const view=tideView(tidePhase),ready=!!(tideLab.guess.low&&tideLab.guess.high),busy=target!==null||midVoyage(pos,path),scene=tideSceneAt(view.level);
    if(ready&&scene)tideLab.seen[scene]=true;
    const key=[tideLab.guess.low,tideLab.guess.high,tideLab.seen.low,tideLab.seen.high,busy,view.flow,view.water].join();if(key===labKey)return;labKey=key;
    for(const row of tideLabEl.querySelectorAll('[data-tide-scene]')){
      const id=row.dataset.tideScene,guess=tideLab.guess[id],seen=tideLab.seen[id],truth=tideSceneTruth(id);
      row.querySelectorAll('[data-tide-guess]').forEach(button=>{button.setAttribute('aria-pressed',String(button.dataset.tideGuess===guess));button.disabled=seen;});
      row.dataset.result=seen?(guess===truth?'match':'differ'):'';
      row.querySelector('[data-tide-result]').textContent=seen?`${guess===truth?'예측과 같아요':'예측과 달라요'}. ${truth==='covered'?'물이 높으면 길이 잠겨요':'물이 낮으면 길이 드러나요'}.`:'';
    }
    tideLabEl.querySelector('[data-tide-move]').disabled=!ready||busy;
    tideLabEl.querySelector('[data-tide-now]').textContent=!ready?'두 장면을 모두 예측하면 물을 움직일 수 있어요.':busy?'이동을 마치면 물을 움직일 수 있어요.':`지금: ${view.flow} · ${view.water} · ${view.path}`;
  }
  const showLab=open=>{if(!tideLabEl)return;tideLabEl.hidden=!open;tideButton.setAttribute('aria-expanded',String(open));if(open){tideLabEl.querySelector('[data-tide-move]').value=String(Math.round((tidePhase%6+6)%6*4)/4);labKey='';syncLab();}};
  listen(tideButton,'click',()=>{showLab(!labOpen());cue?.('click');});
  listen(tideLabEl,'click',e=>{
    const guess=e.target.closest('[data-tide-guess]');
    if(guess){tideLab.guess[guess.closest('[data-tide-scene]').dataset.tideScene]=guess.dataset.tideGuess;cue?.('click');syncLab();}
    else if(e.target.closest('[data-tide-close]')){showLab(false);tideButton.focus({preventScroll:true});}
  });
  // 6(18:00)은 다시 물이 가장 낮은 때다. 한 바퀴 넘겨 06:00의 밀물로 읽히지 않게 바로 앞에서 멈춘다.
  listen(tideLabEl,'input',e=>{if(!e.target.matches('[data-tide-move]')||target!==null||midVoyage(pos,path))return;tideGoal=null;tidePhase=Math.min(+e.target.value,5.99);syncTide();syncLab();});
  listen(companion,'click',()=>{cancelTravel();guideOpen=true;message(next?'건물이나 오른쪽 아래 버튼을 누르면 함께 걸어가요.':'최종 보고서에서 우리가 찾은 기록을 연결해요.',true);});
  const modalObserver=new MutationObserver(()=>{if(artReady()&&paused()){clearInput();cancelTravel();}});modalObserver.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open','inert']});
  const observer=new ResizeObserver(size);observer.observe(wrap);size();raf=requestAnimationFrame(render);
  return{travel,dispose(){stopped=true;quietSteps();encounters.destroy();shells.destroy();cancelAnimationFrame(raf);clearTimeout(arrivalTimer);clearInput();observer.disconnect();modalObserver.disconnect();listeners.forEach(remove=>remove());buriSprite.onload=buriSprite.onerror=moa.onload=moa.onerror=null;artStatus.remove();}};
}
