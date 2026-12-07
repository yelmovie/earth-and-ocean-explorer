import { certificatePaper } from './certificate.js';
import { activityControls } from './activity-flow.js';
import { companion } from './companion.js';
import { tideComparison } from './interactions.js';
import { challengeScreen } from './challenges.js';
import { icon } from './icons.js';
import { shuffled } from './shuffle.js';
import { challenges, CHAPTER_TASKS } from './challenge-data.js';
import { chapters, sites, terrains, creatures, finalCases, asset, tideHeight, timeLabel, AREA_GRID } from './data.js';
import { aReady, canAccess, allLinked, tideIntervalDirection, earthProgress } from './state.js';
import { achievementPanel } from './achievement.js';
import { specimen } from './specimens.js';
import { illustration } from './illustrations.js';
import { hubResidents } from './hub-world.js';
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const btn = (label, action, value = '', cls = '', disabled = false) => `<button class="${cls}" data-action="${action}" data-value="${esc(value)}" ${disabled ? 'disabled' : ''}>${label}</button>`;
export const character = (who = 'buri', cls = '') => `<img class="character ${who} ${cls}" src="${illustration(who)}" alt="${who === 'buri' ? '탐사원 부리' : '탐사원 짱이'}" decoding="async" draggable="false">`;
const choose = (field, options, value) => `<div class="choices">${options.map(([v,l]) => `<button class="choice ${value === v ? 'selected' : ''}" data-action="choose" data-field="${field}" data-value="${esc(v)}" aria-pressed="${value === v}"><span class="choice-dot">${value === v ? '✓' : ''}</span>${esc(l)}</button>`).join('')}</div>`;
const select = (label, field, options, value) => `<label class="select-label"><span class="select-title">${esc(label)}</span><select data-field="${field}" aria-label="${esc(label)}"><option value="">특징 고르기</option>${options.map(([v,l]) => `<option value="${esc(v)}" ${String(v) === String(value) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
const note = text => `<button type="button" class="field-note" data-note="${esc(text)}">더 알아보기</button>`;
const progress = (value,max,label) => `<div class="mini-progress"><span>${label}</span><b>${value} / ${max}</b><div><i style="width:${value/max*100}%"></i></div></div>`;
const go = (text, route, disabled = false) => btn(text, 'go', route, 'primary', disabled);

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
  return `${observed.join('·')}의 특징을 관찰함. 갯벌은 여러 생물이 살아가는 소중한 곳임. 생물의 구멍과 갈대를 건드리지 않고, 쓰레기는 되가져감.`;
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
      <div class="hub-dock" role="group" aria-label="지도 도구">
        <button type="button" class="hub-medal" data-hub-boat aria-pressed="true" aria-label="조사선 타고 이동하기" title="조사선 타고 이동하기">${art('btn-boat')}</button>
        <button type="button" class="hub-medal" data-hub-hand aria-pressed="false" aria-label="손으로 지도 움직이기" title="손으로 지도 움직이기">${art('btn-hand')}</button>
        <button type="button" class="hub-medal" data-hub-overview aria-pressed="false" aria-label="지도 전체 보기" title="지도 전체 보기">${art('btn-map')}</button>
      </div>
      <div class="hub-next-stack">
        <button class="hub-next${finalOpen ? '' : ' map-next-cue'}" data-action="${finalOpen ? 'go' : 'travel'}" data-value="${finalOpen ? 'report' : next.id}" aria-label="${esc(destination)} ${finalOpen ? '살펴보기' : '이동하기'}"><span>${esc(destination)}</span>${icon('arrow')}</button>
      </div>
      <button class="hub-companion" data-hub-guide aria-label="모아에게 다음 할 일 물어보기" title="모아에게 물어보기">${art('badge-chat')}</button>
    </div>
  </section>`;
}
export function learning(s,n,step,review={}) {
  if(step==='c'||step==='d')return challengeScreen(s,n,step);
  const c=chapters[n-1],practice=step==='b'&&!aReady(s,n);
  return `<section class="learning"><div class="page-heading"><div><p class="stage-location">${c.title}</p><h1>${c.steps[step==='a'?0:1]}</h1></div><nav class="step-tabs" aria-label="탐사 단계">${['a','b','c','d'].map((p,i)=>btn(`${canAccess(s,`s${n}${p}`)?'':icon('lock','tab-lock')}${i+1}. ${['관찰','비교','도전','적용'][i]}`,'go',`s${n}${p}`,step===p?'active':'',!canAccess(s,`s${n}${p}`))).join('')}</nav></div>${practice?'<div class="practice-banner">연습 · 관찰을 마치면 내 기록으로 저장돼.</div>':''}<div class="activity${review.predict?' predicting':''}" data-chapter="${n}">${review.predict?`<div class="predict-card" role="group" aria-labelledby="predict-q"><p id="predict-q">${icon('compass')}${esc(review.predict[1])}</p><div class="choices predict-choices">${review.predict[2].map(([id,label])=>btn(esc(label),'predict',id,'choice')).join('')}</div></div>`:''}${stageScreen(s,n,step,practice,review)}</div><footer class="mission-footer">${companion(s,n,step)}<p id="hint" class="activity-guide" role="status"></p>${activityControls(`s${n}${step}`,s.settings.showAutoplay)}${step==='a'?btn('다음 · 비교하기 →','next',n,'primary'):btn('다음 · 도전하기 →','complete',n,'primary')}</footer></section>`;
}
function stageScreen(s,n,step,practice,review) {
  const d=s.drafts[n];
  if(n===1 && step==='a') return earthObservation(d);
  if(n===1) return areaCompare(d,review);
  if(n===2&&step==='a') return `<div class="work-panel experiment"><div class="beaker-pair">${beaker('육지의 물',d.fresh,false)}${beaker('바닷물',d.sea,true)}</div><div class="experiment-fields">${[['fresh','육지의 물 양'],['sea','바닷물 양'],['heatFresh','육지의 물 가열 세기'],['heatSea','바닷물 가열 세기']].map(([key,label])=>`<label class="range-field"><span>${label}</span><output>${key.startsWith('heat')?(d[key]===1?'약하게':'세게'):d[key]+' mL'}</output><input type="range" data-field="${key}" aria-label="${label}" min="${key.startsWith('heat')?1:20}" max="${key.startsWith('heat')?2:60}" step="${key.startsWith('heat')?1:20}" value="${d[key]}"></label>`).join('')}</div></div><aside class="work-panel"><h2>가열 뒤 무엇이 남을까?</h2><p class="lab-readiness sr-only" data-lab-status role="status"></p>${choose('prediction',[['same','두 물에 남는 것이 같을 것 같아'],['different','두 물에 남는 것이 다를 것 같아']],d.prediction)}${note('예상은 틀려도 괜찮아. 다음 화면에서 증거로 확인해 보자. 실제 가열은 어른과 안전하게 해야 해.')}</aside>`;
  if(n===2) return `<div class="work-panel experiment"><div class="segment">${btn('가열 전 보기','experiment-view','before',d.view==='before'?'active':'')}${btn('가열 후 보기','experiment-view','after',d.view==='after'?'active':'',!d.heated)}</div><div class="beaker-pair" id="experiment-visual">${beaker('육지의 물',d.fresh,false,d.heated&&d.view==='after')}${beaker('바닷물',d.sea,true,d.heated&&d.view==='after')}</div>${btn(d.heated?'다시 가열':'가열하기','heat','',d.heated?'secondary':'primary')}<p class="prediction-recall">내 예상: <b>${d.prediction==='same'?'남는 것이 같을 것 같아':d.prediction==='different'?'남는 것이 다를 것 같아':'연습용 실험'}</b></p></div><aside class="work-panel"><details class="question-step" name="lab-result" ${!d.residue?'open':''}><summary>1. 남은 물질 ${d.residue?'✓':''}</summary>${choose('residue',[['same','두 물 모두 같은 양의 흰 물질이 남았어'],['sea','바닷물 쪽에 흰 물질이 더 뚜렷하게 남았어']],d.residue)}</details><details class="question-step" name="lab-result" ${d.residue?'open':''}><summary>2. 이유 설명 ${d.reason?'✓':''}</summary>${choose('reason',[['dissolved','바닷물에 소금 등 물질이 녹아 있었어'],['created','가열 장치가 소금을 새로 만들었어']],d.reason)}</details>${note('가열 전후 그림을 오가며 물이 줄어든 곳과 바닥에 남은 흔적을 살펴봐요.')}</aside>`;
  if(n===3&&step==='a') return `<div class="coast-observation"><div class="coast-view" style="background-image:url('${asset('coast')}');background-position:${d.pan}% center"><div class="camera-viewfinder"></div>${terrains.map(t=>`<button class="hotspot" style="left:${Math.max(6,Math.min(94,t.x*1.2-d.pan*.2))}%;top:${t.y}%" data-action="target" data-value="${t.id}" aria-label="${t.name} ${d.photos.includes(t.id)?'앨범에서 보기':'촬영'}">${icon(d.photos.includes(t.id)?'check':'camera')}</button>`).join('')}</div><div class="pan-control"><label>${icon('hand')}<input aria-label="해안 둘러보기" type="range" min="0" max="100" value="${d.pan}" data-field="pan"></label></div></div><aside class="work-panel coast-journal"><h2>사진 앨범</h2><div class="photo-slots">${terrains.map(t=>`<span class="${d.photos.includes(t.id)?'filled':''}${d.photos.includes(t.id)&&d.target===t.id?' current-photo':''}" style="${d.photos.includes(t.id)?coastPhotoStyle(t,d):''}" aria-label="${t.name} ${d.photos.includes(t.id)?'촬영함':'미촬영'}">${icon(d.photos.includes(t.id)?'check':'camera')}<b>${t.name}</b></span>`).join('')}</div>${note('사진은 실제 조사 앨범과 최종 보고서에 들어가. 사람 얼굴을 촬영하는 카메라는 쓰지 않아.')}</aside>`;
  if(n===3){const focus=terrains.find(t=>d.pins[t.id]&&d.features[t.id]!==t.feature)??terrains.find(t=>!d.pins[t.id]);return `<div class="album-grid">${terrains.map(t=>`<article class="photo-card ${focus?.id===t.id?'is-focus':''} ${d.pins[t.id]&&d.features[t.id]===t.feature?'is-done':''}"><button class="photo-image" data-action="pin" data-value="${t.id}" style="${coastPhotoStyle(t,d)}" aria-label="${t.name} 사진에 특징 핀 찍기">${d.pins[t.id]?`<span class="photo-pin" style="left:${d.pins[t.id].x}%;top:${d.pins[t.id].y}%"><img src="${asset('map-ui/badge-pin')}" alt="" draggable="false"></span>`:'<span class="pin-help">'+icon('pin')+'</span>'}</button><b>${t.name}</b>${d.features[t.id]?`<button class="feature-chip ${d.features[t.id]===t.feature?'':'recheck'}" data-action="choose" data-field="features.${t.id}" data-value="" aria-label="${t.name} 특징 다시 고르기"><span>${d.features[t.id]===t.feature?'✓ ':'다시 확인 · '}${esc(d.features[t.id])}</span><small class="chip-redo">${icon('reset')}</small></button>`:''}</article>`).join('')}</div><aside class="work-panel coast-feature-panel" ${focus&&!d.pins[focus.id]?'data-awaiting-pin':''}>${focus?`<span class="sr-only">본 사진 ${d.photos.length} / 4 · 정확히 분류 ${terrains.filter(t=>d.pins[t.id]&&d.features[t.id]===t.feature).length} / 4</span><h2>${focus.name} 사진의 특징은?</h2>${d.pins[focus.id]?choose(`features.${focus.id}`,terrains.map(x=>[x.feature,x.feature]),d.features[focus.id]):''}`:`<h2>동굴과 구멍 난 바위는 어떻게 달라?</h2>${choose('compare',[['same','둘 다 구멍 너머로 바다가 보여'],['through','동굴은 안쪽이 어둡고, 구멍 난 바위는 바다가 보여']],d.compare)}`}${note('사진에서 본 특징을 눌러 표시해요. 새 관찰 그림은 학습용으로 만든 모습이에요. 실제 바닷가의 동굴과 바위 모양은 다양해요.')}</aside>`;}
  if(n===4&&step==='a') return `<div class="work-panel tide-work"><div class="tide-live">${tideScene(d.time)}</div><label class="timeline">관측 시각 <output>${timeLabel(d.time)}</output><input type="range" min="0" max="6" step="1" value="${d.time}" data-field="time" aria-label="관측 시각"/><span>06:00 <i>12:00</i> 18:00</span></label></div><aside class="work-panel"><h2>두 순간의 기록</h2><div class="record-slot"><b>A · 앞선 시각</b><span>${d.a===null?'기록 전':timeLabel(d.a)}</span>${btn(d.a===d.time?'✓ 이 시각 저장됨':'이 순간을 A에 담기','tide-save','a','secondary',d.a===d.time)}</div><div class="record-slot"><b>B · 나중 시각</b><span>${d.b===null?'기록 전':timeLabel(d.b)}</span>${btn(d.b===d.time?'✓ 이 시각 저장됨':'이 순간을 B에 담기','tide-save','b','secondary',d.b===d.time)}</div>${note('이 시간은 연습용 모형이에요. 실제 체험 전에는 어른과 해당 장소·날짜의 국립해양조사원 공식 물때 및 현장 안전 안내를 확인해요.')}</aside>`;
  if(n===4) {const a=d.a??0,b=d.b??3;return `<div class="work-panel">${tideComparison(a,b,tideScene)}<div class="segment">${btn(d.markers.includes('pole')?'✓ 기둥에서 비교함':'기둥에서 비교','marker','pole',d.markers.includes('pole')?'selected':'')}${btn(d.markers.includes('rock')?'✓ 바위에서 비교함':'바위에서 비교','marker','rock',d.markers.includes('rock')?'selected':'')}</div>${note('비교선을 움직이며 같은 기둥의 눈금에 물이 닿는 위치가 어떻게 달라지는지 살펴봐요.')}</div><aside class="work-panel"><details class="question-step" name="tide-result" ${!d.direction?'open':''}><summary>1. 물 높이가 어떻게 됐어? ${d.direction?'✓':''}</summary>${choose('direction',[['up','물 높이가 높아졌어 ↑'],['down','물 높이가 낮아졌어 ↓']],d.direction)}</details><details class="question-step" name="tide-result" ${d.direction?'open':''}><summary>2. 이 변화의 이름은? ${d.concept?'✓':''}</summary>${choose('concept',[['in','바닷물이 들어오는 밀물'],['out','바닷물이 빠지는 썰물']],d.concept)}</details></aside>`;}
  // 5장 관찰(2026-12-01): 흔적 확대 그림을 먼저 보고 누구일지 예상한 뒤, 생물을 크게 보고 특징을 고른다.
  // 예상(review.traceGuess)과 틀린 횟수(review.featureMissed)는 이번 방문 동안만 쓰고 저장하지 않는다.
  if(n===5&&step==='a') {
    const c=creatures.find(c=>c.id===d.selected),found=c&&d.found.includes(c.id),guess=c&&!found?review.traceGuess?.[c.id]:null,asking=c&&!found&&!guess;
    const missed=c?review.featureMissed?.[c.id]??[]:[],marked=!found&&missed.length>=3?new Set(missed):new Set();
    const picture=!c?'':asking?`<div class="specimen trace-zoom"><img class="specimen-image" src="${illustration(`trace-${c.id}`)}" alt="${esc(c.trace)}을 가까이에서 본 그림" width="800" height="800" decoding="async"></div>`:`<div class="specimen">${specimen(c.id)}</div>`;
    const title=!c?'누가 남긴 흔적일까?':asking?'가까이 보니 이런 모습이야. 누구일까?':c.name;
    const recall=guess?`<p class="guess-recall">${guess===c.id?'예상이 맞았어!':`내 예상은 ${creatures.find(x=>x.id===guess).name}였어. 더 가까이 보니 ${c.name}였어!`}</p>`:'';
    const choices=!c?'':asking?`<div class="creature-features choices trace-guesses" role="group" aria-label="내 예상">${creatures.map(x=>`<button class="choice" data-action="trace-guess" data-value="${x.id}"><span class="choice-dot"></span>${x.name}</button>`).join('')}</div>`:`<div class="creature-features choices">${creatures.map(x=>`<button class="choice ${d.features[c.id]===x.feature?'selected':''} ${d.found.includes(c.id)&&d.features[c.id]===x.feature?'recorded':''}${marked.has(x.feature)?' recheck':''}" data-action="observe-feature" data-creature="${c.id}" data-value="${esc(x.feature)}" aria-pressed="${d.features[c.id]===x.feature}"><span class="choice-dot">${d.features[c.id]===x.feature?'✓':''}</span>${x.feature}${marked.has(x.feature)?'<small class="option-recheck">다시 보기</small>':''}</button>`).join('')}</div>`;
    return `<div class="mudflat-view" style="background-image:url('${asset('mudflat')}')"><button class="survey-lens" style="left:50%;top:22%;background-image:url('${asset('mudflat')}')" aria-label="돋보기 끌기. 생물 흔적 버튼으로도 관찰할 수 있어."></button>${creatures.map(x=>`<button class="trace ${d.found.includes(x.id)?'found':''} ${d.selected===x.id?'selected':''}" style="left:${x.x}%;top:${x.y}%" data-action="creature" data-value="${x.id}"><span>${icon(d.found.includes(x.id)?'check':'search')}</span><small>${({crab:'구멍과 발자국',skipper:'물가의 움직임',reed:'가느다란 잎'})[x.id]}</small></button>`).join('')}</div><aside class="work-panel creature-notebook${asking?' is-guessing':''}"><div class="creature-header"><div><h2>${title}</h2>${recall}</div>${picture}</div>${choices}${progress(d.found.length,3,'생태 기록')}</aside>`;
  }
  return `<div class="work-panel"><h2>내 생태 도감</h2><div class="creature-cards">${creatures.map(c=>`<article><span class="creature-icon">${specimen(c.id)}</span><div><b>${c.name}</b><p>${esc(d.features[c.id]||c.feature)}</p></div></article>`).join('')}</div>${choose('value',[['empty','갯벌은 비어 있는 땅이야'],['habitat','갯벌은 다양한 생물이 살아가는 곳이야']],d.value)}</div><aside class="work-panel"><h2>어떤 약속이 도움이 될까?</h2>${choose('action',[['collect','보이는 생물을 모두 잡아 와'],['observe','구멍을 파헤치지 않고 관찰하고 쓰레기는 되가져가'],['pave','생물이 살기 좋도록 갯벌을 바닥재로 덮어']],d.action)}${note('네가 찾은 생물과 특징이 최종 보호 제안의 근거가 될 거야.')}</aside>`;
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
      <button type="button" class="secondary earth-atmosphere" data-action="atmosphere" aria-controls="site-detail" aria-expanded="false">${d.atmosphere?'✓ 대기 관찰함':'대기 관찰'}</button>
    </div>
    <section id="site-detail" class="earth-popover" aria-labelledby="earth-detail-title" hidden>
      <div class="earth-popover-head"><h2 id="earth-detail-title" tabindex="-1"></h2><button type="button" class="earth-close" data-action="earth-close" aria-label="관찰 카드 닫기">${icon('close')}</button></div>
      <div class="earth-picture" role="img"></div>
      <p></p>
    </section>
  </div>`;
}
// 1장 비교: ① 넓이가 같은 칸 50개로 나눈 세계 지도에서 육지가 많은 칸을 칠하고, ② 칠한 칸과 남은 칸을 세어 어느 쪽이 넓은지 고르고, ③ 칸으로 견줄 수 있는 까닭을 고른다.
// 지도와 칸 정답은 scripts/prepare-area-compare.mjs가 만든다(원통 정적도법이라 칸마다 실제 넓이가 같다).
function areaCompare(d,review) {
  const total=AREA_GRID.cells.length,land=d.cells.length,sea=total-land;
  // 틀리게 냈을 때만 있다: 고친 칸과 고친 질문을 반짝인 뒤 main.js가 도전으로 넘긴다. 두 질문을 함께 펼치려고 그동안 name(하나만 펼침)을 뗀다.
  const reveal=review.areaReveal,fixed=new Set(reveal?.cells||[]),fixedField=new Set(reveal?.fields||[]),check=new Set(review.areaCheck||[]);
  const cells=Array.from({length:total},(_,i)=>{const on=d.cells.includes(String(i));return `<button type="button" class="area-cell${on?' land':''}${fixed.has(i)?' reveal':''}${check.has(i)?' recheck':''}" data-action="area-cell" data-value="${i}" aria-pressed="${on}" aria-label="${Math.floor(i/AREA_GRID.cols)+1}째 줄 ${i%AREA_GRID.cols+1}째 칸${on?', 육지로 칠함':''}${check.has(i)?', 다시 볼 칸':''}"${reveal?' disabled':''}></button>`;}).join('');
  const tiles=Array.from({length:total},(_,i)=>`<i class="${i<sea?'area-sea':'area-land'}"></i>`).join('');
  const step=(n,field,title,options)=>`<details class="question-step${fixedField.has(field)?' reveal':''}"${reveal?'':' name="area-result"'} ${reveal||(field==='conclusion'?!d.conclusion:d.conclusion)?'open':''}><summary><span class="area-step" aria-hidden="true">${n}</span>${title} ${d[field]?'✓':''}</summary>${choose(field,options,d[field])}</details>`;
  return `<div class="work-panel area-paint${reveal?' revealing':''}">
    <h2><span class="area-step" aria-hidden="true">1</span>육지가 절반보다 많은 칸을 눌러 칠해요</h2>
    <p class="area-rule">칸 ${total}개는 지구 위에서 실제 넓이가 모두 같아요. 해안이 걸친 칸은 더 많은 쪽으로 정해요.</p>
    <figure class="area-map-box"><div class="area-map"><img src="${illustration('area-world-map')}" alt="넓이가 같은 칸으로 나눈 세계 지도" decoding="async" draggable="false"><div class="area-grid" role="group" aria-label="넓이가 같은 칸 ${total}개" style="--cols:${AREA_GRID.cols};--rows:${AREA_GRID.rows}">${cells}</div></div></figure>
  </div><aside class="work-panel area-count${reveal?' revealing':''}">
    <figure class="area-tally" role="img" aria-label="칠한 육지 칸 ${land}개, 남은 바다 칸 ${sea}개"><div class="area-tiles" aria-hidden="true">${tiles}</div><figcaption aria-hidden="true"><span class="area-key-sea">바다 ${sea}칸</span> <span class="area-key-land">육지 ${land}칸</span></figcaption></figure>
    ${reveal?`<p class="area-clue" role="status">정답을 보여 줄게요. ${fixed.size?`반짝이는 칸 ${fixed.size}개를 고쳤어요. `:''}바다가 육지보다 두 배 넘게 넓어요.</p>`:''}
    ${step(2,'conclusion','어느 쪽이 더 넓어?',[['sea','바다가 육지보다 넓어'],['land','육지가 바다보다 넓어']])}
    ${step(3,'areaReason','바다 칸은 육지 칸의 몇 배쯤이야?',[['twice','두 배보다 많아'],['same','육지 칸과 비슷해']])}
  </aside>`;
}
function beaker(name,amount,salt,after=false) {
  return `<div class="beaker-item"><h3>${name}</h3><div class="beaker ${salt?'sea-beaker':'fresh-beaker'} ${after?'evaporated':''}"><div class="beaker-vessel" aria-hidden="true"><div class="beaker-fill"><div class="water" style="height:${after?0:amount}%"><i class="water-surface"></i></div><div class="beaker-scale"><i style="bottom:60%">60</i><i style="bottom:40%">40</i><i style="bottom:20%">20</i></div></div><img class="beaker-glass" src="${illustration('lab-beaker')}" alt="" decoding="async" draggable="false"><span class="beaker-unit">mL</span>${after&&salt?`<img class="salt-pile" src="${illustration('lab-salt')}" alt="" decoding="async" draggable="false">`:''}</div><div class="hotplate" aria-hidden="true"><img src="${illustration('lab-hotplate')}" alt="" decoding="async" draggable="false"></div><span class="beaker-mark">${after?(salt?'흰 물질이 남음':'이번 표본은 적게 남음'):`${amount} mL`}</span></div></div>`;
}
export function tideScene(t) {
  const h=tideHeight(t),y=210-h,level=h===83?'물이 가장 높은 상태':h===28?'물이 가장 낮은 상태':'중간 물 높이';
  return `<svg class="tide-scene" data-water-height="${h}" viewBox="0 0 480 270" role="img" aria-label="${timeLabel(t)}, ${level}. 같은 기둥과 바위에 닿는 물 높이를 비교하는 해안 관측 모형"><image class="tide-foreshore" href="${asset('tide-foreshore')}" x="0" y="0" width="480" height="270" preserveAspectRatio="xMidYMid slice"/><image class="tide-sprite" href="${illustration('tide-rock')}" x="92" y="136" width="160" height="74"/><image class="tide-sprite" href="${illustration('tide-pole')}" x="319" y="66" width="21" height="168" preserveAspectRatio="none"/><path d="M321 91h17m-17 25h17m-17 25h17m-17 25h17m-17 25h17m-17 25h17" stroke="#2a3f3a" stroke-width="5.5" opacity=".55"/><path d="M321 91h17m-17 25h17m-17 25h17m-17 25h17m-17 25h17m-17 25h17" stroke="#fff4d2" stroke-width="3"/><path d="M0 ${y+30} Q240 ${y-10} 480 ${y+10}V270H0Z" fill="#258caa" opacity=".84"/><path d="M0 ${y+30}Q240 ${y-10} 480 ${y+10}" fill="none" stroke="#e1ffff" stroke-width="4"/><path d="M0 ${y+39}Q240 ${y-1} 480 ${y+19}" fill="none" stroke="#82d0d2" stroke-width="2" opacity=".75"/><path d="M28 246h40m23-16h38m96 22h55m112-15h47" stroke="#b2e3dd" stroke-width="3" stroke-linecap="round"/><path d="M28 258h21m106-13h28m145-4h27m75 16h22" stroke="#70bfc6" stroke-width="2" stroke-linecap="round"/><image class="tide-sprite" href="${illustration('tide-boat')}" x="206" y="${y-25}" width="88" height="35"/><g fill="#173f4b" font-family="NanumSquareNeo,sans-serif" font-size="18" font-weight="700"><rect x="94" y="102" width="66" height="29" rx="7" fill="#fffdf5" fill-opacity=".94"/><text x="127" y="123" text-anchor="middle">바위</text><path d="m137 131 18 18" stroke="#315c63" stroke-width="1.8"/><rect x="300" y="30" width="66" height="29" rx="7" fill="#fffdf5" fill-opacity=".94"/><text x="333" y="51" text-anchor="middle">기둥</text><path d="M330 59v10" stroke="#315c63" stroke-width="1.8"/></g><g data-tide-state="${level}" font-family="NanumSquareNeo,sans-serif" font-size="18" font-weight="700"><rect x="8" y="228" width="188" height="34" rx="8" fill="#fffdf5" fill-opacity=".96"/><text x="102" y="251" text-anchor="middle" fill="#173f4b">${level}</text></g></svg>`;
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
  if(n===1){const land=d.cells?.length??0;return `<p class="tag">내가 살펴본 곳 ${d.samples.length}곳</p><ul class="record-list">${d.samples.map(id=>{const p=sites.find(p=>p.id===id);return `<li><b>${p.name}</b> · ${p.type}</li>`;}).join('')}</ul><p>대기는 지구를 둘러싼 공기야.<br>${land?`넓이가 같은 칸 ${AREA_GRID.cells.length}개 가운데 육지는 ${land}칸, 바다는 ${AREA_GRID.cells.length-land}칸이었어. 바다가 육지보다 넓어.`:'지구 전체로 보면 바다가 육지보다 넓어.'}</p>`;}
  if(n===2)return `<p class="tag">같은 조건에서 비교했어</p><p>두 물 모두 ${d.fresh} mL · ${d.heatFresh===1?'약한':'센'} 가열 세기 · 같은 시간</p><div class="record-result"><b>${d.firstPrediction?'나의 처음 예상':'이전에 저장한 예상 (최초 여부 미확인)'}</b><p>${(d.firstPrediction||d.prediction)==='same'?'남는 것이 같을 것 같아':'남는 것이 다를 것 같아'}</p>${d.firstPrediction&&d.firstPrediction!==d.prediction?`<p>다시 생각한 예상: ${d.prediction==='same'?'남는 것이 같을 것 같아':'남는 것이 다를 것 같아'}</p>`:''}<b>관찰한 뒤의 설명</b><p>바닷물 쪽에 흰 물질이 더 뚜렷하게 남았어. 소금 등 물질이 녹아 있었기 때문이야.</p></div>`;
  if(n===3)return `<p class="note">사진에 직접 남긴 핀과 설명이야.</p><div class="album-grid record-album">${terrains.map(t=>`<article class="photo-card"><div class="photo-image" style="${coastPhotoStyle(t,d)}"><span class="photo-pin" style="left:${d.pins[t.id].x}%;top:${d.pins[t.id].y}%"><img src="${asset('map-ui/badge-pin')}" alt="" draggable="false"></span></div><b>${t.name}</b><p>${esc(d.features[t.id])}</p></article>`).join('')}</div>`;
  if(n===4)return `<div class="tide-pair"><div><h3>A · ${timeLabel(d.a)}</h3>${tideScene(d.a)}</div><div><h3>B · ${timeLabel(d.b)}</h3>${tideScene(d.b)}</div></div><p>기둥과 바위의 드러난 부분을 비교했어.<br>${tideIntervalDirection(d.a,d.b)?`물이 계속 ${d.direction==='up'?'높아지는 밀물':'낮아지는 썰물'} 구간을 관찰했어.`:'두 시각의 물 높이를 비교한 이전 기록이야. 그 사이에 물 높이의 방향이 바뀌었는지는 중간 기록도 살펴봐야 해.'}</p>`;
  return `<div class="creature-cards">${creatures.map(c=>`<article><span class="creature-icon">${specimen(c.id)}</span><div><b>${c.name}</b><p>${esc(d.features[c.id])}</p></div></article>`).join('')}</div><p><b>내 보호 약속</b><br>생물의 구멍을 파헤치지 않고 관찰하고, 쓰레기는 되가져갈 거야. 갯벌은 다양한 생물의 집이니까!</p>`;
}
export function recordDetail(s,n){
 const r=s.evidence[n]?.research;
 const answerText=t=>{const a=r?.answers[t.id];if(t.type==='choice')return t.options.find(o=>o.id===a)?.label??'';if(t.type==='multi')return (a??[]).map(id=>t.options.find(o=>o.id===id)?.label).join(' / ');if(t.type==='order')return (a??[]).map(id=>t.items.find(o=>o.id===id)?.label).join(' → ');return t.items.map(item=>item.label+' → '+t.bins.find(b=>b.id===a?.[item.id])?.label).join(' / ');};
 return observationRecordDetail(s,n)+(r?`<section class="record-extension"><h3>나의 도전·적용 기록 · ${r.solved.length} / ${CHAPTER_TASKS}</h3><ul class="record-list">${challenges[n].filter(t=>r.solved.includes(t.id)).map(t=>`<li><b>${esc(t.title)}</b><p>${esc(answerText(t))}</p></li>`).join('')}</ul></section>`:s.evidence[n]?'<p class="note">이전 탐사 기록이에요. 새 도전·적용 활동은 따로 탐사할 수 있어요.</p>':'');
}
const evidenceIcons=['earth','flask','camera','wave','leaf'];

export function report(s) {
  const cards=chapters.map(c=>{
    const record=s.evidence[c.id];
    const photos=c.id===3&&record?.data;
    const subject=icon(evidenceIcons[c.id-1],'evidence-symbol');
    const artwork=photos
      ? `<span class="evidence-art evidence-collage" aria-hidden="true">${terrains.map(t=>`<span style="${coastPhotoStyle(t,photos)}"></span>`).join('')}${subject}</span>`
      : `<span class="evidence-art" aria-hidden="true" style="background-image:url('${asset(c.asset)}')">${subject}</span>`;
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

export function link(s,local) {
  const i=local.caseIndex??0,c=finalCases[i];
  const remaining=finalCases.findIndex((_,k)=>!s.links[k]);
  const linked=allLinked(s);
  // 처음 고른 답으로 맞힌 상황에 별(F4 보너스, 2026-12-05). 틀려도 진행은 그대로다.
  const first=k=>s.links[k]&&s.achievement.linkFirst?.includes(k),stars=finalCases.filter((_,k)=>first(k)).length;
  const choices=chapters.map(x=>{
    const selected=local.linkStage===x.id;
    return `<button type="button" data-action="link-stage" data-value="${x.id}" aria-pressed="${selected}" class="${selected?'selected':''}">
      <span class="evidence-thumbnail" aria-hidden="true" style="background-image:url('${asset(x.asset)}')">${icon(evidenceIcons[x.id-1],'evidence-symbol')}</span>
      <b>${x.evidence}</b>
    </button>`;
  }).join('');
  const status=s.links[i]?'연결 완료':local.linkStage!=null&&local.linkReason==null?'이유가 빠졌어요':local.linkStage==null&&local.linkReason!=null?'증거가 빠졌어요':'';
  return `<section class="link-page">
    <div class="page-heading">
      <div class="link-title"><h1>증거 연결</h1><p class="link-bonus">${icon('star')}처음 고른 답으로 맞히면 별 · ${stars}개</p></div>
      <nav class="case-tabs" aria-label="상황 이동">${finalCases.map((_,k)=>`<button type="button" data-action="case" data-value="${k}" class="${i===k?'active':''}${first(k)?' starred':''}"${i===k?' aria-current="step"':''} aria-label="상황 ${k+1}${s.links[k]?', 연결 완료':''}${first(k)?', 별':''}">${s.links[k]?icon(first(k)?'star':'check'):k+1}</button>`).join('')}</nav>
    </div>
    ${s.completed.length<5?'<p class="practice-banner">연습 모드 · 내 조사 기록을 모으면 연결을 저장할 수 있어.</p>':''}
    <div class="link-layout">
      <div class="case-card">
        <div class="case-copy"><h2>${c.title}</h2><p>${c.problem}</p></div>
        ${character(i%2?'jjang':'buri')}
        <div class="link-status sr-only">${status}</div>
      </div>
      <div class="work-panel">
        <div class="link-choice-group" role="group" aria-labelledby="link-evidence-heading">
          <h3 id="link-evidence-heading">조사 기록</h3><div class="evidence-options">${choices}</div>
        </div>
        <div class="link-choice-group" role="group" aria-labelledby="link-reason-heading">
          <h3 id="link-reason-heading">이유</h3>${choose('linkReason',shuffled(c.reasons.map((r,k)=>[String(k),r]),'link:'+i),String(local.linkReason??''))}
        </div>
      </div>
    </div>
    <footer class="link-footer">
      <p id="hint" role="status"></p>
      <div class="link-actions">${btn('연결 확인','check-link',i,'primary')}${linked?btn(`복구된 이야기 보기 ${icon('arrow')}`,'go','ending','secondary'):i<4?btn(`다음 상황 ${icon('arrow')}`,'case',i+1,'secondary'):btn(`남은 상황 풀기 ${icon('arrow')}`,'case',Math.max(0,remaining),'secondary')}</div>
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
