// 2026-12-07 고도화: 도전 카드 놀이(선 잇기·분류·순서 맞추기)의 끌기와 이음선.
// 누르기와 키보드는 challenges.js의 data-action 버튼이 맡는다. 여기서는 포인터 끌기와 선 그리기만 한다.
const NS='http://www.w3.org/2000/svg';
// 끌어 놓은 직후의 click 한 번은 버린다(다시 그린 뒤에도 이어지게 모듈에 둔다).
let suppressUntil=0;
const curve=([x1,y1],[x2,y2])=>{const mid=(x1+x2)/2;return `M${x1} ${y1}C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}`;};
// 끌어 놓은 곳이 뜻하는 동작. 놓을 수 없는 곳이면 null.
export function dropAction(source,el){
 if(!source||!el)return null;
 if(source.dataset.challengeItem){
  const bin=el.closest('[data-action="challenge-bin"]')?.dataset.value??el.closest('.sort-card[data-in]')?.dataset.in;
  return bin&&bin!==(source.dataset.in??source.dataset.link)?{action:'challenge-drop',value:bin,extra:{itemId:source.dataset.challengeItem}}:null;
 }
 const slot=el.closest('[data-order-slot]'),placed=source.dataset.action==='challenge-unplace';
 if(slot)return slot.contains(source)?null:{action:'challenge-place',value:source.dataset.value,extra:{index:Number(slot.dataset.orderSlot)}};
 return placed&&el.closest('.order-pile')?{action:'challenge-unplace',value:source.dataset.value}:null;
}
export function mountCardPlay(app,send,sound){
 const play=app.querySelector('.challenge-play');if(!play)return ()=>{};
 const lines=play.querySelector('.link-lines');let drag=null,ghost=null,rubber=null;
 const center=(el,box)=>{const r=(el.querySelector('.link-dot')??el).getBoundingClientRect();return [r.left+r.width/2-box.left,r.top+r.height/2-box.top];};
 function draw(){
  if(!lines)return;const box=play.getBoundingClientRect();lines.setAttribute('viewBox',`0 0 ${box.width} ${box.height}`);
  const paths=[...play.querySelectorAll('.link-card[data-link]')].flatMap(card=>{
   const word=[...play.querySelectorAll('.link-word')].find(el=>el.dataset.value===card.dataset.link);if(!word)return [];
   const path=document.createElementNS(NS,'path');path.setAttribute('d',curve(center(card,box),center(word,box)));path.dataset.tone=card.dataset.tone;return [path];
  });
  lines.replaceChildren(...paths,...(rubber?[rubber]:[]));
 }
 draw();
 const watch=typeof ResizeObserver==='undefined'?null:new ResizeObserver(draw);watch?.observe(play);
 document.fonts?.ready.then(()=>{if(play.isConnected)draw();});
 const mark=el=>{play.querySelectorAll('.is-drop-target').forEach(old=>old.classList.remove('is-drop-target'));el?.classList.add('is-drop-target');};
 const zone=(source,el)=>dropAction(source,el)?(el.closest('[data-action="challenge-bin"],[data-order-slot],.order-pile')??play.querySelector('.sort-bin[data-value="'+CSS.escape(el.closest('.sort-card[data-in]')?.dataset.in??'')+'"]')):null;
 const down=e=>{
  if(e.button!==0||drag||e.isPrimary===false)return;const source=e.target.closest('.link-card,.sort-card,.order-card');if(!source||!play.contains(source))return;
  // interactions.js의 옛 끌기(같은 카드에 반응한다)가 겹쳐 돌지 않게 여기서 멈춘다.
  e.stopPropagation();const box=source.getBoundingClientRect();
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:e.clientX-box.left,dy:e.clientY-box.top,source,moved:false};
 };
 const move=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(!drag.moved){
   if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return;
   drag.moved=true;drag.source.setPointerCapture?.(e.pointerId);drag.source.classList.add('is-dragging');play.classList.add('is-dragging-card');sound?.('pickup');
   if(lines&&drag.source.classList.contains('link-card')){rubber=document.createElementNS(NS,'path');rubber.setAttribute('class','link-rubber');rubber.dataset.tone=drag.source.dataset.tone;delete drag.source.dataset.link;}
   else{const box=drag.source.getBoundingClientRect();ghost=drag.source.cloneNode(true);ghost.className+=' play-ghost';ghost.removeAttribute('data-action');ghost.style.width=box.width+'px';ghost.style.height=box.height+'px';ghost.setAttribute('aria-hidden','true');document.body.append(ghost);}
  }
  e.preventDefault();
  if(rubber){const box=play.getBoundingClientRect();rubber.setAttribute('d',curve(center(drag.source,box),[e.clientX-box.left,e.clientY-box.top]));draw();}
  else{ghost.style.left=e.clientX-drag.dx+'px';ghost.style.top=e.clientY-drag.dy+'px';}
  const el=document.elementFromPoint(e.clientX,e.clientY);mark(el&&play.contains(el)?zone(drag.source,el):null);
 };
 const end=(e,cancelled=false)=>{
  if(!drag||drag.id!==e.pointerId)return;const old=drag;drag=null;ghost?.remove();ghost=null;const hadRubber=!!rubber;rubber=null;
  old.source.classList.remove('is-dragging');play.classList.remove('is-dragging-card');mark(null);
  if(!old.moved)return;suppressUntil=performance.now()+250;
  const el=cancelled?null:document.elementFromPoint(e.clientX,e.clientY),drop=el&&play.contains(el)?dropAction(old.source,el):null;
  if(drop)send(drop.action,drop.value,drop.extra);
  // 선을 끌다가 빈 곳에 놓으면 원래 이음으로 되돌린다(화면을 다시 그려 data-link를 되살린다).
  else if(hadRubber)send('challenge-pick',old.source.dataset.value);
 };
 const cancel=e=>end(e,true);
 const click=e=>{if(performance.now()<suppressUntil){e.preventDefault();e.stopImmediatePropagation();}};
 app.addEventListener('pointerdown',down,true);app.addEventListener('pointermove',move);app.addEventListener('pointerup',end);app.addEventListener('pointercancel',cancel);app.addEventListener('click',click,true);
 return ()=>{watch?.disconnect();ghost?.remove();app.removeEventListener('pointerdown',down,true);app.removeEventListener('pointermove',move);app.removeEventListener('pointerup',end);app.removeEventListener('pointercancel',cancel);app.removeEventListener('click',click,true);};
}
