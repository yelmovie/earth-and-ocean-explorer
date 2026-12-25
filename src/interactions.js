import { creatures, terrains, timeLabel } from './data.js';
import { icon } from './icons.js';
import { mountTide, setWipe, showTideTime } from './upgrade-tide.js';
import { syncLabStation } from './upgrade-lab.js';
import { mountAreaPaint } from './upgrade-earth.js';
import { lensPeek, lensRect, lensLand } from './upgrade-flat.js';
import { mountCoastAim } from './coast-aim.js';

// Pointer Events support pen, mouse and touch; a short press still uses the
// existing two-tap/keyboard path. No learning credit is awarded by animation.
export function mountInteractions(app,ctx){
 const {state,save,render,sound,tideScene}=ctx,m=/^s([1-5])([abcd])$/.exec(state.route);
 if(!m)return ()=>{};const n=+m[1],step=m[2],d=state.drafts[n];
 let drag=null,suppressUntil=0;
 app.querySelectorAll('[data-challenge-item]').forEach(el=>el.draggable=false);
 const listeners=[];const on=(el,type,fn,options)=>{el?.addEventListener(type,fn,options);listeners.push(()=>el?.removeEventListener(type,fn,options));};
 function updateLabStatus(){
  const status=app.querySelector('[data-lab-status]');if(!status)return;
  const inputs=['fresh','sea','heatFresh','heatSea'].map(field=>app.querySelector(`input[data-field="${field}"]`));if(inputs.some(input=>!input))return;
  const [fresh,sea,heatFresh,heatSea]=inputs.map(input=>Number(input.value)),sameAmount=fresh===sea,sameHeat=heatFresh===heatSea;
  status.classList.toggle('ready',sameAmount&&sameHeat);status.textContent=!sameAmount?'조건 확인 · 물의 양이 달라요.':!sameHeat?'조건 확인 · 가열 세기가 달라요.':'조건 확인 · 양·세기 같음 · 같은 시간 후 함께 종료';
 }
 updateLabStatus();
 on(app,'click',e=>{
  if(performance.now()<suppressUntil){e.preventDefault();e.stopImmediatePropagation();}
 },true);
 function preview(el){const field=el.dataset.field;if(field==='time'){showTideTime(app,+el.value);
  }else if(['fresh','sea','heatFresh','heatSea'].includes(field)){syncLabStation(el);sound(field.startsWith('heat')?'click':'drop');updateLabStatus();}
 }
 on(app,'input',e=>{if(e.target.matches('input[data-field]'))preview(e.target);if(e.target.matches('[data-compare]')){setWipe(app,+e.target.value);if(!e.detail?.auto)markCompared(+e.target.value);}});
 mountTide(app,on);
 mountAreaPaint(app,on,n===1?d:null);
 if(n===3&&step==='b')mountCoastAim(app,on,d);
 // Sliding the A·B line across the pole or the rock records that comparison; the buttons stay as a tap alternative.
 function markCompared(v){
  if(n!==4||step!=='b')return;const hit=v>=60&&v<=76?'pole':v>=22&&v<=46?'rock':null;
  if(!hit||d.markers.includes(hit))return;d.markers.push(hit);save();sound('scan');
  if(d.markers.length>1)app.querySelector('.work-panel.is-locked')?.classList.remove('is-locked');
  const el=app.querySelector(`[data-action="marker"][data-value="${hit}"]`);if(el){el.classList.add('selected');el.textContent=`✓ ${hit==='pole'?'기둥':'바위'}에서 비교함`;}
  app.querySelector('[data-compare]')?.dispatchEvent(new Event('change',{bubbles:true}));
 }
 on(app,'pointerdown',e=>{
  if(e.button!==0||drag||e.isPrimary===false)return;const coast=e.target.closest('.coast-view'),lens=e.target.closest('.survey-lens');
  if(!lens&&(!coast||e.target.closest('button,input,label')))return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,coast,lens,startPan:d.pan,moved:false};
  (coast||lens).setPointerCapture?.(e.pointerId);
 });
 on(app,'pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moved&&Math.hypot(dx,dy)<9)return;drag.moved=true;e.preventDefault();
  if(drag.coast){
   const box=drag.coast.getBoundingClientRect();const pan=Math.max(0,Math.min(100,drag.startPan-dx/box.width*100));d.pan=pan;drag.coast.style.backgroundPosition=`${pan}% center`;
   drag.coast.querySelectorAll('.hotspot').forEach((el,i)=>{const initial=terrains[i].x;el.style.left=`${Math.max(6,Math.min(94,initial*1.2-pan*.2))}%`;});
  }else if(drag.lens){
   const area=drag.lens.closest('.mudflat-view'),box=area.getBoundingClientRect(),x=Math.max(8,Math.min(92,(e.clientX-box.left)/box.width*100)),y=Math.max(15,Math.min(85,(e.clientY-box.top)/box.height*100));
   drag.lens.style.left=`${x}%`;drag.lens.style.top=`${y}%`;drag.lens.style.backgroundPosition=`${x}% ${y}%`;drag.near=creatures.find(c=>Math.hypot(c.x-x,(c.y-y)*box.height/box.width)<13);
   lensPeek(drag.lens,drag.near,d.found);
  }
 });
 function end(e,cancelled=false){
  if(!drag||drag.id!==e.pointerId)return;const old=drag;drag=null;
  if(!old.moved||cancelled)return;suppressUntil=performance.now()+200;
  if(old.coast){save();sound('scan');}
  else if(old.near){const from=lensRect(app);d.selected=old.near.id;save();render();lensLand(app,from);sound('scan');}
  else if(old.lens&&d.selected){const from=lensRect(app);render();lensLand(app,from);}   // 빈 곳에 놓으면 고른 흔적으로 돌아온다
 }
 on(app,'pointerup',end);on(app,'pointercancel',e=>end(e,true));on(app,'lostpointercapture',e=>end(e,true));
 return ()=>{listeners.forEach(fn=>fn());drag=null;};
}

export function tideComparison(a,b,scene){return `<div class="tide-wipe" style="--wipe:50%"><div class="tide-wipe-before">${scene(a)}</div><div class="tide-wipe-after">${scene(b)}</div><div class="wipe-line"><span class="wipe-handle" aria-hidden="true">${icon('back')}${icon('arrow')}</span></div><input class="wipe-range" type="range" min="0" max="100" value="50" data-compare aria-label="A와 B 장면 비교선. 좌우로 움직여요"><span class="wipe-label label-a">A · ${timeLabel(a)}</span><span class="wipe-label label-b">B · ${timeLabel(b)}</span></div>`;}
