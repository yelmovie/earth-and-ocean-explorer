// 1장 비교(s1b): 지도 칸을 손가락으로 문질러 칠하고, 좁은 세로 화면에서는 지도를 반쪽씩 크게 본다.
// 칸을 칠할 때마다 화면을 다시 그리므로(main.js area-cell) 붓과 반쪽 상태는 모듈에 둔다.
import { areaCellsWrong, areaReasonRight } from './state.js';
let brush=null,half='w',markKey='',nudge=null;
const pressed=cell=>cell.getAttribute('aria-pressed')==='true';

export function mountAreaPaint(app,on,d){
 const map=app.querySelector('.area-map');if(!map){nudge=null;return;}
 // 「설명 확인」이 틀렸으면 안내 글이 가리키는 곳(지도 → 2번 질문 → 3번 질문 순, stageMistake와 같은 순서)만 짧게 흔든다. 세 번째(정답 보기)는 반짝임이 대신한다.
 if(nudge&&performance.now()-nudge.at<1500&&!map.closest('.revealing'))(nudge.part==='map'?app.querySelector('.area-map-box'):app.querySelector(`[data-field="${nudge.part}"]`)?.closest('.question-step'))?.classList.add('area-nudge');
 nudge=null;
 on(app,'click',e=>{if(e.target.closest('[data-action="complete"]')&&d)nudge={at:performance.now(),part:areaCellsWrong(d).length?'map':d.conclusion!=='sea'?'conclusion':!areaReasonRight(d)?'areaReason':null};},true);
 const cols=+map.querySelector('.area-grid').style.getPropertyValue('--cols'),sideOf=cell=>cell.dataset.value%cols<cols/2?'w':'e';
 const marks=[...map.querySelectorAll('.area-cell:is(.recheck,.reveal)')],key=marks.map(cell=>cell.className+cell.dataset.value).join(); // 테두리(다시 보기)와 반짝임(정답 보기)을 구분한다
 // 다시 볼 칸이 새로 생겼는데 지금 보는 반쪽에 하나도 없으면 그 칸이 있는 쪽을 보여 준다.
 if(key!==markKey&&marks.length&&!marks.some(cell=>sideOf(cell)===half))half=sideOf(marks[0]);
 markKey=key;
 const show=()=>{map.dataset.half=half;for(const button of app.querySelectorAll('[data-area-half]')){const side=button.dataset.areaHalf;button.setAttribute('aria-pressed',String(side===half));button.classList.toggle('has-mark',marks.some(cell=>sideOf(cell)===side));}};
 show();
 on(app,'click',e=>{const side=e.target.closest('[data-area-half]')?.dataset.areaHalf;if(side){half=side;show();}});
 // 붓: 처음 누른 칸이 비어 있으면 칠하는 붓, 칠해져 있으면 지우는 붓이 된다. 칸을 벗어나지 않으면 평소처럼 한 번 누르기다.
 const paint=value=>{const cell=app.querySelector(`.area-cell[data-value="${value}"]:not(:disabled)`);if(cell&&pressed(cell)!==brush.on)cell.click();};
 on(app,'pointerdown',e=>{const cell=e.isPrimary&&e.button===0&&e.target.closest?.('.area-cell:not(:disabled)');if(cell)brush={id:e.pointerId,start:cell.dataset.value,on:!pressed(cell),x:e.clientX,y:e.clientY,moved:false};});
 on(app,'pointermove',e=>{
  if(brush?.id!==e.pointerId)return;
  // 빠르게 그어도 칸을 건너뛰지 않게 지난 자리부터 조금씩 따라간다.
  const steps=Math.max(1,Math.ceil(Math.hypot(e.clientX-brush.x,e.clientY-brush.y)/12)),from={x:brush.x,y:brush.y};
  for(let i=1;i<=steps;i++){
   const value=document.elementFromPoint(from.x+(e.clientX-from.x)*i/steps,from.y+(e.clientY-from.y)*i/steps)?.closest('.area-cell')?.dataset.value;
   if(value===undefined||(!brush.moved&&value===brush.start))continue;
   if(!brush.moved){brush.moved=true;paint(brush.start);}
   paint(value);
  }
  brush.x=e.clientX;brush.y=e.clientY;
 });
 const end=e=>{if(brush?.id===e.pointerId)brush=null;};
 on(app,'pointerup',end);on(app,'pointercancel',end);
}
