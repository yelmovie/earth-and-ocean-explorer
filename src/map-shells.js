import {icon} from './icons.js';
import {chapters} from './data.js';

// 지도 길에서 줍는 조개껍데기 10종(보너스, 학습 진행·인증서·성취 카드와 무관).
// 장마다 두 개. 그 장 탐사를 마치기 전에는 궁금 질문만, 마친 뒤에는 개념을 보여 준다(답을 미리 알려 주지 않는다).
// x,y는 960×540 섬 좌표: 걸을 수 있는 길·광장에서 건물 그림·이름표·악당이 서 있는 자리·주민·출발 일행을 피한 곳(tests/map-shells.test.js가 확인).
// 4장 길은 등대 그림·이름표·악당·짱이가 다 차지해서 4장 조개 둘은 광장 둘레에 둔다(where).
const base=`${import.meta.env?.BASE_URL??'/'}assets/shells/`;
export const MAP_SHELLS=[
  {id:'scallop',name:'가리비',chapter:1,x:290,y:200,concept:'지구를 둘러싼 공기를 대기라고 해요.',wonder:'지구를 둘러싸고 있는 것은 무엇일까요? 지구 관측소에서 알아봐요.'},
  {id:'cockle',name:'꼬막',chapter:1,x:364,y:217,concept:'지구 표면에서는 바다가 육지보다 넓어요.',wonder:'육지와 바다 중 어느 쪽이 더 넓을까요? 지구 관측소에서 세어 봐요.'},
  {id:'manila',name:'바지락',chapter:2,x:605,y:204,concept:'물이 수증기로 바뀌는 것을 증발이라고 해요.',wonder:'물을 가열하면 물은 어떻게 될까요? 물 표본 실험실에서 지켜봐요.'},
  {id:'hardclam',name:'백합',chapter:2,x:537,y:222,concept:'바닷물이 증발하면 녹아 있던 소금 등이 남아요.',wonder:'바닷물을 가열해 물이 줄어들면 무엇이 남을까요? 물 표본 실험실에서 확인해요.'},
  {id:'razor',name:'맛조개',chapter:3,x:564,y:187,concept:'땅의 생김새를 지형이라고 해요.',wonder:'바닷가 땅은 어디나 똑같이 생겼을까요? 해안 조사구역에서 살펴봐요.'},
  {id:'mussel',name:'홍합',chapter:3,x:671,y:192,concept:'해안에는 모래사장, 절벽, 동굴 같은 여러 지형이 있어요.',wonder:'고운 모래가 쌓인 곳과 가파른 바위는 뭐라고 부를까요? 해안 조사구역에서 찾아봐요.'},
  {id:'penshell',name:'키조개',chapter:4,x:407,y:222,where:'광장 둘레',concept:'바닷물이 들어오며 높아지는 변화는 밀물이에요.',wonder:'같은 곳의 바닷물 높이는 늘 그대로일까요? 밀물·썰물 관측소에서 재 봐요.'},
  {id:'eggcockle',name:'새조개',chapter:4,x:481,y:275,where:'광장 둘레',concept:'바닷물이 빠지며 낮아지는 변화는 썰물이에요.',wonder:'물에 잠겼던 길이 다시 드러나기도 할까요? 밀물·썰물 관측소에서 비교해 봐요.'},
  {id:'oyster',name:'굴',chapter:5,x:369,y:283,concept:'갯벌은 게, 짱뚱어, 갈대 같은 여러 생물이 사는 곳이에요.',wonder:'갯벌의 작은 구멍과 발자국은 누구의 흔적일까요? 갯벌 탐사구역에서 따라가 봐요.'},
  {id:'pearl',name:'진주조개',chapter:5,x:408,y:265,concept:'갯벌의 생물과 생물이 사는 곳을 함께 지켜야 해요.',wonder:'갯벌에서 생물을 만나면 어떻게 해야 할까요? 갯벌 탐사구역에서 약속을 정해 봐요.'},
].map(shell=>({...shell,art:`${base}${shell.id}.webp`}));
// 길 가장자리(가운데에서 14)에 서 있어도 닿는 거리.
export const SHELL_PICK=24;
const total=MAP_SHELLS.length;
const byId=id=>MAP_SHELLS.find(shell=>shell.id===id);

// 저장된 조개 목록: 아는 id만, 주운 순서대로, 중복 없이.
export const normalizeShells=value=>Array.isArray(value)?[...new Set(value.filter(id=>typeof id==='string'&&byId(id)))]:[];
export const shellInReach=(hero,collected)=>hero?MAP_SHELLS.find(shell=>!collected.includes(shell.id)&&Math.hypot(shell.x-hero.x,shell.y-hero.y)<=SHELL_PICK)??null:null;
// done(장 번호): 그 장 탐사를 마쳤는가(교사 미리보기는 늘 참).
export const shellNote=(shell,done)=>done(shell.chapter)?{label:'개념',text:shell.concept}:{label:'궁금해요',text:shell.wonder};
const tag=note=>`<span class="shell-tag${note.label==='개념'?' is-concept':''}">${note.label}</span>`;

// 머리줄 성취 카드 칸 옆의 조개 바구니: 주운 조개가 겹쳐 쌓이고 개수가 보인다. fresh는 방금 주운 조개를 톡 튀게 한다.
export function shellChipHtml(collected=[],fresh=false){
  const got=normalizeShells(collected),count=got.length;
  const pile=got.map((id,i)=>`<img src="${byId(id).art}" alt="" draggable="false"${fresh&&i===count-1?' class="is-new"':''}>`).join('')||'<i>?</i>';
  return `<button type="button" class="shell-chip${count===total?' is-complete':''}" data-shell-book aria-label="조개 바구니 ${count}/${total}개, 조개 수첩 열기" title="조개 ${count}/${total}"><span class="shell-pile" aria-hidden="true">${pile}</span><b>${count}<small>/${total}</small></b></button>`;
}
// 조개 수첩: 주운 조개는 그림·이름·개념(또는 궁금 질문), 안 주운 칸은 물음표와 찾을 곳.
export function shellBookHtml(collected,done){
  return `<ul class="shell-book-list">${MAP_SHELLS.map(shell=>{
    if(!collected.includes(shell.id))return `<li class="shell-cell"><i aria-hidden="true">?</i><div><b>아직 못 주운 조개</b><p>${shell.where??`${chapters[shell.chapter-1].title} 가는 길`}에서 찾아봐요.</p></div></li>`;
    const note=shellNote(shell,done);
    return `<li class="shell-cell is-found"><img src="${shell.art}" alt="" draggable="false"><div><b>${shell.name}</b>${tag(note)}<p>${note.text}</p></div></li>`;
  }).join('')}</ul>`;
}

/**
 * 지도 위 조개 층. mountMapEncounters와 같은 꼴: 만들 때 값을 받고, 매 프레임 update, 끝날 때 destroy.
 * 세계 좌표로 줍기를 판정하고, project로 받은 화면 좌표는 그림 자리에만 쓴다. 저장은 부른 쪽(onPick)이 한다.
 */
export function mountMapShells({host,collected=[],done=()=>false,onPick=()=>{},tone=()=>{},blocked=()=>false}){
  const doc=host.ownerDocument,handles=new AbortController(),{signal}=handles;
  const got=normalizeShells(collected);
  const still=()=>Boolean(doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const layer=doc.createElement('div');layer.className='map-shell-layer';layer.hidden=true;host.append(layer);
  const sprites=new Map(MAP_SHELLS.filter(shell=>!got.includes(shell.id)).map(shell=>{
    const el=doc.createElement('span');el.className='map-shell';el.dataset.shell=shell.id;el.setAttribute('aria-hidden','true');
    el.style.backgroundImage=`url("${shell.art}")`;layer.append(el);return [shell.id,el];
  }));
  // 줍자마자 뜨는 조개 카드: 지도 조작을 막지 않고, 「확인」으로만 닫힌다(시간으로 사라지지 않는다).
  const card=doc.createElement('section');card.className='map-shell-card';card.hidden=true;card.setAttribute('aria-label','주운 조개');
  card.innerHTML='<img alt="" draggable="false"><div aria-live="polite"><b></b><p></p></div><button type="button">확인</button>';
  host.append(card);
  card.querySelector('button').addEventListener('click',()=>{card.hidden=true;host.querySelector('canvas,[tabindex="0"]')?.focus({preventScroll:true});},{signal});
  let book=null;
  doc.addEventListener('click',event=>{
    if(book||!event.target.closest?.('[data-shell-book]'))return;
    tone('page');
    book=doc.createElement('dialog');book.className='settings-modal shell-book';book.setAttribute('aria-label','조개 수첩');
    book.innerHTML=`<div class="modal-head"><h2>조개 수첩 <small>${got.length}/${total}</small></h2><button class="icon-button" aria-label="닫기">${icon('close')}</button></div><div class="settings-body"><p class="shell-book-lead">길에 떨어진 빈 껍데기를 주워 모아요. 탐사를 마친 곳의 조개는 개념을 알려 줘요.</p>${shellBookHtml(got,done)}</div>`;
    book.querySelector('button').onclick=()=>book.close();
    book.addEventListener('close',()=>{book.remove();book=null;doc.querySelector('[data-shell-book]')?.focus();},{once:true});
    doc.body.append(book);book.showModal();
  },{signal});
  function pick(shell){
    got.push(shell.id);onPick(shell.id);tone('pickup');
    const el=sprites.get(shell.id);sprites.delete(shell.id);
    if(still())el.remove();else{el.classList.add('is-picked');el.addEventListener('animationend',()=>el.remove(),{once:true});}
    const note=shellNote(shell,done);
    card.querySelector('img').src=shell.art;
    card.querySelector('b').innerHTML=`${shell.name} 껍데기를 주웠어요! ${tag(note)}`;
    card.querySelector('p').textContent=note.text;
    card.hidden=false;
    const chip=doc.querySelector('[data-shell-book]');if(chip)chip.outerHTML=shellChipHtml(got,true);
  }
  let size=0;
  function update({hero,project,scale=1}){
    const px=Math.round(Math.max(30,19*scale));
    if(px!==size){size=px;layer.style.setProperty('--shell-size',`${px}px`);}
    for(const [id,el] of sprites){const p=project(byId(id));el.style.translate=`${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`;}
    layer.hidden=false; // 자리가 정해진 뒤에 보인다(그전에는 모두 왼쪽 위 구석에 있다)
    // 한 번에 한 장: 카드를 「확인」으로 닫아야 다음 조개를 줍는다(개념을 못 읽은 채 다음 카드로 덮이지 않게).
    if(blocked()||!card.hidden)return;
    const shell=shellInReach(hero,got);if(shell)pick(shell);
  }
  return {update,destroy(){handles.abort();book?.close();layer.remove();card.remove();}};
}
