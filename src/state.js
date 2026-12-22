import {normalizeMapHits} from './map-encounters.js';
import {normalizeExpeditions} from './expedition-state.js';
import {normalizeShells} from './map-shells.js';
import { freshResearch, normalizeResearch, researchReady, pageReady } from './challenge-data.js';
import { chapters, sites, terrains, creatures, routes, tideHeight, finalCases, AREA_GRID } from './data.js';
export const SAVE_KEY = 'blue-planet-hq:v2';
export function freshState() {
  return { version: 2, contentVersion: 3, research: freshResearch(), route: 'home', resume: 'hub', history: [], settings: { muted: false, bgmEnabled: true, sfxEnabled: true, voiceEnabled: true, volume: 0.6, volumeMigrated: true, sfxVolume: 1, unlockAll: false, flatGlobe: false, showAutoplay: false }, drafts: {
    1: { samples: [], atmosphere: false, classifications: {}, cells: [], conclusion: '', areaReason: '' },
    2: { fresh: 40, sea: 60, heatFresh: 1, heatSea: 2, prediction: '', firstPrediction: '', prepared: false, heated: false, seenBefore: false, seenAfter: false, view: 'before', residue: '', reason: '' },
    3: { photos: [], pins: {}, features: {}, compare: '', pan: 50, target: 'sand', photoVersion: 2 },
    4: { time: 0, a: null, b: null, markers: [], direction: '', flat: '', concept: '' },
    5: { found: [], features: {}, selected: '', value: '', reason: '', action: '' },
  }, expeditions: {}, restoration: {}, mapHits: {}, shells: [], completed: [], evidence: {}, links: {}, finalDrafts: {}, finalDraft: { caseIndex: 0, stage: null, reason: null }, achievement: { miss: {}, done: [] }, issuedAt: null, revised: 0, mapPosition: null, storyVideos: { intro: false, finale: false } };
}
const object = v => v !== null && typeof v === 'object' && !Array.isArray(v);
function sanitizedDraft(n,d) {
  const out=freshState().drafts[n];if(!object(d))return out;
  for(const [key,value] of Object.entries(out)){
    const candidate=d[key];
    if(Array.isArray(value)&&Array.isArray(candidate))out[key]=[...new Set(candidate.filter(v=>typeof v==='string'))].slice(0,20);
    else if(value===null&&(candidate===null||(Number.isInteger(candidate)&&candidate>=0&&candidate<=6)))out[key]=candidate;
    else if(object(value)&&object(candidate))out[key]=Object.fromEntries(Object.entries(candidate).filter(([k,v])=>/^[a-z]+$/.test(k)&&(typeof v==='string'||(object(v)&&Number.isFinite(v.x)&&Number.isFinite(v.y)))).slice(0,20).map(([k,v])=>[k,typeof v==='string'?v.slice(0,180):{x:Math.max(5,Math.min(95,v.x)),y:Math.max(5,Math.min(95,v.y))}]));
    else if(typeof value===typeof candidate&&['string','number','boolean'].includes(typeof value)&&(typeof candidate!=='number'||Number.isFinite(candidate)))out[key]=typeof candidate==='string'?candidate.slice(0,180):candidate;
  }
  if(n===1){out.samples=out.samples.filter(id=>sites.some(s=>s.id===id));out.cells=Array.isArray(d.cells)?[...new Set(d.cells.filter(i=>typeof i==='string'&&/^\d+$/.test(i)&&+i<AREA_GRID.cells.length))]:[];}
  if(n===2){for(const k of ['fresh','sea'])if(![20,40,60].includes(out[k]))out[k]=40;for(const k of ['heatFresh','heatSea'])if(![1,2].includes(out[k]))out[k]=1;}
  if(n===3){
    out.photos=out.photos.filter(id=>terrains.some(s=>s.id===id));
    out.pan=Math.max(0,Math.min(100,out.pan));
    if(!terrains.some(t=>t.id===out.target))out.target='sand';
    // Saved coordinates belong to the photo version used when they were placed.
    out.photoVersion=d.photoVersion===2?2:1;
  }
  if(n===4)out.time=Math.max(0,Math.min(6,Math.round(out.time)));
  if(n===5)out.found=out.found.filter(id=>creatures.some(s=>s.id===id));
  return out;
}
export function normalize(raw) {
  const base = freshState();
  if (!object(raw) || raw.version !== 2 || raw.contentVersion > 3) throw new Error('지원하지 않는 저장 형식');
  for (const key of ['muted', 'unlockAll', 'flatGlobe', 'showAutoplay']) base.settings[key] = raw.settings?.[key] === true;
  for (const key of ['bgmEnabled','sfxEnabled']) base.settings[key] = typeof raw.settings?.[key]==='boolean'?raw.settings[key]:raw.settings?.muted!==true;
  // 목소리 스위치(2026-11-20)가 없던 저장은 그때의 효과음 스위치를 이어받는다(그전까지 목소리가 효과음 스위치를 따랐다).
  base.settings.voiceEnabled = typeof raw.settings?.voiceEnabled==='boolean'?raw.settings.voiceEnabled:base.settings.sfxEnabled;
  if (Number.isFinite(raw.settings?.sfxVolume)) base.settings.sfxVolume = Math.max(0, Math.min(1, raw.settings.sfxVolume));
  base.research = normalizeResearch(raw.research);
  base.expeditions=normalizeExpeditions(raw.expeditions);
  if (Number.isFinite(raw.settings?.volume)) base.settings.volume = Math.max(0, Math.min(1, raw.settings.volume));
  // 배경음 기본값 0.35 → 0.6(2026-12-05): 옛 기본값 그대로인 저장은 학생이 손대지 않은 값으로 보고 한 번만 옮긴다. 바꾼 값은 그대로 둔다.
  if (raw.settings?.volumeMigrated !== true && raw.settings?.volume === 0.35) base.settings.volume = 0.6;
  for(let n=1;n<=5;n++)base.drafts[n]=sanitizedDraft(n,raw.drafts?.[n]);
  for(let n=1;n<=5;n++)if(Array.isArray(raw.completed)&&raw.completed.includes(n)){
    const candidate={...base,drafts:{...base.drafts,[n]:sanitizedDraft(n,raw.evidence?.[n]?.data)}};
    const legacy=raw.evidence?.[n]?.contentVersion!==3;
    if(baseStageValid(candidate,n)&&(legacy||researchReady({...base,research:normalizeResearch({[n]:raw.evidence?.[n]?.research})},n))){base.completed.push(n);base.evidence[n]=legacy?{title:chapters[n-1].evidence,data:structuredClone(candidate.drafts[n]),contentVersion:2}: {...evidenceFor(candidate,n),research:structuredClone(normalizeResearch({[n]:raw.evidence[n].research})[n])};}
  }
  base.achievement=normalizeAchievement(raw.achievement,base.completed);
  base.mapHits=normalizeMapHits(raw.mapHits,base.completed.map(String));
  // 지도에서 주운 조개(보너스): 아는 id만 남긴다. 이 칸이 없는 옛 저장은 빈 바구니로 시작한다.
  base.shells=normalizeShells(raw.shells);
  base.restoration = Object.fromEntries(base.completed.map(n=>[n,Array.isArray(raw.restoration?.[n])?[...new Set(raw.restoration[n].filter(i=>[0,1,2].includes(i)))]:[]]));
  for (let i = 0; i < finalCases.length; i++) if (object(raw.links?.[i])) {
    const l = raw.links[i]; if (l.stage === finalCases[i].stage && l.reason === finalCases[i].answer && base.completed.includes(l.stage)) base.links[i] = { stage: l.stage, reason: l.reason };
  }
  if(Number.isInteger(raw.finalDraft?.caseIndex)&&raw.finalDraft.caseIndex>=0&&raw.finalDraft.caseIndex<5)base.finalDraft.caseIndex=raw.finalDraft.caseIndex;
  if([1,2,3,4,5].includes(raw.finalDraft?.stage))base.finalDraft.stage=raw.finalDraft.stage;
  if([0,1,2].includes(raw.finalDraft?.reason))base.finalDraft.reason=raw.finalDraft.reason;
  for(let i=0;i<finalCases.length;i++)if(object(raw.finalDrafts?.[i])){
    const draft=raw.finalDrafts[i];
    base.finalDrafts[i]={stage:[1,2,3,4,5].includes(draft.stage)?draft.stage:null,reason:Number.isInteger(draft.reason)&&draft.reason>=0&&draft.reason<finalCases[i].reasons.length?draft.reason:null};
  }
  base.issuedAt = allLinked(base) && typeof raw.issuedAt === 'string' && !Number.isNaN(Date.parse(raw.issuedAt)) ? raw.issuedAt : null;
  base.route = routes.includes(raw.route) && canAccess(base, raw.route) ? raw.route : 'home';
  base.resume = routes.includes(raw.resume) && canAccess(base, raw.resume) ? raw.resume : 'hub';
  base.history = Array.isArray(raw.history) ? raw.history.filter(r => routes.includes(r)).slice(-40) : [];
  base.revised = Number.isInteger(raw.revised) ? Math.max(0, raw.revised) : 0;
  if (Number.isFinite(raw.mapPosition?.x) && Number.isFinite(raw.mapPosition?.y)) base.mapPosition = { x: raw.mapPosition.x, y: raw.mapPosition.y };
  // 인트로·파이널 영상을 이미 봤는지(2026-11-21). 처음 한 번만 저절로 열린다.
  // 이 기록이 없는 옛 저장은 이미 탐사를 시작했으면 인트로를, 다섯 기록을 다 연결했으면 파이널을 본 것으로 둔다(이어 하기에서 영상이 끼어들지 않게).
  if (object(raw.storyVideos)) for (const key of ['intro', 'finale']) base.storyVideos[key] = raw.storyVideos[key] === true;
  else base.storyVideos = { intro: base.completed.length > 0 || aReady(base, 1) || base.drafts[1].samples.length > 0, finale: allLinked(base) };
  return base;
}
// Each loaded state tracks the exact persisted value it owns. A stale tab or
// unreadable/newer save must not silently replace another learner's record.
const saveSessions = new WeakMap();
export function loadState(storage) {
  let raw;
  try {
    raw = storage.getItem(SAVE_KEY);
    const state = raw ? normalize(JSON.parse(raw)) : freshState();
    saveSessions.set(state, { raw, blocked: false });
    return { state, warning: '' };
  } catch {
    const state = freshState();
    saveSessions.set(state, { raw, blocked: true });
    return { state, warning: '기존 저장 기록을 읽지 못해 원본을 보존하고 있어. 지금 탐사는 임시 기록이야. 새로고침하거나 선생님과 설정의 기록 초기화를 확인해 줘.' };
  }
}
export function saveState(storage, state, { reset = false } = {}) {
  try {
    const session = saveSessions.get(state);
    const current = typeof storage.getItem === 'function' ? storage.getItem(SAVE_KEY) : null;
    if (!reset && (session?.blocked || (session && current !== session.raw) || (!session && current))) {
      return '기존 기록 또는 다른 창의 기록을 보호하려고 저장을 멈췄어. 현재 창을 닫기 전에 선생님과 확인해 줘.';
    }
    const raw = JSON.stringify(state);
    storage.setItem(SAVE_KEY, raw);
    saveSessions.set(state, { raw, blocked: false });
    return '';
  } catch { return '저장 공간을 사용할 수 없어. 지금은 계속할 수 있지만 창을 닫으면 기록이 사라질 수 있어.'; }
}
export function recordPrediction(state, value) {
  if (!['same', 'different'].includes(value)) return;
  const draft = state.drafts[2];
  if (!draft.firstPrediction) draft.firstPrediction = value;
  draft.prediction = value;
}
// 상황을 옮겨도 미완 증거·이유 선택을 보관한다. 완료 증거(links)와는 별도다.
export function selectFinalCase(s,index) {
  if(!Number.isInteger(index)||index<0||index>=finalCases.length)return false;
  s.finalDrafts??={};
  const current=s.finalDraft;
  s.finalDrafts[current.caseIndex]={stage:current.stage,reason:current.reason};
  const draft=s.finalDrafts[index]??s.links[index];
  s.finalDraft={caseIndex:index,stage:draft?.stage??null,reason:draft?.reason??null};
  return true;
}
export function previewState(student) {
  const preview = structuredClone(student);
  preview.settings.unlockAll = true;
  return preview;
}
export function tideIntervalDirection(a, b) {
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b > 6 || a >= b) return null;
  const direction = Math.sign(tideHeight(b) - tideHeight(a));
  if (!direction) return null;
  for (let time = a + 1; time <= b; time++) {
    if (Math.sign(tideHeight(time) - tideHeight(time - 1)) !== direction) return null;
  }
  return direction > 0 ? 'up' : 'down';
}

export function recordTideObservation(s, slot, time) {
  if (!['a', 'b'].includes(slot) || !Number.isInteger(time) || time < 0 || time > 6) return 'invalid';
  const draft = s.drafts[4];
  if (slot === 'b') {
    if (!Number.isInteger(draft.a)) return 'choose-a';
    if (time <= draft.a) return 'not-later';
    if (!tideIntervalDirection(draft.a, time)) return 'turns';
  }
  if (draft[slot] === time) return 'saved';
  draft[slot] = time;
  if (slot === 'a' && draft.b !== null && !tideIntervalDirection(time, draft.b)) draft.b = null;
  draft.markers = [];
  draft.direction = '';
  draft.flat = '';
  draft.concept = '';
  return 'saved';
}

export function aReady(s, n) {
  const d = s.drafts[n];
  if (n === 1) return new Set(d.samples).size >= 3 && d.atmosphere && ['육지', '바다'].every(t => d.samples.some(id => sites.find(v => v.id === id)?.type === t));
  if (n === 2) return d.prepared && [20,40,60].includes(d.fresh) && d.fresh === d.sea && [1,2].includes(d.heatFresh) && d.heatFresh === d.heatSea && ['same','different'].includes(d.prediction);
  if (n === 3) return terrains.every(t => d.photos.includes(t.id));
  if (n === 4) return Number.isInteger(d.a) && Number.isInteger(d.b) && d.a < d.b && tideHeight(d.a) !== tideHeight(d.b);
  return creatures.every(c => d.found.includes(c.id) && d.features[c.id] === c.feature);
}
// 지구 관측소 진행(2026-11-30): 지표 3곳(육지·바다 모두)과 지구를 둘러싼 공기 1을 처음부터 따로 센다.
// 한 종류만 세 곳을 골랐으면 3/3이 아니라 2/3으로 남아, 다 채웠는데 잠긴 것처럼 보이지 않는다.
export function earthProgress(d) {
  const kinds = new Set(sites.filter(v => d.samples.includes(v.id)).map(v => v.type)).size;
  return { sites: Math.min(new Set(d.samples).size, kinds < 2 ? 2 : 3), air: d.atmosphere ? 1 : 0 };
}
// 비교에서 도전으로 넘어갈 때만 더 확인하는 설명(explainOk): 1장 「바다가 더 넓다」의 근거(2026-11-30 몇 배쯤 → 2026-12-22 근거 고르기),
// 4장 드러난 갯벌의 변화, 5장 보전 근거 한 가지(2026-12-22).
// 이 물음이 없던 때의 완료 기록과 이미 도전 단계에 있는 저장은 그대로 인정한다(baseStageValid는 바꾸지 않는다).
// 육지 칸(L)은 모두 칠하고 바다 칸(S)은 하나도 칠하지 않았는지. 해안 칸(?)은 어느 쪽도 맞다.
export const areaCellsOk = d => [...AREA_GRID.cells].every((k, i) => k === '?' || (k === 'L') === d.cells.includes(String(i)));
export const areaCellsWrong = d => [...AREA_GRID.cells].flatMap((k, i) => k !== '?' && (k === 'L') !== d.cells.includes(String(i)) ? [i] : []);
// 'twice'는 12-22 이전 물음(몇 배쯤)의 정답이다. 그때 고른 저장도 그대로 맞게 본다.
export const areaReasonRight = d => ['tally', 'twice'].includes(d.areaReason);
export function explainOk(s, n) {
  if (s.completed.includes(n)) return true;
  const d = s.drafts[n];
  if (n === 1) return areaReasonRight(d);
  if (n === 4) return d.flat === (tideHeight(d.b) > tideHeight(d.a) ? 'less' : 'more');
  if (n === 5) return creatures.some(c => c.id === d.reason);
  return true;
}
// 틀리게 내도 정답을 한 번 보여 주고 넘어간다(2026-11-30): 잘못 칠한 칸을 바로잡고 두 질문을 정답으로 채운 뒤, 고친 칸 번호를 돌려준다.
export function revealArea(d) {
  const changed = areaCellsWrong(d);
  for (const i of changed) { const k = String(i), at = d.cells.indexOf(k); if (at < 0) d.cells.push(k); else d.cells.splice(at, 1); }
  const fields = ['conclusion', 'areaReason'].filter(k => d[k] !== { conclusion: 'sea', areaReason: 'tally' }[k]);
  d.conclusion = 'sea'; d.areaReason = 'tally';
  return { cells: changed, fields };
}
export function baseStageValid(s, n) {
  if (!aReady(s, n)) return false;
  const d = s.drafts[n];
  // 칸 칠하기 이전(표본 나누기 + 'global') 기록도 그대로 인정한다.
  if (n === 1) return areaCellsOk(d) && d.conclusion === 'sea' || d.conclusion === 'global' && d.samples.every(id => d.classifications[id] === sites.find(v => v.id === id)?.type);
  if (n === 2) return d.heated && d.seenBefore && d.seenAfter && d.residue === 'sea' && d.reason === 'dissolved';
  if (n === 3) return terrains.every(t => d.pins[t.id] && d.features[t.id] === t.feature) && d.compare === 'through';
  if (n === 4) return d.markers.includes('pole') && d.markers.includes('rock') && d.direction === (tideHeight(d.b) > tideHeight(d.a) ? 'up' : 'down') && d.concept === (tideHeight(d.b) > tideHeight(d.a) ? 'in' : 'out');
  return d.value === 'habitat' && d.action === 'observe';
}
export function canAccess(s, route) {
  if (!routes.includes(route)) return false;
  if (route === 'home' || route === 'hub' || s.settings.unlockAll) return true;
  const m = /^s([1-5])([abcd])$/.exec(route);
  if (m) { const n=+m[1]; return (n===1||s.completed.includes(n-1)) && (m[2]==='a'||m[2]==='b'&&aReady(s,n)||m[2]==='c'&&baseStageValid(s,n)||m[2]==='d'&&baseStageValid(s,n)&&pageReady(s,n,'c')); }
  if (route === 'report' || route === 'link') return s.completed.length === 5;
  return allLinked(s);
}
export function stageValid(s,n) { return baseStageValid(s,n)&&researchReady(s,n); }
export function evidenceFor(s, n) { return { title: chapters[n - 1].evidence, data: structuredClone(s.drafts[n]), contentVersion:3, research:structuredClone(s.research[n]) }; }
export function completeStage(s, n) {
  // Archived evidence keeps its original endpoint comparison; new records need one continuous direction.
  if (n === 4 && !(s.completed.includes(4) && s.evidence[4]) && !tideIntervalDirection(s.drafts[4].a, s.drafts[4].b)) return false;
  if (!stageValid(s, n)) return false;
  if (!s.completed.includes(n)) s.completed.push(n);
  s.achievement ??= { miss: {}, done: [] };
  if (!s.achievement.done.includes(n)) s.achievement.done.push(n);
  if (!s.evidence[n]) s.evidence[n] = evidenceFor(s, n); return true;
}
export function allLinked(s) { return s.completed.length === 5 && finalCases.every((c,i) => s.links[i]?.stage === c.stage && s.links[i]?.reason === c.answer); }
export function linkEvidence(s, index, stage, reason) {
  const c = finalCases[index];
  if (!c || stage !== c.stage || reason !== c.answer) return 'wrong';
  if (!s.completed.includes(stage)) return 'practice';
  if (s.links[index]?.stage === stage && s.links[index]?.reason === reason) return 'already-saved';
  s.links[index] = { stage, reason };
  if (allLinked(s) && !s.issuedAt) s.issuedAt = new Date().toISOString();
  return 'saved';
}

// 성취 기록(2026-12-01). miss: 활동(장+단계, 예: 1b·3c)마다 틀린 횟수와 받은 도움의 가장 높은 단계(1 다시 볼 곳, 2 단서, 3 절반 풀이).
// done: 이 기록을 남기기 시작한 뒤에 끝낸 장. 그 전에 끝낸 장은 기록이 없으니 「끝냈어요」로만 보인다. 성취 단계는 저장하지 않고 계산한다.
const ACTIVITY_KEY = /^[1-5][abcd]$/;
export function noteMiss(s, key, help) {
  if (!ACTIVITY_KEY.test(key)) return;
  s.achievement ??= { miss: {}, done: [] };
  const m = s.achievement.miss[key] ??= { wrong: 0, help: 0 };
  m.wrong = Math.min(999, m.wrong + 1); m.help = Math.max(m.help, Math.max(1, Math.min(3, help | 0)));
}
function normalizeAchievement(raw, completed) {
  const out = { miss: {}, done: [] };
  for (const [key, v] of Object.entries(object(raw?.miss) ? raw.miss : {})) if (ACTIVITY_KEY.test(key) && object(v)) out.miss[key] = { wrong: Number.isInteger(v.wrong) ? Math.max(0, Math.min(999, v.wrong)) : 0, help: Number.isInteger(v.help) ? Math.max(0, Math.min(3, v.help)) : 0, ...(Number.isInteger(v.again) && v.again > 0 ? { again: Math.min(999, v.again) } : {}) };
  if (Array.isArray(raw?.done)) out.done = [...new Set(raw.done.filter(n => completed.includes(n)))];
  const cases = list => Array.isArray(list) ? [...new Set(list.filter(i => Number.isInteger(i) && i >= 0 && i < finalCases.length))] : [];
  const missed = cases(raw?.linkMissed), first = cases(raw?.linkFirst).filter(i => !missed.includes(i)); // 둘 다면 별을 지어내지 않는다
  if (first.length || missed.length) Object.assign(out, { linkFirst: first, linkMissed: missed });
  return out;
}
// 다시 도전 기록(F5, 2026-12-05). 이번 판이 지난 기록보다 나으면(도움 단계가 낮거나, 같으면 덜 틀림) 이번 판으로 바꾼다. again은 다시 도전을 끝낸 횟수.
// 기록이 없는데 이 장을 기록 시작 뒤에 끝냈다면 지난 판은 한 번에 맞힌 것(0·0)이다. 완료·배지·카드는 건드리지 않는다.
export function recordReplay(s, key, run) {
  if (!ACTIVITY_KEY.test(key)) return null;
  s.achievement ??= { miss: {}, done: [] };
  const old = s.achievement.miss[key] ?? (s.achievement.done.includes(+key[0]) ? { wrong: 0, help: 0 } : null);
  const again = Math.min(999, (old?.again ?? 0) + 1);
  const better = !old || run.help < old.help || run.help === old.help && run.wrong < old.wrong;
  const keep = better ? run : old;
  s.achievement.miss[key] = { wrong: keep.wrong, help: keep.help, again };
  return !old ? 'first' : better ? 'better' : run.help === old.help && run.wrong === old.wrong ? 'same' : 'kept';
}
// 마무리 증거 연결 보너스 별(F4, 2026-12-05): 상황마다 처음 낸 연결이 맞으면 별. 틀려도 그대로 다시 골라 진행하고, 별만 없다.
export function noteLinkTry(s, index, correct) {
  if (!Number.isInteger(index) || index < 0 || index >= finalCases.length) return;
  s.achievement ??= { miss: {}, done: [] };
  const a = s.achievement; a.linkFirst ??= []; a.linkMissed ??= [];
  if (a.linkFirst.includes(index) || a.linkMissed.includes(index)) return;
  (correct ? a.linkFirst : a.linkMissed).push(index);
}
export const STANDARD_CHAPTERS = { '4과06-01': [1], '4과06-02': [2, 3], '4과06-03': [4, 5] };
// solo 혼자 해냈어요 · helped 도움받아 해냈어요 · done 끝냈어요(기록 전) · trying 아직 도전 중
export function achievementLevel(s, chaptersOf) {
  if (!chaptersOf.every(n => s.completed.includes(n))) return 'trying';
  if (!chaptersOf.every(n => s.achievement.done.includes(n))) return 'done';
  const helped = Object.entries(s.achievement.miss).some(([key, m]) => chaptersOf.includes(+key[0]) && m.help > 2);
  return helped ? 'helped' : 'solo';
}
