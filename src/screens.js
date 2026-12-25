import { certificatePaper } from './certificate.js';
import { activityControls } from './activity-flow.js';
import { companion } from './companion.js';
import { tideComparison } from './interactions.js';
import { tideParts, tideObserve } from './upgrade-tide.js';
import { aimAt } from './coast-aim.js';
import { challengeScreen } from './challenges.js';
import { icon } from './icons.js';
import { shuffled } from './shuffle.js';
import { challenges, CHAPTER_TASKS } from './challenge-data.js';
import { chapters, sites, terrains, creatures, finalCases, asset, tideHeight, timeLabel, AREA_GRID } from './data.js';
import { aReady, canAccess, allLinked, tideIntervalDirection, earthProgress, areaReasonRight } from './state.js';
import { achievementPanel } from './achievement.js';
import { specimen } from './specimens.js';
import { illustration } from './illustrations.js';
import { hubResidents } from './hub-world.js';
import { labBench, labDiff, labQuestion, LAB_DIFF } from './upgrade-lab.js';
import { LENS_HOME, lensSpot, lensZoom } from './upgrade-flat.js';
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const btn = (label, action, value = '', cls = '', disabled = false) => `<button class="${cls}" data-action="${action}" data-value="${esc(value)}" ${disabled ? 'disabled' : ''}>${label}</button>`;
export const character = (who = 'buri', cls = '') => `<img class="character ${who} ${cls}" src="${illustration(who)}" alt="${who === 'buri' ? '탐사원 부리' : '탐사원 짱이'}" decoding="async" draggable="false">`;
const choose = (field, options, value, off = false) => `<div class="choices">${options.map(([v,l]) => `<button class="choice ${value === v ? 'selected' : ''}" data-action="choose" data-field="${field}" data-value="${esc(v)}" aria-pressed="${value === v}"${off ? ' disabled' : ''}><span class="choice-dot"></span>${esc(l)}</button>`).join('')}</div>`;
const select = (label, field, options, value) => `<label class="select-label"><span class="select-title">${esc(label)}</span><select data-field="${field}" aria-label="${esc(label)}"><option value="">특징 고르기</option>${options.map(([v,l]) => `<option value="${esc(v)}" ${String(v) === String(value) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
const note = text => `<button type="button" class="field-note" data-note="${esc(text)}">더 알아보기</button>`;
const progress = (value,max,label) => `<div class="mini-progress"><span>${label}</span><b>${value} / ${max}</b><div><i style="width:${value/max*100}%"></i></div></div>`;
const go = (text, route, disabled = false) => btn(text, 'go', route, 'primary', disabled);

// 3장 비교(2026-12-07 밤): 틀리게 고른 특징에는 ✓를 달지 않는다(사진 아래 「다시 확인」 쪽지로만 보인다). 세 번 틀리면 고른 보기에 「다시 보기」 표시.
// 막기(2026-12-26): 보기는 사진마다 섞고(사진 차례 = 보기 차례였다), 틀리면 그 사진을 다시 눌러 볼 때까지 잠근다(review.coastLock, 저장 안 함).
function coastChoices(focus, missed = [], lock = false) {
  const marked = missed.length >= 3 ? new Set(missed) : new Set();
  return `<div class="choices">${shuffled(terrains, 'coast-feature:' + focus.id).map(x => `<button class="choice${marked.has(x.feature) ? ' recheck' : ''}" data-action="choose" data-field="features.${focus.id}" data-value="${esc(x.feature)}" aria-pressed="false"${lock ? ' disabled' : ''}><span class="choice-dot"></span>${esc(x.feature)}${marked.has(x.feature) ? '<small class="option-recheck">다시 보기</small>' : ''}</button>`).join('')}</div>`;
}
function coastPhotoStyle(terrain, record) {
  if (record?.photoVersion === 2) {
    return `background-image:url('${illustration(`coast-${terrain.id}`)}');background-position:center;background-size:cover`;
  }
  return `background-image:url('${asset('coast')}');background-position:${terrain.position}`;
}

function conservationMessage(s) {
  const record = s.evidence[5]?.data;
  const observed = creatures.filter(creature => record?.found?.includes(creature.id)).map(creature => creature.name);
  if (!observed.length) return '갯벌 생물을 관찰하면 보호 메시지를 작성할 수 있음.';
  return `${observed.join('·')}의 특징을 관찰함. 갯벌은 생물의 집이므로 구멍과 갈대를 건드리지 않고 쓰레기는 되가져감.`;
}

export function home(s) {
  const firstObservation = s.drafts[1];
  const started = s.resume !== 'hub' || s.storyVideos?.intro || s.completed.length || firstObservation.samples.length || firstObservation.atmosphere;
  const deck = `${import.meta.env?.BASE_URL ?? '/'}assets/home-deck-title.webp`;
  return `<section class="title-screen">
    <img class="title-bg" src="${deck}" alt="" decoding="async" fetchpriority="low" draggable="false">
    <div class="title-shade" aria-hidden="true"></div>
    <h1 class="title-brand"><img class="title-logo-art" src="${asset('logo-title')}" alt="푸른행성 조사본부" fetchpriority="high" draggable="false"></h1>
    <div class="title-friends">${character('buri')}${character('jjang')}</div>
    <div class="title-actions">
      <button class="title-primary ${started ? 'title-continue' : 'title-start'}" data-action="go" data-value="${esc(s.resume)}">${started ? '이어 하기' : '시작하기'} ${icon('arrow')}</button>
      ${started ? `<button class="title-start title-restart" data-action="restart">${icon('reset')} 새로 시작</button>` : ''}
    </div>
    <p class="title-credit">기획·제작: 옐샘 &amp; ⓒ 아이스크림미디어</p>
  </section>`;
}
export function hub(s) {
  const finalOpen = s.completed.length === 5 || s.settings.unlockAll;
  const next = chapters.find(c => !s.completed.includes(c.id));
  const destination = finalOpen ? '최종 보고서' : next.title;
  // 지도 HUD 그림(public/assets/map-ui). 글자는 그림에 넣지 않고 여기서 올린다.
  const art = (name, cls = '') => `<img class="${cls}" src="${asset(`map-ui/${name}`)}" alt="" draggable="false">`;
  return `<section class="hub-page">
    <h1 class="sr-only">푸른섬 탐사 지도</h1>
    <div class="map-wrap">
      <canvas id="hub-map" width="960" height="540" tabindex="0" aria-label="푸른섬 탐사 지도. 지도를 끌어 둘러보고, 방향키나 WASD로 걸어요."></canvas>
      <div class="hub-labels">${chapters.map(c => {
        const done = s.completed.includes(c.id);
        const locked = !canAccess(s, `s${c.id}a`);
        const current = !finalOpen && c.id === next?.id;
        const status = done ? '복구 완료' : locked ? '잠김' : '이동하기';
        return `<button class="hub-building-label${done ? ' is-done' : ''}${locked ? ' is-locked' : ''}${current ? ' is-current' : ''}" data-hub-stage="${c.id}" data-action="travel" data-value="${c.id}" aria-label="${esc(c.title)}. ${status}" title="${esc(c.title)}">${art(done ? 'badge-check' : locked ? 'badge-lock' : 'badge-pin', 'hub-badge')}<b>${esc(c.title)}</b></button>`;
      }).join('')}</div>
      ${hubResidents.map(r => `<button class="hub-resident" hidden data-hub-resident="${r.id}" aria-label="${r.name}에게 말 걸기">${art('badge-chat')}</button>`).join('')}
      <div id="arrival" class="arrival" aria-live="polite"></div>
      <button type="button" class="hub-tide" data-hub-tide data-rising="true" aria-label="물때 다이얼"><span class="hub-tide-dial" aria-hidden="true"><span class="hub-tide-port">${art('dial-back', 'hub-tide-back')}${art('dial-water', 'hub-tide-water')}</span>${art('dial-ring', 'hub-tide-ring')}</span><span class="hub-tide-text" aria-hidden="true"><span class="hub-tide-words"><b data-tide-word>밀물</b><small data-tide-level>물 낮음</small></span>${art('tide-arrow', 'hub-tide-arrow')}</span></button>
      <section class="hub-tide-lab" data-tide-lab hidden aria-label="물때 예측">
        <h2>갯벌 길이 물에 잠길까요? 먼저 예측해요</h2>
        ${[['low', '물이 가장 낮을 때'], ['high', '물이 가장 높을 때']].map(([id, label]) => `<div class="tide-lab-row" data-tide-scene="${id}"><b>${label}</b><span role="group" aria-label="${label} 예측"><button type="button" data-tide-guess="open" aria-pressed="false">드러나요</button><button type="button" data-tide-guess="covered" aria-pressed="false">잠겨요</button></span><em data-tide-result role="status"></em></div>`).join('')}
        <label class="tide-lab-move"><span>직접 움직여 확인해요</span><input type="range" data-tide-move min="0" max="6" step="0.25" value="0" disabled aria-label="물 높이 움직이기"><small aria-hidden="true">물 낮음 <i>물 높음</i> 물 낮음</small></label>
        <p data-tide-now role="status"></p>
        <button type="button" class="tide-lab-close" data-tide-close>닫기</button>
      </section>
      <div class="hub-next-stack">
        <div class="hub-view-tools" role="group" aria-label="지도 보기 도구">
          <button type="button" class="icon-button" data-hub-hand aria-pressed="false" aria-label="손으로 지도 움직이기" title="손으로 지도 움직이기">${icon('hand')}</button>
          <button type="button" class="icon-button" data-hub-overview aria-pressed="false" aria-label="지도 전체 보기" title="지도 전체 보기">${icon('map')}</button>
        </div>
        <button class="hub-next${finalOpen ? '' : ' map-next-cue'}" data-action="${finalOpen ? 'go' : 'travel'}" data-value="${finalOpen ? 'report' : next.id}" aria-label="${esc(destination)} ${finalOpen ? '살펴보기' : '이동하기'}"><span>${esc(destination)}</span>${icon('arrow')}</button>
      </div>
      <button class="hub-companion" data-hub-guide aria-label="모아에게 다음 할 일 물어보기" title="모아에게 물어보기">${art('badge-chat')}</button>
    </div>
  </section>`;
}
export function learning(s,n,step,review={}) {
  if(step==='c'||step==='d')return challengeScreen(s,n,step);
  const c=chapters[n-1],practice=step==='b'&&!aReady(s,n);
  return `<section class="learning"><div class="page-heading"><div><p class="stage-location">${c.title}</p><h1>${c.steps[step==='a'?0:1]}</h1></div><nav class="step-tabs" aria-label="탐사 단계">${['a','b','c','d'].map((p,i)=>btn(`${canAccess(s,`s${n}${p}`)?'':icon('lock','tab-lock')}${i+1}. ${['관찰','비교','도전','적용'][i]}`,'go',`s${n}${p}`,step===p?'active':'',!canAccess(s,`s${n}${p}`))).join('')}</nav></div>${practice?'<div class="practice-banner">연습 · 관찰을 마치면 내 기록으로 저장돼요.</div>':''}<div class="activity${review.predict?' predicting':''}" data-chapter="${n}">${review.predict?`<div class="predict-card" role="group" aria-labelledby="predict-q"><p id="predict-q">${icon('compass')}${esc(review.predict[1])}</p><div class="choices predict-choices">${review.predict[2].map(([id,label])=>btn(esc(label),'predict',id,'choice')).join('')}</div></div>`:''}${stageScreen(s,n,step,practice,review)}</div><footer class="mission-footer">${companion(s,n,step)}<p id="hint" class="activity-guide" role="status"></p>${activityControls(`s${n}${step}`,s.settings.showAutoplay)}${step==='a'?btn('다음 · 비교하기 →','next',n,'primary'):btn('다음 · 도전하기 →','complete',n,'primary')}</footer></section>`;
}
function stageScreen(s,n,step,practice,review) {
  const d=s.drafts[n];
  if(n===1 && step==='a') return earthObservation(d);
  if(n===1) return areaCompare(d,review);
  if(n===2&&step==='a') return `<div class="work-panel lab">${labBench(d,'set')}</div><aside class="work-panel lab-ask"><h2>가열 뒤 무엇이 남을까?</h2><p class="lab-readiness sr-only" data-lab-status role="status"></p>${choose('prediction',[['same','두 물에 남는 것이 같을 것 같아'],['different','두 물에 남는 것이 다를 것 같아']],d.prediction)}${note('예상은 틀려도 괜찮아. 다음 화면에서 증거로 확인해 보자. 실제 가열은 어른과 안전하게 해야 해.')}</aside>`;
  // 2장 비교: 결론 질문은 가열해 본 뒤에만 나온다. 보기 글(흰 물질)이 가열 전에 결과를 알려 주지 않게(2026-12-11).
  // 막기(2026-12-26): 틀리면 보기가 잠기고 「가열 전 보기」와 「가열 후 보기」를 둘 다 다시 눌러 봐야 열린다(review.labLock = 이미 다시 본 쪽, 저장 안 함). 세 물음의 보기는 섞는다.
  // 다시 볼 차례는 틀림 글이 먼저 가리키는 그림부터(남은 물질을 틀리면 「가열 후 보기」), 안내 줄도 지금 빛나는 단추를 말한다(12-26 운영 점검).
  if(n===2) {const lock=review.labLock,order=!labDiff(d)&&d.residue!=='sea'?['after','before']:['before','after'],look=lock&&order.find(v=>!lock.includes(v)),view=(v,label,off)=>btn(label,'experiment-view',v,`${d.view===v?'active':''}${look===v?' look-again':''}`,off).replace('<button ',look===v?`<button data-hint="「${label}」를 눌러 두 그릇을 다시 견줘요." `:'<button ');
    return `<div class="work-panel lab"><div class="segment">${view('before','가열 전 보기',false)}${view('after','가열 후 보기',!d.heated)}</div>${labBench(d,d.heated&&d.view==='after'?'after':'heat')}<p class="prediction-recall">내 예상: <b>${d.prediction==='same'?'남는 것이 같을 것 같아':d.prediction==='different'?'남는 것이 다를 것 같아':'연습용 실험'}</b></p></div><aside class="work-panel lab-ask">${d.heated&&labDiff(d)?(d.fix===labDiff(d)?`<div class="lab-fix"><h2>${labQuestion(d)}</h2><p>✓ ${LAB_DIFF[d.fix]} 같게 맞춰 다시 해요.</p></div>${btn('준비 화면에서 맞추기 →','go','s2a','primary lab-refit')}`:`<div class="lab-fix"><h2>${labQuestion(d)}</h2><p>무엇을 같게 맞추고 다시 해 볼까요?</p></div>${choose('fix',shuffled([['amount','물의 양을 같게'],['heat','가열 세기를 같게'],['both','물의 양과 가열 세기를 모두 같게']],'lab-fix'),d.fix,!!lock)}`):d.heated||d.residue?`<details class="question-step" name="lab-result" ${!d.residue?'open':''}><summary>1. 남은 물질 ${d.residue?'<i class="step-picked" aria-hidden="true"></i>':''}</summary>${choose('residue',shuffled([['same','두 물 모두 같은 양의 흰 물질이 남았어'],['sea','바닷물 쪽에 흰 물질이 더 뚜렷하게 남았어']],'lab-residue'),d.residue,!!lock)}</details><details class="question-step" name="lab-result" ${d.residue?'open':''}><summary>2. 이유 설명 ${d.reason?'<i class="step-picked" aria-hidden="true"></i>':''}</summary>${choose('reason',shuffled([['dissolved','바닷물에 소금 등 물질이 녹아 있었어'],['created','가열 장치가 소금을 새로 만들었어']],'lab-reason'),d.reason,!!lock)}</details>`:''}${note('가열 전후 그림을 오가며 물과 그릇 바닥이 어떻게 달라졌는지 살펴봐요.')}</aside>`;}
  if(n===3&&step==='a') return `<div class="coast-observation"><div class="coast-view" style="background-image:url('${asset('coast')}');background-position:${d.pan}% center"><div class="camera-viewfinder"></div>${terrains.map(t=>`<button class="hotspot" style="left:${Math.max(6,Math.min(94,t.x*1.2-d.pan*.2))}%;top:${t.y}%" data-action="target" data-value="${t.id}" aria-label="${t.name} ${d.photos.includes(t.id)?'앨범에서 보기':'촬영'}">${icon(d.photos.includes(t.id)?'check':'camera')}</button>`).join('')}</div></div><aside class="work-panel coast-journal"><h2>사진 앨범</h2><div class="photo-slots">${terrains.map(t=>{const shot=d.photos.includes(t.id);return `<span class="${shot?'filled':''}${shot&&d.target===t.id?' current-photo':''}" data-photo="${t.id}" aria-label="${t.name} ${shot?'촬영함':'미촬영'}"><i class="photo-print" style="${shot?coastPhotoStyle(t,d):''}">${shot?'':icon('camera')}</i><b>${shot?icon('check'):''}${t.name}</b></span>`;}).join('')}</div>${note('찍은 사진은 내 조사 앨범과 최종 보고서에 들어가. 이 기기의 진짜 카메라는 켜지 않아.')}</aside>`;
  if(n===3){const focus=terrains.find(t=>d.pins[t.id]&&d.features[t.id]!==t.feature)??terrains.find(t=>!d.pins[t.id]);return `<div class="album-grid">${terrains.map(t=>`<article class="photo-card ${focus?.id===t.id?'is-focus':''} ${d.pins[t.id]&&d.features[t.id]===t.feature?'is-done':''}">${focus?.id===t.id&&!d.pins[t.id]?`<div class="photo-image coast-aim" data-aim="${t.id}" style="${coastPhotoStyle(t,d)}" role="group" aria-label="${t.name} 사진 · 틀을 끌거나 사진을 눌러 옮겨요"><span class="coast-frame" style="left:${aimAt(t).x}%;top:${aimAt(t).y}%" aria-hidden="true"></span></div>`:`<${review.coastLock===t.id?`button type="button" class="photo-image look-again" data-action="coast-look" data-value="${t.id}" data-hint="「다시 확인」 사진을 눌러 다시 봐요." aria-label="${t.name} 사진 다시 보기"`:'div class="photo-image"'} data-photo-of="${t.id}" style="${coastPhotoStyle(t,d)}">${d.pins[t.id]?`<span class="photo-pin" style="left:${d.pins[t.id].x}%;top:${d.pins[t.id].y}%"><img src="${asset('map-ui/badge-pin')}" alt="" draggable="false"></span>`:'<span class="pin-help">'+icon('pin')+'</span>'}</${review.coastLock===t.id?'button':'div'}>`}<b>${t.name}</b>${d.features[t.id]?`<button class="feature-chip ${d.features[t.id]===t.feature?'':'recheck'}" data-action="choose" data-field="features.${t.id}" data-value="" aria-label="${t.name} 특징 다시 고르기"><span>${d.features[t.id]===t.feature?'✓ ':'다시 확인 · '}${esc(d.features[t.id])}</span><small class="chip-redo">${icon('reset')}</small></button>`:''}</article>`).join('')}</div><aside class="work-panel coast-feature-panel">${focus?`<span class="sr-only">본 사진 ${d.photos.length} / 4 · 정확히 분류 ${terrains.filter(t=>d.pins[t.id]&&d.features[t.id]===t.feature).length} / 4</span>${d.pins[focus.id]?`<h2>${focus.name} 사진의 특징은?</h2>${coastChoices(focus,review.coastMissed?.[focus.id],review.coastLock===focus.id)}`:`<h2>${focus.name} 사진의 특징에 틀을 맞춰 찍어요</h2><div class="aim-pad" role="group" aria-label="틀 옮기기">${[['up','위로'],['left','왼쪽으로'],['right','오른쪽으로'],['down','아래로']].map(([dir,name])=>`<button type="button" class="aim-move aim-${dir}" data-action="aim-move" data-value="${dir}" aria-label="틀을 ${name}">${icon('arrow')}</button>`).join('')}</div>${btn(`${icon('camera')}찰칵`,'aim-shot',focus.id,'primary aim-shot')}`}`:`<h2>동굴과 구멍 난 바위는 어떻게 달라?</h2>${choose('compare',shuffled([['same','둘 다 구멍 너머로 바다가 보여'],['through','동굴은 안쪽이 어둡고, 구멍 난 바위는 바다가 보여']],'coast-compare'),d.compare)}`}${note('사진에서 특징이 보이는 곳에 틀을 맞춰 찍어요. 새 관찰 그림은 학습용으로 만든 모습이에요. 실제 바닷가의 동굴과 바위 모양은 다양해요.')}</aside>`;}
  if(n===4&&step==='a') return tideObserve(d,tideScene,note('이 시간은 연습용 모형이에요. 실제 체험 전에는 어른과 해당 장소·날짜의 국립해양조사원 공식 물때 및 현장 안전 안내를 확인해요.'));
  // 4장 비교(2026-12-22): 물 높이 → 드러난 갯벌 → 변화의 이름 순서로 하나씩 열린다. 관찰에서 한 예상(이번 방문만)을 위에 되짚는다.
  // 드러난 갯벌 물음은 12-22 이전에 완료한 장을 다시 볼 때는 나오지 않는다(그때의 기록에 없는 답).
  // 막기(2026-12-26): 세 물음의 보기를 물음마다 따로 섞는다(늘 06:00→12:00을 찍으면 답이 모두 첫 보기였다).
  if(n===4) {const a=d.a??0,b=d.b??3,flat=!s.completed.includes(4)||Boolean(d.flat),said=review.predicted,order=['direction',...(flat?['flat']:[]),'concept'],turn=order.find(k=>!d[k])??'concept';
    const ask=(no,field,title,options)=>`<details class="question-step" name="tide-result" ${turn===field?'open':''}><summary>${no}. ${title} ${d[field]?'<i class="step-picked" aria-hidden="true"></i>':''}</summary>${choose(field,shuffled(options,'tide-ask:'+field),d[field])}</details>`;
    return `<div class="work-panel">${tideComparison(a,b,tideScene)}<div class="segment">${btn(d.markers.includes('pole')?'✓ 기둥에서 비교함':'기둥에서 비교','marker','pole',d.markers.includes('pole')?'selected':'')}${btn(d.markers.includes('rock')?'✓ 바위에서 비교함':'바위에서 비교','marker','rock',d.markers.includes('rock')?'selected':'')}</div>${note('그림 위의 손잡이를 좌우로 끌며 같은 기둥의 눈금에 물이 닿는 위치가 어떻게 달라지는지 살펴봐요.')}</div><aside class="work-panel${d.markers.length<2?' is-locked':''}">${said?`<p class="prediction-recall">내 예상 · <b>${esc(said.text)}</b></p>`:''}${ask(1,'direction','물 높이가 어떻게 됐어?',[['up','물 높이가 높아졌어 ↑'],['down','물 높이가 낮아졌어 ↓']])}${flat?ask(2,'flat','드러난 갯벌은 어떻게 됐어?',[['less','드러난 갯벌이 좁아졌어'],['more','드러난 갯벌이 넓어졌어']]):''}${ask(flat?3:2,'concept','이 변화의 이름은?',[['in','바닷물이 들어오는 밀물'],['out','바닷물이 빠지는 썰물']])}</aside>`;}
  // 5장 관찰(2026-12-01): 흔적 확대 그림을 먼저 보고 누구일지 예상한 뒤, 생물을 크게 보고 특징을 고른다.
  // 예상(review.traceGuess)과 틀린 횟수(review.featureMissed)는 이번 방문 동안만 쓰고 저장하지 않는다.
  // 2026-12-07: 고른 흔적 위에는 돋보기가 올라가 그 흔적의 버튼 노릇을 한다(같은 data-action·data-value). 그 자리의 흔적은 이름표만 남긴다.
  // 학생 플레이 다듬기(12-07 밤): ✓는 도감에 적힌(맞힌) 특징에만 붙인다. 틀리게 고른 특징은 upgrade-flat.css가 '해 본 것'으로만 보여 준다.
  if(n===5&&step==='a') {
    const c=creatures.find(c=>c.id===d.selected),found=c&&d.found.includes(c.id),guess=c&&!found?review.traceGuess?.[c.id]:null,asking=c&&!found&&!guess;
    const missed=c?review.featureMissed?.[c.id]??[]:[],marked=!found&&missed.length>=3?new Set(missed):new Set();
    // 막기(2026-12-26): 특징 보기는 흔적마다 섞고(흔적 차례 = 보기 차례였다), 틀리면 돋보기를 다시 눌러 볼 때까지 잠근다(review.traceLock, 저장 안 함).
    const lock=Boolean(c)&&!found&&review.traceLock===c.id;
    const picture=!c?'':asking?`<div class="specimen trace-zoom"><img class="specimen-image" src="${illustration(`trace-${c.id}`)}" alt="${esc(c.trace)}을 가까이에서 본 그림" width="800" height="800" decoding="async"></div>`:`<div class="specimen">${specimen(c.id)}</div>`;
    const at=c??LENS_HOME;
    const title=!c?'누가 남긴 흔적일까?':asking?'가까이 보니 이런 모습이야. 누구의 흔적일까?':c.name;
    const recall=guess?`<p class="guess-recall">${guess===c.id?'예상이 맞았어!':`내 예상은 ${creatures.find(x=>x.id===guess).name}였어. 더 가까이 보니 ${c.name}였어!`}</p>`:'';
    const choices=!c?'':asking?`<div class="creature-features choices trace-guesses" role="group" aria-label="내 예상">${creatures.map(x=>`<button class="choice" data-action="trace-guess" data-value="${x.id}"><span class="guess-face" aria-hidden="true">${specimen(x.id)}</span>${x.name}</button>`).join('')}</div>`:`<div class="creature-features choices">${shuffled(creatures,'trace-feature:'+c.id).map(x=>`<button class="choice ${d.features[c.id]===x.feature?'selected':''} ${d.found.includes(c.id)&&d.features[c.id]===x.feature?'recorded':''}${marked.has(x.feature)?' recheck':''}" data-action="observe-feature" data-creature="${c.id}" data-value="${esc(x.feature)}" aria-pressed="${d.features[c.id]===x.feature}"${lock?' disabled':''}><span class="choice-dot">${d.found.includes(c.id)&&d.features[c.id]===x.feature?'✓':''}</span>${x.feature}${marked.has(x.feature)?'<small class="option-recheck">다시 보기</small>':''}</button>`).join('')}</div>`;
    return `<div class="mudflat-view" style="background-image:url('${asset('mudflat')}')"><button class="survey-lens${c?' on-trace':''}${found?' is-found':''}${!c&&!d.found.length?' is-hinting':''}${lock?' look-again" data-hint="돋보기를 눌러 흔적을 다시 봐요.':''}" style="${lensSpot(at)};background-image:url('${asset('mudflat')}')" ${c?` data-action="creature" data-value="${c.id}" aria-label="${esc(c.trace)}을 보고 있는 돋보기. 끌어서 다른 흔적으로 옮길 수 있어."`:' aria-label="돋보기 끌기. 생물 흔적 버튼으로도 관찰할 수 있어."'}>${lensZoom(c?.id,!asking)}</button>${creatures.map(x=>{const label=`<small>${({crab:'구멍과 발자국',skipper:'물가의 움직임',reed:'가느다란 잎'})[x.id]}</small>`;return d.selected===x.id?`<span class="trace selected" style="left:${x.x}%;top:${x.y}%" data-value="${x.id}">${label}</span>`:`<button class="trace ${d.found.includes(x.id)?'found':''}" style="left:${x.x}%;top:${x.y}%" data-action="creature" data-value="${x.id}"><span>${d.found.includes(x.id)?specimen(x.id)+`<i class="trace-check">${icon('check')}</i>`:icon('search')}</span>${label}</button>`;}).join('')}</div><aside class="work-panel creature-notebook${asking?' is-guessing':''}${c?'':' is-waiting'}"><div class="creature-header"><div><h2>${title}</h2>${recall}</div>${picture}</div>${choices}${progress(d.found.length,3,'생태 기록')}</aside>`;
  }
  // 5장 비교 막 찍기 막기(12-12 오후): 「설명 확인」이 틀리면 보기가 잠기고, 「살펴보고 다시 고르기」를 눌러야 새 순서로 다시 열린다(review.flatLock·flatLooks, 저장 안 함).
  // 2026-12-26: 새 순서는 한 칸 밀기가 아니라 두 물음을 따로 섞는다(밀면 두 답이 늘 같은 자리로 함께 옮겨 갔다).
  // 근거 한 가지(2026-12-22): 「갯벌은 어떤 곳일까?」를 고르면 내 도감의 관찰 가운데 지켜야 하는 근거 하나를 남긴다(세 가지 모두 근거가 된다).
  // 남긴 근거는 약속 위에 쪽지로 남고, 누르면 다시 고른다. 12-22 이전에 완료한 장을 다시 볼 때는 묻지 않는다.
  // 도감 카드는 그림과 이름만 둔다(2026-12-22 글 양 점검). 생김새 글은 「1. 관찰」과 기록 보기에 있고, 이 화면의 세 물음에는 쓰지 않는다.
  const lock=!!review.flatLock,k=review.flatLooks??0,mine=creatures.find(c=>c.id===d.reason)?.evidence;
  return `<div class="work-panel${lock?' is-locked':''}"><h2>내 도감</h2><div class="creature-cards">${creatures.map(c=>`<article><span class="creature-icon">${specimen(c.id)}</span><div><b>${c.name}</b></div></article>`).join('')}</div><h3 class="flat-ask">갯벌은 어떤 곳일까?</h3>${choose('value',shuffled([['empty','갯벌은 비어 있는 땅이야'],['habitat','갯벌은 다양한 생물이 살아가는 곳이야']],'flat-value:'+k),d.value,lock)}</div><aside class="work-panel${lock?' is-locked':''}">${!d.value?'':!mine&&!s.completed.includes(5)?`<h2>지켜야 하는 근거 한 가지는?</h2>${choose('reason',creatures.map(c=>[c.id,c.evidence]),d.reason,lock)}`:`${mine?`<div class="choices flat-reason"><button class="choice selected" data-action="choose" data-field="reason" data-value="" aria-label="내가 남긴 근거: ${esc(mine)}. 눌러서 다시 고르기"${lock?' disabled':''}><span class="choice-dot"></span><span><small>내가 남긴 근거</small>${esc(mine)}</span></button></div>`:''}<h2>지킬 약속은?</h2>${choose('action',shuffled([['collect','보이는 생물을 모두 잡아 와'],['observe','구멍을 파헤치지 않고 관찰하고 쓰레기는 되가져가'],['pave','생물이 살기 좋도록 갯벌을 바닥재로 덮어']],'flat-action:'+k),d.action,lock)}`}${lock?btn(icon('search')+'살펴보고 다시 고르기','flat-look','','look-again next-target'):note('네가 찾은 생물과 특징이 최종 보호 제안의 근거가 될 거야.')}</aside>`;
}
function earthObservation(d) {
  const observed=earthProgress(d);
  return `<div class="globe-stage earth-observation" data-mode="loading">
    <div id="globe" tabindex="0" role="group" aria-label="지구 관찰 화면. 끌거나 방향키로 돌릴 수 있어요."></div>
    <div class="earth-hud">
      <span id="globe-mode" role="status">준비 중</span>
      <div class="earth-progress" role="status"><span>땅과 바다 <b data-earth-sites>${observed.sites}/3</b></span> + <span>지구를 둘러싼 공기 <b data-earth-air>${observed.air}/1</b></span></div>
    </div>
    <div class="earth-markers" role="group" aria-label="지구 표면의 관찰 지점">
      ${sites.map(site=>{
        const collected=d.samples.includes(site.id);
        return `<button type="button" class="earth-pin${collected?' collected':''}" data-action="site" data-value="${site.id}" aria-label="${site.name}${collected?', 관찰함':''}" aria-controls="site-detail" aria-expanded="false" title="${site.name}" hidden><span aria-hidden="true">${collected?'✓':'+'}</span></button>`;
      }).join('')}
    </div>
    <span class="earth-text-mode" hidden>지구 그림을 불러오지 못했어요. 아래 지점 이름을 눌러 관찰할 수 있어요.</span>
    <div class="earth-tools">
      <button type="button" class="earth-reset" data-action="earth-reset" aria-label="대한민국 쪽으로 돌리기" title="대한민국 쪽으로 돌리기">${icon('reset')}</button>
      <span class="earth-turn-cue" aria-hidden="true">${icon('hand')}끌어서 돌려요</span>
    </div>
    <button type="button" class="secondary earth-atmosphere" data-action="atmosphere" aria-controls="site-detail" aria-expanded="false">${d.atmosphere?'✓ 대기 관찰함':'대기 관찰'}</button>
    <section id="site-detail" class="earth-popover" aria-labelledby="earth-detail-title" hidden>
      <div class="earth-popover-head"><h2 id="earth-detail-title" tabindex="-1"></h2><button type="button" class="earth-close" data-action="earth-close" aria-label="관찰 카드 닫기">${icon('close')}</button></div>
      <div class="earth-picture" role="img"></div>
      <p></p>
    </section>
  </div>`;
}
// 1장 비교: ① 넓이가 같은 칸 50개로 나눈 세계 지도에서 육지가 많은 칸을 칠하고, ② 칠한 칸과 남은 칸을 세어 어느 쪽이 넓은지 고르고, ③ 몇 배쯤인지 고른다.
// ②는 칸을 칠하기 시작한 뒤, ③은 ②를 고른 뒤에만 보인다. ③ 제목(「바다 칸은…」)이 결론을 미리 알려 주지 않게(2026-12-11).
// 지도와 칸 정답은 scripts/prepare-area-compare.mjs가 만든다(원통 정적도법이라 칸마다 실제 넓이가 같다).
// 다시 볼 곳(2026-12-26 막기): 틀린 칸마다 둘레 한 칸까지 넓힌 네모를 만들고 겹치는 네모는 하나로 합친다. [왼쪽 열, 위 줄, 오른쪽 열, 아래 줄]
// 틀린 칸 하나하나에 테두리를 그리면 테두리 칸만 누르면 끝났다. 이제 그 둘레를 지도와 견줘 봐야 한다.
export function areaLooks(wrong){
  const {cols,rows}=AREA_GRID;
  const boxes=wrong.map(i=>{const c=i%cols,r=Math.floor(i/cols);return [Math.max(0,c-1),Math.max(0,r-1),Math.min(cols-1,c+1),Math.min(rows-1,r+1)];});
  for(let a=0;a<boxes.length;a++)for(let b=a+1;b<boxes.length;b++){const p=boxes[a],q=boxes[b];
    if(p[0]<=q[2]&&q[0]<=p[2]&&p[1]<=q[3]&&q[1]<=p[3]){boxes[a]=[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[2],q[2]),Math.max(p[3],q[3])];boxes.splice(b,1);a=-1;break;}}
  return boxes;
}
function areaCompare(d,review) {
  if(d.conclusion==='global')d={...d,conclusion:''};// 칸 칠하기 이전 옛 저장의 결론은 지금 물음의 답이 아니다: 고르지 않은 것으로 그린다
  const total=AREA_GRID.cells.length,land=d.cells.length,sea=total-land;
  // 틀리게 냈을 때만 있다: 고친 칸과 고친 질문을 반짝인 뒤 main.js가 도전으로 넘긴다. 두 질문을 함께 펼치려고 그동안 name(하나만 펼침)을 뗀다.
  const reveal=review.areaReveal,fixed=new Set(reveal?.cells||[]),fixedField=new Set(reveal?.fields||[]),looks=areaLooks(review.areaCheck||[]);
  const inLook=i=>looks.some(([c0,r0,c1,r1])=>i%AREA_GRID.cols>=c0&&i%AREA_GRID.cols<=c1&&Math.floor(i/AREA_GRID.cols)>=r0&&Math.floor(i/AREA_GRID.cols)<=r1);
  const cells=Array.from({length:total},(_,i)=>{const on=d.cells.includes(String(i));return `<button type="button" class="area-cell${on?' land':''}${fixed.has(i)?' reveal':''}" data-action="area-cell" data-value="${i}" aria-pressed="${on}" aria-label="${Math.floor(i/AREA_GRID.cols)+1}째 줄 ${i%AREA_GRID.cols+1}째 칸${on?', 육지로 칠함':''}${inLook(i)?', 다시 볼 곳':''}"${reveal?' disabled':''}></button>`;}).join('')+looks.map(([c0,r0,c1,r1])=>`<i class="area-look" style="grid-column:${c0+1}/${c1+2};grid-row:${r0+1}/${r1+2}" aria-hidden="true"></i>`).join('');
  const tiles=Array.from({length:total},(_,i)=>`<i class="${i<sea?'area-sea':'area-land'}"></i>`).join('');
  // ③ 근거 고르기(2026-12-22): 같은 넓이 칸 그림에서 센 것을 근거로 「더 넓다」를 설명한다. 보기는 ②에서 고른 쪽의 이름으로 적어 답을 미리 알려 주지 않는다.
  // 근거까지 고르면 ③을 접고, 고른 근거와 결론을 이은 「내 설명」 한 문장을 칸 그림 아래에 보여 준다.
  const wide=d.conclusion==='land'?'육지':'바다',other=wide==='바다'?'육지':'바다';
  const reasons=[['tally',`넓이가 같은 칸으로 세면 ${wide} 칸이 더 많아서`],['bigger',`${wide} 칸 하나가 ${other} 칸 하나보다 커서`],['spots','지구본에서 누른 몇 곳만 봐도 알 수 있어서']];
  const said=d.conclusion&&reasons.find(([id])=>id===d.areaReason)?.[1];
  // 맞는 설명까지 마치면 칠하기 지시와 「칸 넓이는 같아요」 줄을 거둔다: 「내 설명」이 같은 말을 한다(2026-12-22 글 양 점검).
  const explained=said&&!reveal&&d.conclusion==='sea'&&areaReasonRight(d);
  const step=(n,field,title,options)=>`<details class="question-step${fixedField.has(field)?' reveal':''}"${reveal?'':' name="area-result"'} ${reveal||(field==='conclusion'?!d.conclusion:d.conclusion&&!said)?'open':''}><summary><span class="area-step" aria-hidden="true">${n}</span>${title} ${d[field]?'<i class="step-picked" aria-hidden="true"></i>':''}</summary>${choose(field,shuffled(options,'area:'+field),d[field])}</details>`;
  return `<div class="work-panel area-paint${reveal?' revealing':''}">
    <h2><span class="area-step" aria-hidden="true">1</span>${explained&&!looks.length?'내가 칠한 지도':'육지가 절반보다 많은 칸 칠하기'}</h2>
    ${explained?'':`<p class="area-rule">칸 ${total}개의 실제 넓이는 모두 같아요.</p>`}
    <figure class="area-map-box"><div class="area-map"><img src="${illustration('area-world-map')}" alt="넓이가 같은 칸으로 나눈 세계 지도" decoding="async" draggable="false"><div class="area-grid" role="group" aria-label="넓이가 같은 칸 ${total}개" style="--cols:${AREA_GRID.cols};--rows:${AREA_GRID.rows}">${cells}</div></div></figure>
    <div class="area-halves" role="group" aria-label="지도에서 볼 쪽"><button type="button" class="area-half" data-area-half="w" aria-pressed="true">◀ 왼쪽 지도</button><button type="button" class="area-half" data-area-half="e" aria-pressed="false">오른쪽 지도 ▶</button></div>
  </div><aside class="work-panel area-count${reveal?' revealing':''}">
    <figure class="area-tally" role="img" aria-label="${land?`칠한 육지 칸 ${land}개, 남은 바다 칸 ${sea}개`:'칠한 칸이 아직 없어요'}"><div class="area-tiles" aria-hidden="true">${tiles}</div><figcaption aria-hidden="true">${land?`<span class="area-key-sea">바다 ${sea}칸</span> <span class="area-key-land">육지 ${land}칸</span>`:'칠한 칸이 아직 없어요.'}</figcaption></figure>
    ${reveal?`<p class="area-clue" role="status">정답을 보여 줄게요. ${fixed.size?`반짝이는 칸 ${fixed.size}개를 고쳤어요. `:''}바다가 육지보다 두 배 넘게 넓어요.</p>`:''}
    ${d.cells.length||d.conclusion||reveal?step(2,'conclusion','어느 쪽이 더 넓어?',[['sea','바다가 육지보다 넓어'],['land','육지가 바다보다 넓어']]):''}
    ${d.conclusion||reveal?step(3,'areaReason','그 근거는 무엇이야?',reasons):''}
    ${said&&!reveal?`<p class="area-explain"><b>내 설명</b>${esc(said)}, ${wide==='바다'?'바다가 육지보다':'육지가 바다보다'} 넓어.</p>`:''}
  </aside>`;
}
export function tideScene(t) {
  const {h,drop,level,label,light,warm}=tideParts(t);
  // 물과 배는 가장 높은 물(83)을 기준으로 그리고 아래로 옮긴다. 관찰 화면은 이 값만 바꿔 물 높이를 움직인다.
  return `<svg class="tide-scene" data-water-height="${h}" viewBox="0 0 480 270" role="img" aria-label="${label}"><image class="tide-foreshore" href="${asset('tide-foreshore')}" x="0" y="0" width="480" height="270" preserveAspectRatio="xMidYMid slice"/><image class="tide-sprite" href="${illustration('tide-rock')}" x="92" y="136" width="160" height="74"/><image class="tide-sprite" href="${illustration('tide-pole')}" x="319" y="66" width="21" height="168" preserveAspectRatio="none"/><path d="M321 91h17m-17 25h17m-17 25h17m-17 25h17m-17 25h17m-17 25h17" stroke="#2a3f3a" stroke-width="5.5" opacity=".55"/><path d="M321 91h17m-17 25h17m-17 25h17m-17 25h17m-17 25h17m-17 25h17" stroke="#fff4d2" stroke-width="3"/><g class="tide-water" style="transform:translateY(${drop}px)"><path d="M-30 157Q240 117 510 137V360H-30Z" fill="#258caa" opacity=".84"/><g class="tide-swell"><path d="M-30 157Q240 117 510 137" fill="none" stroke="#e1ffff" stroke-width="4"/><path d="M-30 166Q240 126 510 146" fill="none" stroke="#82d0d2" stroke-width="2" opacity=".75"/></g></g><path d="M28 246h40m23-16h38m96 22h55m112-15h47" stroke="#b2e3dd" stroke-width="3" stroke-linecap="round"/><path d="M28 258h21m106-13h28m145-4h27m75 16h22" stroke="#70bfc6" stroke-width="2" stroke-linecap="round"/><g class="tide-boat" style="transform:translateY(${drop}px)"><image class="tide-sprite" href="${illustration('tide-boat')}" x="206" y="102" width="88" height="35"/></g><rect class="tide-light" width="480" height="270" fill="${warm}" opacity="0" style="--light:${light}"/><g fill="#173f4b" font-family="NanumSquareNeo,sans-serif" font-size="18" font-weight="700"><g class="tide-tag" data-tag="rock"><rect x="94" y="102" width="66" height="29" rx="7" fill="#fffdf5" fill-opacity=".94"/><text x="127" y="123" text-anchor="middle">바위</text></g><path d="m137 131 18 18" stroke="#315c63" stroke-width="1.8"/><g class="tide-tag" data-tag="pole"><rect x="352" y="100" width="66" height="29" rx="7" fill="#fffdf5" fill-opacity=".94"/><text x="385" y="121" text-anchor="middle">기둥</text></g><path d="M352 114h-11" stroke="#315c63" stroke-width="1.8"/></g><g data-tide-state="${level}" font-family="NanumSquareNeo,sans-serif" font-size="18" font-weight="700"><rect x="8" y="228" width="188" height="34" rx="8" fill="#fffdf5" fill-opacity=".96"/><text x="102" y="251" text-anchor="middle" fill="#173f4b">${level}</text></g></svg>`;
}
export function evidenceSummary(s,n) {
  const d=s.evidence[n]?.data;if(!d)return '연습용 예시 · 아직 내 조사 기록이 없어';
  if(n===1)return `관찰 ${d.samples.length}곳 · 대기 확인`;
  if(n===2)return `${d.fresh} mL씩 비교`;
  if(n===3)return `내 사진 ${d.photos.length}장 · 특징 핀 ${Object.keys(d.pins).length}개`;
  if(n===4)return `${timeLabel(d.a)} → ${timeLabel(d.b)} · ${tideIntervalDirection(d.a,d.b)?`${d.concept==='in'?'밀물':'썰물'}의 변화`:'두 시각의 물 높이 기록'}`;
  return `생물 ${d.found.length}종 관찰 · 보호 제안`;
}
function observationRecordDetail(s,n){
  const d=s.evidence[n]?.data;if(!d)return '<p class="practice-banner">아직 내 조사 기록이 없어. 이 장을 완료하면 여기에 실제 관찰 기록이 나타나.</p>';
  if(n===1){const land=d.cells?.length??0;return `<p class="tag">내가 살펴본 곳 ${d.samples.length}곳</p><ul class="record-list">${d.samples.map(id=>{const p=sites.find(p=>p.id===id);return `<li><b>${p.name}</b> · ${p.type}</li>`;}).join('')}</ul><p>지구 가장자리의 푸른 띠(대기)도 살펴봤어.<br>${land?`넓이가 같은 칸 ${AREA_GRID.cells.length}개 가운데 육지는 ${land}칸, 바다는 ${AREA_GRID.cells.length-land}칸이었어. 바다 칸이 더 많으니까 바다가 육지보다 넓어.`:'지구 전체로 보면 바다가 육지보다 넓어.'}</p>`;}
  if(n===2)return `<p class="tag">같은 조건에서 비교했어</p><p>두 물 모두 ${d.fresh} mL · ${d.heatFresh===1?'약한':'센'} 가열 세기 · 같은 시간${d.tried?`<br>처음엔 ${LAB_DIFF[d.tried]} 다르게 해 봤다가 같게 맞춰 다시 했어`:''}</p><div class="record-result"><b>${d.firstPrediction?'나의 처음 예상':'이전에 저장한 예상 (최초 여부 미확인)'}</b><p>${(d.firstPrediction||d.prediction)==='same'?'남는 것이 같을 것 같아':'남는 것이 다를 것 같아'}</p>${d.firstPrediction&&d.firstPrediction!==d.prediction?`<p>다시 생각한 예상: ${d.prediction==='same'?'남는 것이 같을 것 같아':'남는 것이 다를 것 같아'}</p>`:''}<b>관찰한 뒤의 설명</b><p>바닷물 쪽에 흰 물질이 더 뚜렷하게 남았어. 소금 등 물질이 녹아 있었기 때문이야.</p></div>`;
  if(n===3)return `<p class="note">사진에 직접 남긴 핀과 설명이야.</p><div class="album-grid record-album">${terrains.map(t=>`<article class="photo-card"><div class="photo-image" style="${coastPhotoStyle(t,d)}"><span class="photo-pin" style="left:${d.pins[t.id].x}%;top:${d.pins[t.id].y}%"><img src="${asset('map-ui/badge-pin')}" alt="" draggable="false"></span></div><b>${t.name}</b><p>${esc(d.features[t.id])}</p></article>`).join('')}</div>`;
  if(n===4)return `<div class="tide-pair"><div><h3>A · ${timeLabel(d.a)}</h3>${tideScene(d.a)}</div><div><h3>B · ${timeLabel(d.b)}</h3>${tideScene(d.b)}</div></div><p>기둥과 바위의 드러난 부분을 비교했어.<br>${tideIntervalDirection(d.a,d.b)?`물이 계속 ${d.direction==='up'?'높아지는 밀물':'낮아지는 썰물'} 구간을 관찰했어.${d.flat?` 물이 ${d.direction==='up'?'높아지자 드러난 갯벌이 좁아졌어':'낮아지자 드러난 갯벌이 넓어졌어'}.`:''}`:'두 시각의 물 높이를 비교한 이전 기록이야. 그 사이에 물 높이의 방향이 바뀌었는지는 중간 기록도 살펴봐야 해.'}</p>`;
  return `<div class="creature-cards">${creatures.map(c=>`<article><span class="creature-icon">${specimen(c.id)}</span><div><b>${c.name}</b><p>${esc(d.features[c.id])}</p></div></article>`).join('')}</div><p><b>내 보호 약속</b><br>생물의 구멍을 파헤치지 않고 관찰하고, 쓰레기는 되가져갈 거야. 갯벌은 다양한 생물의 집이니까!${creatures.find(c=>c.id===d.reason)?`<br><b>내가 남긴 근거</b><br>갯벌에서 ${esc(creatures.find(c=>c.id===d.reason).evidence)}.`:''}</p>`;
}
export function recordDetail(s,n){
 const r=s.evidence[n]?.research;
 const answerText=t=>{const a=r?.answers[t.id];if(t.type==='choice')return t.options.find(o=>o.id===a)?.label??'';if(t.type==='multi')return (a??[]).map(id=>t.options.find(o=>o.id===id)?.label).join(' / ');if(t.type==='order')return (a??[]).map(id=>t.items.find(o=>o.id===id)?.label).join(' → ');return t.items.map(item=>item.label+' → '+t.bins.find(b=>b.id===a?.[item.id])?.label).join(' / ');};
 return observationRecordDetail(s,n)+(r?`<section class="record-extension"><h3>나의 도전·적용 기록 · ${r.solved.length} / ${CHAPTER_TASKS}</h3><ul class="record-list">${challenges[n].filter(t=>r.solved.includes(t.id)).map(t=>`<li><details><summary><b>${esc(t.title)}</b></summary><p>${esc(answerText(t))}</p></details></li>`).join('')}</ul></section>`:s.evidence[n]?'<p class="note">이전 탐사 기록이에요. 새 도전·적용 활동은 따로 탐사할 수 있어요.</p>':'');
}
const evidenceIcons=['earth','flask','camera','wave','leaf'];

export function report(s) {
  const cards=chapters.map(c=>{
    const record=s.evidence[c.id];
    const photos=c.id===3&&record?.data;
    const subject=icon(evidenceIcons[c.id-1],'evidence-symbol');
    const artwork=photos
      ? `<span class="evidence-art evidence-collage" aria-hidden="true">${terrains.map(t=>`<span style="${coastPhotoStyle(t,photos)}"></span>`).join('')}${subject}</span>`
      : `<span class="evidence-art" aria-hidden="true" style="background-image:url('${asset('illustrations/evidence-'+c.id)}')">${subject}</span>`;
    return `<button type="button" class="evidence-card" data-action="view-record" data-value="${c.id}" aria-haspopup="dialog">
      ${artwork}
      <span class="evidence-caption"><b>${c.evidence}</b>${icon('expand')}<small>${record?evidenceSummary(s,c.id):'예시 기록'}</small></span>
    </button>`;
  }).join('');
  return `<section class="report-page">
    <div class="page-heading"><h1>최종 보고서</h1></div>
    ${s.completed.length<5?'<p class="practice-banner">연습용 보고서 · 조사 기록이 없는 곳은 예시로 보여 줘.</p>':''}
    <div class="evidence-grid">${cards}</div>
    <footer class="report-bottom">${go(`증거 연결 ${icon('arrow')}`,'link')}</footer>
  </section>`;
}

// 증거 연결 카드의 되짚기 한 줄(2026-12-10): 그 장에서 내가 한 일만 말한다. 알아낸 결론(연결 문제의 이유)은 적지 않는다.
export function linkRecall(s,n) {
  const d=s.evidence[n]?.data;
  if(!d)return `「${chapters[n-1].title}」에서 모을 기록이야.`;
  if(n===1)return d.cells?.length?`지구 ${d.samples.length}곳을 보고 칸으로 넓이를 쟀어.`:`지구에서 ${d.samples.length}곳을 살펴봤어.`;
  if(n===2)return `두 물을 ${d.fresh} mL씩 똑같이 가열했어.`;
  if(n===3)return `해안 지형 사진 ${d.photos.length}장을 찍었어.`;
  if(n===4)return `${timeLabel(d.a)}와 ${timeLabel(d.b)}의 물 높이를 견줬어.`;
  return `갯벌 생물 ${d.found.length}종을 도감에 적었어.`;
}
// 증거 연결(2026-12-10 고도화): ① 상황 읽기 → ② 내 조사 기록 고르기 → ③ 이유 고르기.
// 두 걸음(2026-12-25): 기록을 고르기 전에는 기록 카드만, 고른 뒤에는 이유만 보인다(한 번에 카드 다섯 장 이하).
// 고른 기록과 이유는 상황 글 옆 빈칸에 끼워지고, 맞으면 「연결 완성」 도장이 찍힌다. 채점·저장은 main.js의 runLinkCheck가 그대로 맡는다.
export function link(s,local) {
  const i=local.caseIndex??0,c=finalCases[i];
  const remaining=finalCases.findIndex((_,k)=>!s.links[k]);
  const linked=allLinked(s);
  // 처음 고른 답으로 맞힌 상황에 별(F4 보너스, 2026-12-05). 틀려도 진행은 그대로다.
  const first=k=>s.links[k]&&s.achievement.linkFirst?.includes(k),stars=finalCases.filter((_,k)=>first(k)).length;
  const done=finalCases.filter((_,k)=>s.links[k]).length;
  // 별을 세기 전 옛 저장은 연결만 있고 별 기록(linkFirst·linkMissed)이 없다: 「별 0개」라고 말하지 않는다.
  const starsKnown=!done||s.achievement.linkFirst||s.achievement.linkMissed,rule=linked?'다섯 상황 모두 연결!':'처음 고른 답으로 맞히면 별';
  const hasStage=local.linkStage!=null,hasReason=local.linkReason!=null;
  // 지금 고른 짝이 저장된 연결과 같으면 이 상황은 「연결 완성」 모습이다.
  const tied=hasStage&&hasReason&&s.links[i]?.stage===local.linkStage&&s.links[i]?.reason===local.linkReason;
  const picked=chapters.find(x=>x.id===local.linkStage);
  // 카드 그림: 사진을 찍은 장(3장 해안 네 장, 4장 A·B)은 내가 찍은 사진, 나머지는 그 장의 그림.
  const shots=x=>{const d=s.evidence[x.id]?.data;
    if(x.id===3&&d?.photos?.length)return `<span class="lk-shots">${terrains.map(t=>`<span style="${coastPhotoStyle(t,d)}"></span>`).join('')}</span>`;
    // A·B 물때 사진은 칸을 꽉 채우게 자른다(넓은 그림이 좁은 칸에서 위아래가 비지 않게).
    if(x.id===4&&d)return `<span class="lk-shots lk-shots-tide">${[d.a,d.b].map(t=>tideScene(t).replace('<svg ','<svg preserveAspectRatio="xMidYMid slice" ')).join('')}</span>`;
    return '';};
  const art=x=>shots(x)?'':`background-image:url('${asset('illustrations/evidence-'+x.id)}')${x.id===2?';background-position:center 62%':''}`;// 2: 위는 창밖 바다, 비커는 아래쪽
  // 상황 번호와 기록 카드 자리가 늘 같으면(1번 상황 → 첫 카드) 순서만 보고 짐작할 수 있어 상황마다 섞는다.
  const choices=shuffled(chapters,'link-evidence:'+i).map(x=>{
    const selected=local.linkStage===x.id;
    return `<button type="button" data-action="link-stage" data-value="${x.id}" aria-pressed="${selected}" class="lk-record${selected?' selected':''}">
      <span class="lk-thumb" aria-hidden="true" style="${art(x)}">${shots(x)}<span class="lk-place">${icon(evidenceIcons[x.id-1])}${x.title}</span>${selected?`<span class="lk-pick">${icon('check')}</span>`:''}</span>
      <span class="lk-memo"><b>${x.evidence}</b><small>${esc(linkRecall(s,x.id))}</small></span>
    </button>`;
  }).join('');
  const status=s.links[i]?'연결 완료':hasStage&&!hasReason?'이유가 빠졌어요':!hasStage&&hasReason?'증거가 빠졌어요':'';
  // 단계 번호: 고르면 색이 차고, 연결이 완성돼야 ✓가 된다(틀린 짝에 ✓가 보이지 않게).
  const num=(n,on)=>`<span class="lk-num${tied?' ok':on?' on':''}" aria-hidden="true">${tied?icon('check'):n}</span>`;
  const tab=k=>`<button type="button" data-action="case" data-value="${k}" style="--i:${k}" class="${i===k?'active':''}${s.links[k]?' done':''}${first(k)?' starred':''}"${i===k?' aria-current="step"':''} aria-label="상황 ${k+1}${s.links[k]?', 연결 완료':''}${first(k)?', 별':''}">${k+1}${s.links[k]?`<span class="lk-seal">${icon(first(k)?'star':'check')}</span>`:''}</button>`;
  // 「다음 상황」은 아직 잇지 않은 첫 상황으로 간다(예전에 저절로 넘어가던 곳과 같다).
  const nextCase=Math.max(0,remaining);
  return `<section class="link-page link-desk${tied?' is-tied':''}${linked?' all-linked':''}">
    <header class="lk-head">
      <div class="link-title"><h1>증거 연결</h1><p class="link-bonus">${icon('star')}${starsKnown?`<span class="lk-bonus-rule">${rule} · </span><span class="sr-only">별 </span>${stars}개`:`<span>${rule}</span>`}</p></div>
      <nav class="case-tabs" aria-label="상황 이동"><span class="lk-count" aria-hidden="true">연결 <b>${done}</b> / ${finalCases.length}</span>${finalCases.map((_,k)=>tab(k)).join('')}</nav>
    </header>
    ${s.completed.length<5?'<p class="practice-banner">연습 모드 · 내 조사 기록을 모으면 연결을 저장할 수 있어요.</p>':''}
    <div class="lk-board">
      <div class="lk-case">
        <div class="case-copy"><h2>${num(1,hasStage||hasReason)}${c.title}</h2><p>${c.problem}</p></div>
        <div class="lk-chain" aria-hidden="true">
          <i class="lk-wire${hasStage?' on':''}"></i>
          <div class="lk-slot lk-slot-record${picked?' filled':''}"${picked?` style="${art(picked)}"`:''}>${picked?`${shots(picked)}<b>${picked.evidence}</b>`:'<span><em>2</em>조사 기록</span>'}</div>
          <i class="lk-wire${hasReason?' on':''}"></i>
          <div class="lk-slot lk-slot-reason${hasReason?' filled':''}">${hasReason?`<b>${esc(c.reasons[local.linkReason])}</b>`:'<span><em>3</em>이유</span>'}</div>
          ${tied?`<strong class="lk-done link-done">${icon(first(i)?'star':'check')}연결 완성!</strong>`:''}
        </div>
        <div class="link-status sr-only">${status}</div>
      </div>
      ${hasStage?`<div class="lk-step lk-reasons-step" role="group" aria-labelledby="link-reason-heading">
        <div class="lk-step-row"><h3 id="link-reason-heading">${num(3,hasReason)}이유 고르기</h3>${tied?'':btn(`${icon('reset')}기록 다시 고르기`,'link-stage','','secondary lk-restage')}</div>${choose('linkReason',shuffled(c.reasons.map((r,k)=>[String(k),r]),'link:'+i),String(local.linkReason??''),Boolean(local.linkLock))}
      </div>`:`<div class="lk-step lk-records-step" role="group" aria-labelledby="link-evidence-heading">
        <h3 id="link-evidence-heading">${num(2,hasStage)}내 조사 기록 고르기</h3><div class="lk-records">${choices}</div>
      </div>`}
    </div>
    <footer class="lk-foot">
      ${character(i%2?'jjang':'buri')}
      <p id="hint" role="status"></p>
      <div class="link-actions">${btn('연결 확인','check-link',i,'primary')}${linked?btn(`복구된 이야기 보기 ${icon('arrow')}`,'go','ending','secondary'):btn(`${nextCase>i?'다음 상황':'남은 상황 풀기'} ${icon('arrow')}`,'case',nextCase,'secondary')}</div>
    </footer>
  </section>`;
}

export function ending(s) {
  const actual=!s.settings.unlockAll&&allLinked(s);
  return `<section class="ending-page">
    <div class="ending-message">
      <h1>${actual?'푸른행성이 다시 연결됐어!':'우리가 지킬 푸른행성'}</h1>
      <p>${actual?'관찰한 생물과 보호할 까닭을 친구에게 설명해 줘.':'다섯 상황에 증거를 연결하면 조사원 인증서를 받을 수 있어.'}</p>
      ${achievementPanel(s)}
    </div>
    <div class="ending-friends" aria-hidden="true">${character('buri')}${character('jjang')}</div>
    <footer class="ending-actions">
      ${actual?`<button class="secondary ending-replay" data-action="story-video" data-value="finale">${icon('play')} 영상 다시 보기</button>`:''}
      ${go(`${actual?'조사원 인증서':'인증서 미리보기'} ${icon('arrow')}`,'certificate')}
    </footer>
  </section>`;
}
// 첫 시도에 맞힌 확장 활동 수(2026-11-21). 기록이 시작되기 전 저장이면 아무것도 보이지 않는다.
function firstTryLine(s) {
  const rs = chapters.map(c => s.evidence[c.id]?.research).filter(Boolean);
  if (!rs.some(r => (r.firstTry?.length ?? 0) + (r.missed?.length ?? 0) > 0)) return '';
  const first = rs.reduce((sum, r) => sum + (r.firstTry ?? []).filter(id => r.solved?.includes(id)).length, 0);
  return `<small class="certificate-first-try"> · 첫 시도에 맞힌 활동 ${first}개</small>`;
}
export function certificate(s) {
  const actual=!s.settings.unlockAll&&allLinked(s)&&s.issuedAt;
  const date=actual?new Date(s.issuedAt).toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul'}):'연습용 예시';
  return certificatePaper({actual,date,promise:conservationMessage(s)});
}
