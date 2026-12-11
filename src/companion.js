import { asset, chapters } from './data.js';
import { pageChallenges } from './challenge-data.js';
import { taskIndex } from './challenges.js';
// 화면 글은 src/voice-ids.js의 hint-* 음성 글과 같아야 읽어 준다(1장 관찰은 세 줄을 이어 hint-1a 하나로 읽는다).
const hints=[
 [null,'지도에서 땅이 절반보다 많은 칸을 눌러 칠해 봐. 다 칠하면 칠한 칸과 남은 칸을 세어 견줘 봐.'],
 ['물의 양과 가열 세기를 움직여 봐. 두 그릇의 조건을 같게 맞추면 물의 차이만 비교할 수 있어.','가열을 시작하고 물이 줄어드는 모습을 봐. 가열 전·후를 바꿔서 바닥에 남은 흔적을 비교해.'],
 ['해안 그림을 옆으로 움직여 둘러봐. 카메라 표시를 누르면 사진이 앨범에 담겨.','사진에서 특징이 보이는 곳에 핀을 찍어. 바위의 안쪽 공간과 반대편까지 뚫린 공간을 비교해.'],
 ['시간축을 천천히 움직여 봐. 같은 기둥의 물 닿는 위치가 다른 두 순간을 A와 B에 저장해.','비교선을 좌우로 움직여 같은 기둥과 바위를 봐. A에서 B로 물이 높아졌니, 낮아졌니?'],
 ['돋보기 표시를 눌러 흔적을 가까이 봐. 누구의 흔적일지 예상한 다음, 그림에서 보이는 특징을 골라 기록해.','관찰한 생물의 집을 떠올려 봐. 구멍과 갈대를 지키는 행동이 생물에게 어떤 도움이 될까?'],
];
const useObservationHint = new Set(['earth-words', 'lab-order', 'coast-safety', 'protect-sort']);
export function companion(s,n,step){
 const earth=n===1&&step==='a';
 const task=['c','d'].includes(step)?pageChallenges(n,step)[taskIndex(s,n,step)]:null;
 const clue=task?.clue&&!useObservationHint.has(task.id)?task.clue
   :task?.type==='order'?'앞뒤 카드 사이에 무엇이 바뀌는지 살펴봐요.'
   :task?.type==='sort'||task?.type==='match'?'자료 카드의 특징을 놓을 칸의 이름과 비교해요.'
   :task?'보기마다 관찰 기록에서 확인할 수 있는 부분을 찾아봐요.'
   :hints[n-1][step==='b'?1:0];
 // 핵심 낱말은 장을 마친 뒤(학생이 결론을 낸 뒤)에만 보인다(2026-12-11).
 const terms=chapters[n-1].keyConcepts.map(term=>`<mark>${term}</mark>`).join(' ');
 const help=earth?`<ol class="earth-help-steps">
   <li>지구를 돌려 동그란 표시 세 곳을 눌러요. <mark>육지와 바다</mark>를 모두 찾아요.</li>
   <li><mark>대기</mark> 관찰을 눌러 지구 가장자리의 푸른 띠를 봐요.</li>
   <li>다음 화면에서 육지와 바다의 <mark>넓이</mark>를 견줘 봐요.</li>
 </ol>`:`<p>${clue}</p>`;
 return `<div class="companion-tools"><details class="moa-hint"><summary aria-label="모아의 힌트" title="모아의 힌트"><img src="${asset('moa')}" alt=""></summary><div class="moa-bubble">${help}${s.completed.includes(n)?`<p class="hint-terms">${terms}</p><p>${chapters[n-1].conceptSummary}</p><button data-action="concept" data-value="${n}" class="concept-replay">개념 영상 다시 보기</button>`: ''}</div></details></div>`;
}
