// 나의 성취 기록(학생, 엔딩 화면)과 학생 성취 요약(교사, 설정 · 인쇄 한 장). 2026-12-01.
// 기록은 state.achievement(state.js noteMiss)에서 읽고 단계는 그때그때 계산한다. 이름·개인정보는 없고 기기 밖으로 보내지 않는다.
import { achievementLevel, STANDARD_CHAPTERS } from './state.js';
import { chapters, finalCases } from './data.js';
import { icon } from './icons.js';

const GOALS = {
  '4과06-01': '지구를 둘러싼 공기 · 육지와 바다 견주기',
  '4과06-02': '바닷물과 육지의 물 견주기 · 바닷가 지형 조사',
  '4과06-03': '밀물과 썰물 · 갯벌을 지킬 까닭 알리기',
};
export const LEVELS = {
  solo: ['award', '혼자 해냈어요'],
  helped: ['hand', '도움받아 해냈어요'],
  done: ['check', '끝냈어요'],
  trying: ['compass', '아직 도전 중'],
};
const STEPS = [['a', '관찰'], ['b', '비교'], ['c', '도전'], ['d', '적용']];

export function achievementRows(s) {
  return Object.entries(STANDARD_CHAPTERS).map(([code, list]) => ({ code, goal: GOALS[code], level: achievementLevel(s, list) }));
}
const badge = level => `<span class="achv-level is-${level}">${icon(LEVELS[level][0])}<b>${LEVELS[level][1]}</b></span>`;

export function achievementPanel(s) {
  const stars = linkStars(s);
  const starRow = stars ? `<li class="achv-stars"><span class="achv-goal">마무리 증거 연결 · 처음 고른 답으로 맞힌 상황</span><span class="achv-level is-stars">${icon('star')}<b>${stars.got} / ${stars.total}</b></span></li>` : '';
  return `<section class="achv-panel" aria-label="나의 성취 기록"><h2>나의 성취 기록</h2><ul>${achievementRows(s).map(r => `<li><span class="achv-goal">${r.goal}</span>${badge(r.level)}</li>`).join('')}${starRow}</ul></section>`;
}

// 활동 하나의 기록 한 줄(교사 표·도전 화면의 「내 기록」). again은 다시 도전을 끝낸 횟수(2026-12-05).
export function activityRecord(s, n, step) {
  const m = s.achievement.miss[`${n}${step}`];
  if (!m) return s.achievement.done.includes(n) ? '바로 맞힘' : s.completed.includes(n) ? '기록 전' : '–';
  return (m.wrong || m.help ? `틀림 ${m.wrong} · 도움 ${m.help}단계` : '바로 맞힘') + (m.again ? ` · 다시 도전 ${m.again}번` : '');
}
const cell = activityRecord;
// 마무리 증거 연결에서 처음 고른 답으로 맞힌 상황 수(F4 보너스 별). 기록이 없으면 빈 글.
export function linkStars(s) {
  const a = s.achievement;
  if (!a.linkFirst?.length && !a.linkMissed?.length) return null;
  return { got: a.linkFirst?.length ?? 0, total: finalCases.length };
}
export function teacherSummary(s) {
  const rows = chapters.map(c => `<tr><th scope="row">${c.id}장 ${c.title}<small>[${c.standard}]</small></th>${STEPS.map(([k]) => `<td>${cell(s, c.id, k)}</td>`).join('')}<td>${s.completed.includes(c.id) ? '완료' : '진행 중'}</td></tr>`).join('');
  return `<div class="achv-summary">
    <h3>학생 성취 요약</h3>
    <ul class="achv-standards">${achievementRows(s).map(r => `<li><b>[${r.code}]</b> ${r.goal} — ${LEVELS[r.level][1]}</li>`).join('')}${linkStars(s) ? `<li><b>증거 연결</b> 처음 고른 답으로 맞힌 상황 ${linkStars(s).got} / ${linkStars(s).total}</li>` : ''}</ul>
    <table><thead><tr><th scope="col">장</th>${STEPS.map(([, t]) => `<th scope="col">${t}</th>`).join('')}<th scope="col">상태</th></tr></thead><tbody>${rows}</tbody></table>
    <p class="achv-note">도움 1단계는 다시 볼 곳, 2단계는 단서, 3단계는 틀린 보기에 「다시 보기」 표시를 해 준 도움이에요. 그런 활동이 있으면 「도움받아 해냈어요」로 보여요. 이 기록 기능이 생기기 전에 끝낸 장은 「끝냈어요」로만 보여요. 끝낸 장을 「다시 도전」해 더 나은 기록이 나오면 그 기록으로 바뀌고, 다시 도전한 횟수를 함께 적어요. 이름·개인정보는 없고, 이 기기 브라우저에만 저장돼요.</p>
  </div>`;
}
