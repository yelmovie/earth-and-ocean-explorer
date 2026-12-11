# 2026-12-11 다음 문제는 버튼을 눌러야만 넘어간다 · 지도 공격 버튼은 지도에서 늘 보인다

- 자동 넘김 없앰(사용자 지시, 두 번째): 도전·적용에서 문제를 맞히면 3.2초 뒤 저절로 다음 문제로 넘어가던 타이머(`challenges.js` `scheduleAutoAdvance`)와 「다음 문제 →」 버튼의 차오르는 띠(`flow-polish.css` `auto-advance`)를 지웠다. 갯벌 걷기 결과 카드를 닫은 뒤의 자동 넘김도 같이 없앴다. 이제 「다음 문제 →」·「다음 · 적용하기 →」·「탐사 배지 받기 →」를 눌러야만 넘어간다. **시간이 지나면 저절로 넘어가는 장치는 어디에도 되살리지 말 것**(12-10 기록의 「같은 단계 안 자동 넘김은 그대로」는 이 줄로 대신한다). `tests/challenge-flow.test.js`가 `setTimeout`·`auto-advance`가 다시 들어오면 실패한다.
- 지도 공격 버튼(사용자 지적 세 번째): 악당이 없으면(새 게임·교사 미리보기·모두 물리침) 버튼을 아예 숨겨서 「아이콘이 없다」고 했다. 이제 지도에서는 늘 보이고(`map-encounters.js` `attack.hidden=!syncDock()`), 닿는 악당이 없으면 흐리게 보인다. 누르면 까닭을 말한다: 멀리 있음 「악당 부표에게 가까이 가면 공격할 수 있어요.」 / 아직 없음 「장소 탐사를 마치면 그곳에 악당 부표가 나타나요.」 / 교사 미리보기 「교사 미리보기에서는 악당 부표가 나오지 않아요.」(`hub.js` `idleText`) / 다섯 곳 모두 물리침 「악당을 모두 물리쳤어요!」.
- 검증: `npm test` 169개, 빌드, 헤드리스 Chrome(`.tmp/intuitive-flow-20261211/attack/noauto.mjs`): 1장 도전·적용에서 맞힌 뒤 6초 기다려도 같은 문제·띠 0개·버튼 누르면 다음 문제, 지도 4상태(새 게임·교사 미리보기·2곳 완료·5곳 완료) × 1280·1024·915 폭에서 공격 버튼 보임·누르면 안내. 실제 태블릿은 확인하지 못했다.

# 2026-12-11 태블릿 직관 흐름: 글 줄이기·중복 없애기·결론은 학생이 먼저

운영: 커밋 `c2e7e26`(Version `d64c6981-fb10-4f38-a47f-8054ba67ff21`) → CSS 마감 `e0c081b`(Version `8f9d75d3-8c56-4aec-8fd2-0d8ab58bdd11`, 100%). 운영 index·JS·CSS·새 단서 음성 7개가 배포 빌드와 SHA-256 같음.

- 무엇: 공통 지침 `_shared/INTUITIVE-FLOW-20261211.md`의 10번 줄. 고칠 목록 `docs/INTUITIVE-FLOW-20261211.md`, 스테이지별 전/후 순서 `docs/FLOW-CHANGES-20261211.md`, 성적표 `docs/reviews/SCORE-20261211.md`, 120점 계획 `docs/SCORE-120-20261211.md`.
- 바꾼 것: 조작 화면 글 최대 136→80자, 중복 설명 7쌍→0, 조작 화면마다 다음 행동 테두리. 1장 ③·2장 결론·5장 약속은 조작을 마친 뒤에야 나오고, 핵심 낱말·개념 요약은 장을 끝낸 뒤 말풍선에 나온다. 단서 10개를 「무엇을 떠올려 볼까」 질문으로 바꾸고 그중 음성 7줄을 같은 목소리(`rCm09Tf1yMYbOyCRLDyB`, `eleven_v4`, `[warm]`)로 다시 녹음했다(`docs/VOICE-FILL-20261118.json`). 순서 문제 세 번째 도움은 어긋난 카드에 「다시 보기」만 붙인다. 기록 창의 도전·적용 내 답은 제목을 눌러 펼친다.
- 점수: `총점 85→96/100 · 실기기 제외 88→99/100 · 가산 17→19/20 → 합계 105→118/120`. 남은 것: 실물 대기 3점(B16·D10·G19), Q4(무작위 탭으로 1장 적용이 45번 중 한 번 넘어감, 제한을 넣을지 사용자 결정)와 그에 묶인 F4.
- 검증: `npm test` 168, 빌드, `check:layout` 270개 실패 0, 운영 56화면 스윕 오류 0, 정답 길 149장·세 번 틀리는 길 243장 인증서까지 오류 0, 4해상도 30화면 실패 0. 측정 스크립트·캡처는 `.tmp/intuitive-flow-20261211/`(Git 제외). 재녹음 7줄은 귀로 듣지 않았다.

# 2026-12-11 개념영상 5편을 지금 스테이지 흐름에 맞춤

운영: 커밋 `eea4106`, Version ID `b8f236fa-186c-4be8-bc3c-3775d0c4bb0e`(100%). 운영 주소의 개념영상 mp4·webm·webp 15개·manifest·새 대사 9개 SHA-256이 빌드와 같음(25/25), 영상 10개 Range 206, index.html·`index-MUcE6w1_.js`·`concepts-DSl06pAr.js` MATCH. 좌측 상단 홈·이전·지도 버튼 그대로 보임.

- 판정표: `docs/reviews/CONCEPT-FIT-20261211.md`. 1·2·4·5편은 게임 화면 그대로 다시 만들었다(1 지구·대기 → 같은 넓이 칸 칠하기 → 바다 38칸/육지 12칸, 2 실험대 mL 비커·다이얼 → 돋보기, 4 관측 화면·해 길·A/B 사진·「관측 모형」 표기, 5 흔적 표시 3곳 → 돋보기로 게·짱뚱어·갈대). 3편은 장면 그대로 마지막 자막·대사만 바꿨다.
- 영상 원본: `films/earth-sea-concepts/films.mjs`(새 그림·효과음은 `assets/img`·`assets/sfx`). 다시 만들 때 `node films/earth-sea-concepts/build.mjs N` → `build.mjs --render N`(TMPDIR 외장) → `docs/concept-captions-20261118/burn_cues.py make` → `burn_cues.py chapter-N.json` → 결과 mp4·webm을 `public/assets/concepts/`에 넣고 manifest bytes를 맞춘다. 렌더가 manifest의 `captions` 설명 줄을 지우니 되살릴 것.
- 대사 9줄(1-1~1-4, 2-4, 3-4, 5-2~5-4)을 모아 목소리(`rCm09Tf1yMYbOyCRLDyB`, `eleven_v4`, `[warm]`)로 다시 녹음했다. 받아쓰기 일치, −16.96~−18.38 LUFS, mono 44.1 kHz. 기록은 `docs/VOICE-FILL-20261118.json`(earshot compare 결과 포함). 귀로는 듣지 않았다.
- 검증: hyperframes check 오류 0, 장면 경계 연속 컷, earshot 소리 크기, `npm test` 168개, 빌드, 앱 안 5편 재생(로컬·운영 모두 readyState 4, 15.03 s, 자막·대사 순서 일치, 오류 0). 실제 태블릿 소리·화면은 확인하지 못했다.

# 2026-12-11 지도 공격 버튼은 악당이 남아 있으면 늘 보인다 · 5장 관찰 힌트 재녹음

운영: 커밋 `bface7a`, Version ID `6b39bf94-7c53-475f-b0b8-faa7ebf4e982`, 운영 `index-pv79RLP9.js`·`el-hint-5a.mp3` 로컬 빌드와 일치.

- 공격 버튼(`map-encounters.js` `update`·`hit`): 전에는 악당에게 82 안으로 다가갔을 때만 보여서 사용자가 두 번 "버튼이 없어졌다"고 했다. 이제 안 물리친 악당이 하나라도 있으면 늘 보이고, 닿지 않는 거리에서는 흐리게(`aria-disabled="true"`, 실제 `disabled`는 아님) 보인다. 멀리서 누르면 때리지 않고 「악당 부표에게 가까이 가면 공격할 수 있어요.」만 뜬다. 악당이 없을 때(완료한 단계 없음·교사 미리보기·모두 물리침)는 지금도 안 보인다.
- 5장 관찰 힌트(`hint-5a`): 글을 "누구의 흔적일지 예상한 다음"으로 바꾸고 같은 목소리로 다시 녹음했다(모아 = ElevenLabs `rCm09Tf1yMYbOyCRLDyB` Taek, `eleven_v4`, `[warm]`, request `4CtpKLyclwZgW50do1uq`, 66자). 받아쓰기 일치, -16.91 LUFS, 7.76초. 음높이 중앙값 180Hz(이전 테이크 184Hz, 모아 166~187Hz), 음색 유사도 이전 테이크와 0.998·모아 평균과 0.997(다음으로 가까운 목소리 0.987). 줄 기록은 `docs/VOICE-FILL-20261118.json`.
- 검증: `npm test` 168개, 빌드, `.tmp/map-attack-always.mjs`(1280·1024 폭, 멀리: 보임·흐림·누르면 안내만 / 가까이: 누르면 명중) 로컬·운영 통과. 새 음성은 귀로 듣지 않았다(수치와 받아쓰기만). 실제 태블릿 확인 필요.

# 2026-12-10 증거 연결 화면 다시 만들기(큰 기록 카드·도장·버튼으로 넘기기)

운영: 커밋 `b8896a7`(브랜치 `worktree-agent-ae2fb81e232bb67c9`의 `8a03bd1`을 합침), Version ID `5f1e070b-c720-4afa-9600-52585fceadb7`. 운영 주소에서 `tests/link-upgrade-browser.mjs` PASS.

- 가로 화면 전체를 쓰는 한 장짜리 「상황 파일」: ① 상황 글 → ② 내 조사 기록 고르기(큰 그림 카드 5장 + 장소 이름 + 내가 한 일 한 줄, `screens.js` `linkRecall`) → ③ 이유 고르기. 스타일은 새 파일 `src/link-upgrade.css`(`upgrade-apply.css` 뒤에 import).
- 누른 카드와 이유가 상황 글 옆 빈칸 두 개에 끼워지고, 맞으면 「연결 완성!」 도장과 오른쪽 위 「연결 N / 5」 칸에 도장이 찬다. 틀리면 흔들림 + 기존 단계별 도움 글(정답 공개·건너뛰기 없음).
- 2.6초 뒤 저절로 다음 상황으로 넘어가던 것(`linkTimer`)을 없앴다. 「다음 상황 →」 버튼을 눌러야 넘어간다. 되살리지 말 것.
- 예전 link 화면 CSS(`final-journey.css`·`responsive-stages.css`의 `.link-layout`·`.case-card`·`.evidence-options`·`.link-choice-group`)는 안 쓰이는 채로 남아 있다. `link-shake`/`link-pop`/`link-look` 키프레임, `.link-actions` 숨김, `responsive-stages.css:504~508`은 지금도 쓴다.
- 1장 비교가 정답을 대신 채우지 않게 된 것(`ac752d1`)에 맞춰 `tests/release-browser.mjs`·`tests/final-review-browser.mjs`의 1장 구간을 고쳤다(직접 고친 뒤 `#s1c`).
- 검증: `npm test` 168개, 빌드, `link-upgrade-browser.mjs`(1024×768·1280×800·1366×1024·1900×860·768×1024에서 스크롤·넘침 없음, 틀린 짝·맞는 짝·다섯 상황 완성→엔딩→수료증·키보드·연습 모드) 로컬·운영 통과, `release-browser.mjs`(1~5장 완주)와 `final-review-browser.mjs` 로컬 통과. 실제 태블릿 손가락 조작은 확인하지 못했다.

# 2026-12-10 5장 선잇기 두 문제 새로 내기 · 전체 문장 다듬기

운영: 커밋 `24cf918`, Version ID `b5531701-1e19-4bf2-b74b-1782a93b617c`. 운영 주소에서 새 그림 4장 200·바이트 일치, 1280×800으로 두 문제 화면과 정답대로 이은 모습 확인.

- 5장 도전 「생김새가 하는 일」(id는 `life-match` 그대로): 생물 이름–설명 짝짓기 대신 "이 생김새가 갯벌에서 무슨 일을 돕나"를 묻는다. 오른쪽 그림은 게의 집게발·짱뚱어의 솟은 눈·갈대의 뿌리(`illustrations/part-*.webp`, `challenges.js`의 `partArt`).
- 5장 적용 「보호 안내판 만들기」(`poster-build`): 문장을 주장·증거·행동 자리에 잇는다. 옆 그림이 나무 안내판(`.poster-board`, `upgrade-challenge.css` 맨 끝)이 되어 이은 문장이 세 칸에 바로 적힌다. 폰 가로(높이 520 이하)는 그림을 접고 글만 남긴다.
- 두 문제의 힌트(clue) 문장은 녹음된 목소리가 있어 그대로 두었다. id·정답 구조도 그대로라 저장된 진행과 호환된다.
- 전체 문장 점검에서 어색한 문장 약 30곳을 고쳤다(존댓말·반말 섞임, 주어 빠짐, 「1. 관찰」 표기 등). 일부러 안 고친 것: 녹음된 5a 힌트("누구일지 예상한 다음", 재녹음 필요), 탐사 도장/배지·탐사원/조사원·조사수첩 재료 이름 통일, 국립해양조사원 안전 안내 문구(테스트가 문구를 확인함). 사용자 결정 대기.
- "누구일까"는 사용자 지정대로 "누구의 흔적일까"로 통일했다("무엇" 아님).
- 검증: `npm test` 167개(안내판 칸 채움 테스트 1개 추가), 빌드, `npm run check:layout` 270개 통과, 헤드리스 크롬으로 1280×800·1024×768·1366×1024·1900×860·768×1024·820×1180·1024×600·915×412에서 넘침 0. 실제 태블릿 손가락 조작은 확인하지 못했다.
- 그림 프롬프트(GPT 이미지, 참고 그림 `crab`·`skipper`·`reed`·`mudflat`): 공통 "soft painterly naturalist illustration matching the style, colours and brushwork of the reference image, no text, no letters, no labels, no border" + ① "A close-up of one front claw (pincer) of the same reddish-brown mudflat crab …, the open pincer pinching a tiny ball of wet grey mud, … transparent background" ② "A close-up of the head of the same olive-brown spotted mudskipper …, its two round bulging eyes raised high on top of its head like periscopes, … transparent background" ③ "A close-up of the bottom of the same reed plant …: the lower green stems and a thick tangle of pale roots gripping a clump of dark wet mud, … transparent background" ④ "Wide landscape image, 3:2. A Korean tidal mudflat at low tide in the same bright painterly anime style …: wet mud dotted with many small round burrow holes, three small reddish crabs, … a wooden boardwalk path with rope railings …, no people, no signs, no text". 가공: 투명 가장자리의 빨강·노랑 찌꺼기 제거(안쪽 6px 보존), 여백 자르기, 긴 변 640, webp 86.

# 2026-12-10 1장 비교는 스스로 고쳐야 넘어간다 · 지도 공격 버튼 깜빡임 · 갯벌 걷기 질문 주어

운영: 커밋 `ac752d1`, Version ID `01285378-ee8d-47fc-9620-cf405977b31a`, 운영 `index-Dh0PUJOM.js` MATCH.

- 1장 비교: 세 번째 오답에 정답을 대신 채우고 도전으로 넘기던 분기를 없앴다(`main.js` `complete`). 틀린 칸 테두리와 단계별 힌트만 주고, 학생이 직접 고쳐야 `#s1c`로 간다. `state.js`의 `revealArea`와 `screens.js`의 `areaReveal` 그리기는 안 쓰는 채로 남아 있다(지워도 됨).
- 교사 미리보기(`settings.unlockAll`)를 빼면 정답 없이 넘어가는 길은 이것 하나뿐이었다. 예상 고르기(2a·5a)는 원래 어떤 답이든 받는다.
- 지도 공격 버튼: 악당 근처(1024 폭)에서 악당이 순찰하며 닿는 거리를 드나들어 버튼이 2초마다 깜빡였다. 주인공이 닿는 거리 안에 있으면 순찰 폭을 줄인다(`map-encounters.js` `span`). 버튼은 원래 완료한 단계의 안 쓰러진 악당이 가까이 있을 때만 보이고, 교사 미리보기·손 모드·전체 보기·자동 이동 중에는 안 보인다.
- 4장 적용 갯벌 걷기 질문: "우리는 언제쯤 데크로 돌아와야 할까요?"로 주어를 넣었다.
- 검증: `.tmp/s1b-gate-check.mjs`(5번 틀리고 5초 기다려도 `#s1b`, 직접 맞히면 `#s1c`)와 `.tmp/map-attack-check.mjs`(1280·1024 폭에서 버튼이 계속 보임)를 로컬·운영 모두 통과.

# 2026-12-10 도전 → 적용하기는 버튼을 눌러야만 넘어간다

운영: 커밋 `49a92fa`, Version ID `dacb3cb0-cdf3-420d-bec7-4f3554b0bc01`, 운영 index·`index-3-lZCvMi.js`·`index-Br26ReNN.css`·sw.js MATCH.

- 도전(c) 마지막 문제를 맞히면 3.2초 뒤 저절로 적용하기(d)로 넘어가던 것을 없앴다. 「다음 · 적용하기 →」 버튼의 카운트다운 막대(`auto-advance`)도 뺐다(`challenges.js` `challengeAdvance`·`scheduleAutoAdvance`).
- 같은 단계 안에서 「다음 문제 →」가 저절로 넘어가는 것은 그대로다(사용자 요청은 적용하기 넘김만).
- 검증: `npm test` 166개, 빌드, 헤드리스 크롬 1280×800으로 2장 도전 마지막 문제를 실제로 맞힌 뒤 5.5초 기다려 `#s2c` 유지·막대 0개·버튼 누르면 `#s2d`, 적용 1번 → 2번 자동 넘김 유지. 로컬 빌드와 운영 주소 둘 다 통과, 배포 전 운영에서는 같은 검사로 저절로 `#s2d`가 되는 것을 확인했다. 실제 태블릿 손가락 조작은 확인하지 않았다.

# 2026-12-09 4장 도전 「같은 바위의 모습」 분류판 그림·카드 배치

운영: 커밋 `a210fe3`(배치)·`480dce0`(출처 고지 사본 맞춤), Version ID `aba038c8-6aee-4b35-a1c9-9da13c0fff81`, 운영 index·`index-BWIt19Q4.js`·`index-Br26ReNN.css` MATCH.

- 가로 화면(`upgrade-challenge.css` 맨 끝 landscape 블록, `.art-in-targets .play-sort`): 바구니 왼쪽에 그림(46%, 1280×800에서 268×218. 전에는 588×110 띠라 물 높이가 안 보였다), 오른쪽에 담는 자리. 그림 높이는 `--bin-h`로 고정해 바구니가 길어져도 길쭉해지지 않는다.
- 아직 안 담은 카드는 두 바구니 사이 아래에 2×2로 모인다. 카드가 남아 있는 동안 더미 두 줄 자리를 지켜 바구니가 움직이지 않는다(마지막 카드를 담으면 한 번 줄어든다).
- `challenge-data.js` water-scenes 카드 순서를 rock·wide·path·pole로 바꿨다. 전 순서는 모든 카드가 자기 정답 바구니 바로 아래에 놓였다.
- 세로 화면은 바구니가 좁아(그림 150×262로 잘림) 예전 위쪽 그림 배치 그대로다. 그림 없는 좁은·낮은 화면도 그대로다.
- 검증: `npm test` 166개, `check:layout` 270항목, 빌드, 1280×800·1024×768·1180×820·1900×858 캡처, 끌어 담기 → 정답 확인, 운영 주소에서 같은 화면 확인(헤드리스 크롬). 실제 태블릿 손가락 조작은 확인하지 않았다.
- `3d28548` 때 `public/assets/CREDITS.md`에 evidence 그림 줄이 빠져 단위 테스트 2개가 실패하고 있었다. 사본을 맞췄다.

# 2026-12-09 사용자 화면 피드백 반영(실험실·걸어서 탐사)

사용자가 화면을 보며 준 지적을 차례로 고쳤다. 운영: 커밋 `c818b01`(실험실)·`6af4076`(걸어서 탐사 1단계)·`b87a8b1`(2단계 게임화), Version ID `c5a6b5d4-f137-419f-8277-9e91eb8e3f7b`, 배포 스크립트는 `_scratch/deploy-20261118/deploy.sh 10 "10 earthsea" worker-cfg earth-and-ocean-explorer`, index·주 번들·CSS·tide-walk 청크 MATCH.

- 2장 비교(`upgrade-lab`): 가열 후 육지의 물 비커 바닥과 돋보기의 흰 점 3개를 없앴다(소금과 헷갈림). 돋보기는 빈 바닥을 보여 준다.
- 2장 적용 `unknown-water`: 그림이 염전이라 문제를 「염전에 쌓인 소금」으로 바꿨다(보기·오답 도움말·해설 포함). 단서 글은 녹음된 `clue-unknown-water`와 같아야 해서 그대로다. 염전에 맞게 바꾸려면 같은 목소리로 재녹음한다.
- 2장 도전·적용의 비커 그림(`challenges.js` lab, `flow-polish.css`): 가열판이 비커보다 넓다. `.lab-model-glass`가 비커+가열판 한 틀(비율 100:138)이고 비커는 그 안 `.lab-model-beaker`(폭 76%)다. 가열판은 `upgrade-lab.css`의 `.lab-hot`·`.lab-body`·`.lab-knob`을 그대로 쓰고 `--s: 125cqw`로 크기만 맞춘다. 다이얼 각도와 달궈진 정도가 약하게·세게를 보여 준다. `lab-hotplate` 그림은 이제 쓰지 않는다(파일은 남김).
- 4장 걸어서 탐사 1단계(`tide-walk`): 「살펴보기」는 노란 원 앞에서 부리 머리 위 말풍선으로 뜬다. 위에 「① 노란 원으로 › ② 살펴보기 › ③ 데크로 돌아오기」 단계 띠(③은 켜지지 않는다). '한 칸' 문구는 화면에 보이는 시계·물 높이로 바꿨다. 성공 카드에 문제 화면과 같은 다음 버튼(「탐사 배지 받기 →」)이 나온다.
- 4장 걸어서 탐사 2단계(게임화, 계획 `docs/TIDE-WALK-GAME-PLAN-20261209.md`): 임무 「밀물이 탐사길에 닿기 전에 조사수첩 재료 6가지를 모아 데크로 돌아와요.」가 늘 보인다. 살펴볼 것은 갈대·칠면초·게·짱뚱어·따개비·갈매기 6가지(`tide-walk-rules.js`의 `WALK_FINDS`·`course.spots`, 그림은 모두 기존 것 재사용)이고 오른쪽 위 6칸 수첩에 담긴다. 갈매기는 07:00에 데크 가까운 말뚝에 내려앉아 돌아오는 길에 만난다. 물이 다가오면 게·짱뚱어가 숨는다. 판정은 그대로다(수첩 칸 수는 판정에 넣지 않는다. 덜 채워도 안전하게 돌아오면 맞다). 느린 아이를 위해 짱뚱어 자리를 26 → 19.5로 당겼다.
- 검증: `npm test` 166개, 빌드, `activity_viewport`(8개 크기 270항목), `tide-walk-browser`(17개), 운영 주소에서 2장 세 화면과 걸어서 탐사(임무·수첩 0/6 → 갈대 살펴보기 1/6) 확인. 배포 직후 1~2분은 새 청크가 404·불일치로 보일 수 있다(전파 뒤 세 번 연속 MATCH). 화면 확인은 에고 라이트로 했다(어사이드는 프로필 미연결).
- 남은 것: 실제 iPad 손가락 조작과 소리는 확인하지 않았다. 수첩을 덜 채우고 성공한 아이에게 「한 번 더 걷기」를 줄지는 정하지 않았다(다시 걸어 틀리면 푼 기록이 지워지는 기존 판정과 맞물린다). `docs/RUN-STAGE-3D-PLAN-20261117.md`의 옛 '한 칸' 문구는 그대로다.

# 2026-12-07 밤 학생 플레이 다듬기(태블릿 터치)

사용자 지시: 3학년 학생이 되어 태블릿으로 전 스테이지를 끝까지 풀어 보고, 정답은 바로 보여 주지 않되 더 직관적으로 다듬기. 새 기능은 넣지 않는다. 8개 덩어리를 따로 플레이·수정한 뒤 `play-20261207-integ`에서 합쳤다(지침: `_claude_tmp/play-polish-20261207/BRIEF.md`).

- 공통: 고른 보기와 물음 제목의 ✓를 점으로 바꿨다. 틀린 답에도 ✓가 붙어 맞힌 것처럼 보였다(✓는 맞힌 뒤에만). 비교 단계의 도움말 단계는 물음마다 따로 센다. 전에는 앞 물음에서 틀린 횟수가 다음 물음 도움말을 바로 3단계로 올렸다.
- 1장: 대기 깜빡임은 자기 차례에만 나온다. 넓이 칸을 키웠고, 틀리면 틀린 부분만 흔든다.
- 2장: 두 비커 값이 같아지면 초록이 된다. 가열 전에는 결과를 흐리게 둔다. 틀리면 고른 카드가 흔들리고 다시 볼 곳이 빛난다.
- 3장: 틀린 특징에는 ✓ 대신 「다시 확인」 쪽지가 붙고, 세 번 틀리면 「다시 보기」가 나온다. 핀이 떨어지는 움직임을 넣었다.
- 4장: 그림을 넓히고 비교 손잡이를 아래로 옮겼다. 틀리면 볼 곳을 빛내고, 찍을 수 없는 시각에는 이유를 한 줄로 보여 준다.
- 5장: 기록한 특징에만 ✓가 붙는다. 틀리면 도감 카드가 빛나고, 수첩을 키웠다.
- 도전: 선 잇기는 낱말 하나에 선 하나다. 여러 개 고르기는 다 고른 뒤 새 보기를 누르면 새로 시작한다. 틀리면 놓인 카드가 같이 흔들린다.
- 적용: 탐사길은 톡 누른 곳까지 걸어간다. 결과 카드는 뜬 뒤 0.6초 동안 누름을 받지 않는다(걷던 손가락 연타 방지).
- 마무리: DATA LINK 증거 카드를 사건마다 섞고, 같은 틀린 짝은 다시 판정하지 않는다. 장 보상 카드는 불투명하게 바꿨다.
- 검증: `npm test` 161개, 빌드, `release-browser`, `final-review-browser`, `tide-walk-browser`(17개), `hub-overlay-browser`, `activity_viewport`(1180·1024·1920, 90개) 모두 통과.
- 남은 것: 실제 iPad 손가락 조작과 소리는 확인하지 않았다.

# 2026-12-07 스테이지 전체 조작·디자인 고도화

사용자 지시: 정답은 알려 주지 않으면서 무엇을 어떻게 누를지 바로 알 수 있게, 직접 조작하며 개념을 배우게. 화면별 새 코드는 `src/upgrade-*.js`·`src/upgrade-*.css`에 있다. 저장 형식과 정답·개념 문구는 그대로다.

- 자동재생 버튼: 기본은 숨김. 설정 → 교사용 도구의 「활동 화면에 자동재생 버튼 보이기」(`settings.showAutoplay`)로 켠다.
- 1장 관찰·비교(`upgrade-earth`): 대기 관찰 단추를 지구 가장자리로 옮기고 「끌어서 돌려요」 안내 추가. 넓이 칸은 문질러 칠한다. 375 세로는 지도를 반쪽씩(왼쪽/오른쪽 지도) 보여 칸 53px 이상.
- 2장 관찰·비교(`upgrade-lab`): 가운데 실험대. 물 높이는 비커를 끌고 가열 세기·가열 시작은 다이얼을 돌린다. 끓음·김·소금 흔적 표현. 가열 중 화면을 눌러도 멈추지 않는다.
- 3장 관찰(`upgrade-coast`): 앨범 사진을 키우고 이동 막대를 없앴다. 촬영 애니메이션 강화.
- 4장 관찰·비교(`upgrade-tide`): 카메라 장면으로 바꾸고 찍을 시각을 정확히 알려 준다. A·B 비교 손잡이는 그림 위에서 좌우로 끈다.
- 5장 관찰·비교(`upgrade-flat`): 돋보기를 흔적에 끌어다 놓아 확대, 예상은 생물 그림 카드. 예상 전에는 생물 그림이 안 나온다.
- 도전 카드(`upgrade-challenge`): 선 잇기, 번호 칸 순서, 바구니 분류, 사진 카드 시간순을 눌러서 바로 놓는 방식으로 다시 만들었다.
- 적용(`upgrade-apply`): 답 카드는 고른 칸을 점으로만 채우고 ✓는 맞힌 뒤에만 나온다. 틀리면 고른 카드가 모두 같이 흔들린다. 4장 탐사길은 물 높이 사진 카드로 예상하고 화면을 꾹 눌러 걷는다. 「기존 방식으로 하기」는 「걷지 않고 풀기」로 바꿨다.

남은 것:
- 실제 iPad 손가락 조작과 소리는 확인하지 않았다(헤드리스 크롬으로만 확인).
- (12-07 밤 정리함) 고도화로 안 쓰게 된 CSS 규칙(옛 비커·가열판, 옛 도전 카드·분류 상자, 비교 슬라이더, 해안 이동 막대 등 30개 클래스)과 `interactions.js`의 옛 도전 카드 끌기·표본 카드 코드를 지웠다. 해안 사진 밀기와 5장 돋보기 끌기는 그대로다. `:not(.three-records)`, `:not(.assigned)`, `:not(:has(.experiment-fields))` 세 곳은 선택자 우선순위를 지키려고 남겼다. 그 전부터 안 쓰이던 클래스 120여 개는 조합형 이름이 섞여 있어 건드리지 않았다.
- 옛 파이썬 테스트(`browser_smoke.py`, `experience_check.py`, `flow_polish.py`, `responsive_browser.py`)와 `release-safety.mjs`는 없어진 `.challenge-item`·`[data-sample]`·`.drag-ghost`를 쓴다.
- 375 세로 1장 비교에서 틀린 뒤 안내가 길면 칸이 약 38px이 된다. 높이 700px 미만 폰 세로는 2장 적용 비커 그림이 위쪽만 보인다.
- 4장 관찰은 4:3 화면에서 위아래에 남색 띠가 생긴다.

# 2026-12-06 소리 남은 것 마무리

- 배경음·효과음·발소리·개념 영상 크기를 `src/media-gain.js`(공용 AudioContext GainNode, 안 되면 el.volume)로 바꿨다. iPad 사파리가 volume을 무시하는 문제에 대응한다.
- 오답음 `retry`는 정답음처럼 들리지 않아(earshot 오답 z 3.3 / 정답 z 2.41) 그대로 뒀다.
  - 답이 완성될 때 조작음이 오답음을 끊던 문제를 고쳤다.
  - 크기를 0.32로 올려 정답음과 1.6 LU 차이로 맞췄다.
- 옛 기본값 0.35로 저장된 배경음은 한 번만 0.6으로 옮긴다(`volumeMigrated`).
- 커밋 `fa44aac`, Worker `29562325`, 해시 20개 일치. 기록: `docs/reviews/AUDIO-FIX-20261206.md`.
- 실제 iPad와 사람 귀 확인은 아직 안 했다.

# 2026-12-05 남은 약점 해결

사용자 지시로 인증서 「완료일·발급자」 글자 키움(C20), 4장 물 높이 두 장 비교 그림을 화면 1/3 넘게(I3), 마무리 증거 연결에 처음 고른 답으로 맞히면 받는 보너스 별(F4), 끝낸 장 도전·적용의 「다시 도전하기」(새 판, 더 나은 기록만 남김, 보상 다시 안 줌)(F5). 실패·벌점·제한은 넣지 않았다. 저장에 새 값: `achievement.miss[*].again`, `achievement.linkFirst`·`linkMissed`(없으면 빈 기록으로 열림). 재채점 117/120(실기기 제외 120), `docs/SCORE-120-20261201.md` 4절·`docs/reviews/SCORE-20261201.md` 7절. 남은 것: 실기기(40분 수업·저사양 태블릿·iPad 인쇄).

소리 검사(earshot, 같은 날): 게임이 부르는 162개 전부 측정. 효과음 음량표(`audio.js` `uiVolumes`·`mapVolumes`), 지도 안내·주민 대사 11줄 +3 LU와 개념 대사 1줄 피크(원본 `assets/audio-originals-20261205/`), 개념 영상 소리 ×0.4, 장 보상 대사 0.65초 지연, 쓰지 않는 옛 대사 39개를 `assets/voices-retired-20261205/`로. 운영 `ed00a5c`(Worker `cfd986ed`), 겹침 0. 재채점 117/120(실기기 제외 120): `docs/reviews/SCORE-20261205.md`. 이어서 사용자 지시로 배경음 기본값 0.35 → 0.6, 대사 중 덕킹 ×0.25 → ×0.75, 효과음 ×1.71(`MIX`), 개념 영상 ×0.7: 대사가 배경음보다 약 10 LU 위. 그다음 9~16번 통일 기준(`_shared/AUDIO-MIX-STANDARD-20261205.md`)으로 `40957dc`: 대사 중 ×0.85, 파이널 곡 ×1.1, 이야기·개념 영상 중 배경음 멈춤, 크기 변화 0.25초 → 배경음이 대사보다 평소 7.6 LU, 대사 중 9.0 LU 작음. iPad 사파리는 audio.volume을 무시해 덕킹이 안 먹을 수 있음(보고만).

# 2026-12-02 세부 활동 마무리

12-01 고도화와 120점 채점의 남은 것 가운데 고칠 수 있는 것을 고쳤다(`docs/ACTIVITY-POLISH-20261201.md` 10절). 오답 보기별 첫 도움(`challenge-data.js` `wrongWhy`), 1장 칸 48px(915×412·830×515·세로 태블릿), 1024×768 5장 공책 폭, 2장 도전 비커 비율(폭으로 크기 지정), 섬 단서 재녹음(같은 모아 목소리). 브라우저 테스트는 예상 카드를 고르고 지나간다. 운영: 커밋 `80e0445`, Version ID `83f3ae20-e9d4-4ed1-a6ce-4570cf213046`, 해시 일치. 남은 것: 폰 세로 1장 칸 34px, 인증서 작은 글자·I3·F4·F5(사용자 결정), 실기기·귀로 듣기·교사 검수.

---

# 2026-12-01 세부 활동 고도화(예상 → 가까이 보기 → 단계별 도움)

지침 `_shared/ACTIVITY-POLISH-2NDSEM-20261201.md` 10번 줄. 지도 화면·저장 형식·스테이지 순서·영상은 그대로다. 점검표와 결과는 `docs/ACTIVITY-POLISH-20261201.md`.

- 틀렸을 때 도움이 틀린 횟수에 따라 달라진다: 다시 볼 곳 → 단서 → 틀린 보기·카드에 「다시 보기」 표시. 도전·적용은 `challenge-data.js` `mistakeHint(task, 답, 횟수)`, 비교 단계·특징 고르기·증거 연결은 `activity-flow.js` `stageMistake`·`featureMistake`·`linkMistake`. 횟수는 이번 방문 동안만 세고 저장하지 않는다. 정답 글은 말하지 않는다(테스트로 고정).
- 5장 관찰: 흔적 확대 그림(`illustrations/trace-*.webp`) → 누구일지 예상(`trace-guess`, `local.traceGuess`, 저장 안 함) → 생물 큰 그림 → 특징. 예상 뒤 0.45초 동안 특징 탭을 받지 않는다(연타 방지). 브라우저 테스트는 예상 뒤 0.5초 기다린다.
- 4장 도전 1: 관찰 그림이 학생이 놓은 순서를 따라간다(`challenges.js` `visual(task,n,response)`). 넓은 화면에서는 사진이 위, 카드가 아래(`activity-polish.css`).
- 1장: 비교 힌트·기록 창·적용 2(친구가 고른 세 곳 지도)를 칸 칠하기에 맞췄다. 비교에서 틀리면 1번째 다시 볼 곳 → 2번째 다시 볼 칸에 점선 테두리 → 3번째에 정답을 보여 주고 넘어간다(같은 날 저녁 사용자 결정, `local.areaFails`·`areaCheck`).
- 모아 음성을 다시 만들 때는 `docs/VOICE-FILL-20261118.json`의 줄별 `voiceId`·`model`·`prompt` 태그(`rCm09Tf1yMYbOyCRLDyB`, `eleven_v4`, `[warm]`)를 그대로 쓰고, 기존 모아 음성과 음높이(163~185Hz)·음색 수치를 견준다. 12-01에 13줄을 이렇게 다시 녹음했다.
- 새 스타일은 `src/activity-polish.css` 한 파일(마지막에 불러옴). 효과음 7개(`paint`·`pickup`·`boil`·`reveal`·`water`·`page`·`ding`, 공통 CC0 라이브러리), 모아 음성 5줄 다시 녹음(화면 글과 `voice-ids.js` 글이 같아야 읽어 준다).
- 검증: `npm test` 127, 빌드, 맞는 길·틀린 길 한 바퀴, 기존 저장 2종, 재진입·연타·모션 감소, 42화면 × 3크기 겹침 검사, `release-browser`·`final-review-browser` 통과. 검사 스크립트는 `.tmp/activity-polish-20261201/`(`walk.mjs`, `layout.mjs`, `saves.mjs`, Git 제외).
- 운영: 앱 코드 커밋 `eac5e69`, 마지막 배포 커밋 `9f40df5`(출처 문구만 추가), Version ID `4fbb3862-a822-4fab-9e3c-db3675bffca9`, index·번들 `index-DvkZrtuS.js`·CSS·sw·새 에셋·CREDITS MATCH. 운영에서 세 번 틀리는 길 한 바퀴 236장 오류 0.

---

# 2026-11-30 지도 고도화(조사선·물때·표본 앨범)

지침 `_shared/MAP-UPGRADE-2NDSEM-20261130.md` 10번 줄, 조합 8+9+7. 부두 장소 문 앞에서 다른 부두 장소를 탭하면 부리·모아가 조사선을 타고 항로로 이동한 뒤 기존 `enter()`로 입장(`src/map-voyage.js`, `src/hub.js`). 화면 방향패드는 치움(키보드 유지), 지도 도구에 조사선 켜기/끄기. 위 가운데 물때 다이얼(`tideHeight` 모형, 연출만)과 갯벌 밀물·썰물 덮개. 카드 칸 → 표본 앨범 책, 다 모으면 완성 띠·조사선 금빛 깃발·잔교 축하 깃발. 저장 형식 변화 없음, 효과음 1개(`boat-splash.mp3`, CC0). 같은 날 2차 보강(지침 12절)으로 눈에 보이는 요소를 전부 GPT 그림(`public/assets/map-ui/` 30개, 가공 `scripts/prepare-map-ui.mjs`)으로 바꾸고, 도구를 왼쪽 아래 메달 줄로 모으고, 겹치면 약한 쪽이 비키게 했다(`hub.js` `yieldOverlays`). 물때에 따라 갯벌 부두의 배 자리와 걷는 길이 달라진다(썰물엔 돌길을 걸어 바다 끝 배까지, 서쪽 수로는 걸어서). 상세·검증: `docs/MAP-UPGRADE-20261130.md`.

---

# 2026-11-22 첫 화면을 1번 우당탕 양식으로

지침 `_shared/START-SCREEN-UDANGTANG-20261122.md` 10번 줄. 첫 화면(`src/screens.js` `home()`)은 배경·부리·짱이, 가운데 위 로고(원본 960px 이하), 아래 가운데 「시작하기/새로 시작」(`.title-start`)과 「이어 하기」(`.title-continue`, 기록 없으면 비활성, `resume`으로 감), 소리·설정 아이콘, 제작 표기만 남았다. 기록이 있을 때 「새로 시작」은 확인창(「취소 / 기록 지우고 시작」) 뒤 초기화하고 인트로 → 지도로 간다. 부제·설명·말풍선·0/5·「이 기기에 자동 저장」·부리 목소리 버튼·「탐사 지도 보기」는 첫 화면에서 빠졌다. 설정에는 「안내 목소리 듣기」(같은 부리 대화창·음성, AI 생성 음성 표시), 저장된 곳이 지도가 아닐 때 「탐사 지도 보기」, 초기화 옆 「복구한 기록 N / 5」가 들어갔다. `npc-guide.js`는 지웠고 `npc-button.css`는 `main.js`에서 바로 불러온다. 커밋 `afcddbc`, Version ID `c3dc7170-1039-42f3-9eb4-670cde3bab60`, 주 번들·CSS·index MATCH. 검증: `npm test` 104, 빌드, 헤드리스 `.tmp/start-screen-20261122/check.mjs` 로컬 56/56(1280×720·1024×768·844×390), 운영 10/10, 콘솔 오류 0.

---

# 2026-11-22 파이널 영상은 스테이지 완료 때 한 번만

지침 `_shared/FINALE-ONCE-20261122.md` 덩어리 E. 마지막 악당 3타 뒤 지도 피날레(`map-finale.mp4`)를 띄우던 `src/map-encounters.js`의 `finaleAt` 한 줄만 막았다(`requiredFoes`는 `victory` 신호 판단에도 쓰여 그대로). 이제 악당 격퇴는 성취 카드만, 파이널(`story/finale.mp4`)은 다섯 기록을 모두 연결하고 「복구된 이야기 보기」를 누를 때 한 번(`storyVideos.finale`). 설정의 다시 보기는 `allLinked` 그대로. 커밋 `c5b0e91`, Version ID `00f40b35-194a-46e9-ae92-9c839afa51a4`, 주 번들·index MATCH. 검증: `npm test` 104, 빌드, 헤드리스 `.tmp/finale-once-20261122/verify.mjs` 로컬 34/34(시나리오 1 영상 0·2 영상 1·3 합계 1), 운영 시나리오 1·2 통과.

---

# 2026-11-21 갯벌 탐사길 3D 말뚝(Meshy)

지침 `_shared/MESHY-3D-UPGRADE-20261121.md` 10번 줄. `src/tide-walk.js`의 나무 말뚝(탐사길·끝 전망대 InstancedMesh 상자 27개 + 데크 기둥 상자 5개)을 Meshy 말뚝 모형 `public/assets/models/tide-post.glb`(30.5KB, 501삼각형, 512px 텍스처, meshopt) 하나로 바꿔 InstancedMesh 32개로 그린다(약 1.6만 삼각형, 그리기 1번). GLB 노드 변환은 덮어쓰지 않고 자리 행렬에 곱하고, 바운딩 박스로 예전 상자와 같은 폭(0.22·0.2)·높이(진흙 아래 0.5 ~ 0.97)에 맞춘다. 불러오는 동안·실패하면 예전 상자 말뚝이 그대로 보인다. 물 높이 눈금·안내판 글자·판정·충돌은 그대로. 원본과 만든 순서는 `assets/meshy-20261121/README.md`(원본 GLB는 Git 제외). 갯벌 장식은 더하지 않았다(소품 그림이 이미 많음).

검증: `npm test` 104개, 빌드 통과. 헤드리스 `.tmp/meshy-20261121/check.mjs`(소리 끔): 말뚝 GLB 200, 데크·탐사길에서 말뚝이 보이고 콘솔 오류 0, GLB를 막으면 상자 말뚝으로 그려짐. `tests/tide-walk-browser.mjs`는 걷기·판정 단계를 모두 지난 뒤 143행 저장 필드 검사(`firstTry`·`missed`가 `f4f32dc`부터 생김)에서 멈춘다 — 이번 변경과 무관한 예전 검사.

---

# 2026-11-20 제작·저작권 표기(시작 화면 우측 하단)

지침 `_shared/CREDIT-LINE-20261120.md` 10번 줄. 타이틀 화면(`src/screens.js` `home()`의 `.title-screen` 끝)에 「기획·제작: 옐샘 & ⓒ 아이스크림미디어」 한 줄(`.title-credit`). 스타일은 `src/experience.css` `#app .title-credit`: 오른쪽 `clamp(16px,2.4vw,32px)`(홈 상단 바 여백과 같음)·아래 `clamp(8px,1.5vh,14px)`, `clamp(10px,.9vw,13px)`·700, 반투명 바탕 `#062b3cb3`, `pointer-events:none`. 타이틀에서만 그려진다. 설정 창의 서명 줄·저작권 줄은 `8ad69f6`에서 같은 문구로 바뀌어 있다.

검증: `npm test` 102개, 빌드 통과. 헤드리스 `.tmp/credit-line-20261120/check.mjs` 로컬 39/39·운영 39/39(1280×800 11.52px, 1024×768·844×390 10px, 1920×1080 13px, 뷰포트 안·조작 요소 겹침 0, 글자 자리 대비 최소 6.9, 「이어서 탐사하기」 상태 같은 자리, 지도에서는 없음, 콘솔 오류 0). 844×390에서는 표기가 짱이 그림 아래 끝과 조금 겹친다(조작 요소 아님).

운영 반영: 커밋 `b42c3a3`, `deploy.sh 10 "10 earthsea" worker-cfg earth-and-ocean-explorer`(영상 Range 워커 포함 `cfg/10.json`), Version ID `374a0c51-4504-44b7-a560-892d260e5a48`, `index.html`·주 번들·CSS·sw.js MATCH, 개념 영상 Range 206. 같은 배포에 `3241273`(성취 카드 잠긴 문구)도 함께 올라갔다.

---

# 2026-11-20 소리 3차(효과음 크기·목소리 스위치·개념 영상 줄임)

지침 `_shared/AUDIO-FIX3-BRIEF-20261120.md` 10번 줄. 설정 소리 항목: 배경 음악·배경 음악 크기·효과음·효과음 크기·목소리. 저장 키 `blue-planet-hq:v2`의 `settings.sfxVolume`(0~1, 기본 1 = 지금까지의 고정값 그대로, `src/audio.js`의 UI·전투·보상·발자국 크기에 곱함, 개념 영상 소리에도 곱함)과 `settings.voiceEnabled`(기본 켜짐, 값이 없는 예전 저장은 그때의 `sfxEnabled`를 이어받음). 목소리 스위치는 대사·악당 말풍선 음성·부리/모아 대화창·개념 자막 음성만 끄고, 효과음 스위치는 목소리를 끄지 않는다. 헤더 소리 버튼은 세 갈래 전체. 개념 영상(효과음 트랙 있음)은 모아가 자막을 읽는 동안 ×0.3, 끝나면 복귀(0.2초). 첫 입력 전에는 홈·지도·엔딩 첫 대사를 시도하지 않고 미뤘다가 첫 입력 0.4초 뒤 같은 화면이면 한 번 읽는다(새로고침 직후 지도 goal 거부 해결). 설정의 효과음 출처를 `assets/CREDITS.md`와 맞췄다(Kenney + 공통 라이브러리 CC0). 검증 스크립트 `.tmp/audio-fix3-20261120/`(Git 미포함).

---

# 2026-11-19 소리 2차(겹침 정리·발자국·장소 열림)

지침 `_shared/AUDIO-FIX2-BRIEF-20261119.md` 10번 줄과 7장. `src/audio.js` 효과음을 세 갈래로 나눴다: UI(한 번에 하나), 전투·보상(`map-*`·`card-*`, 최대 4개 겹침, UI·발자국에 안 끊김), 발자국(따로 하나). 지도(`hub.js`)·갯벌 탐사길(`tide-walk.js`)에서 실제로 움직이는 동안 300ms마다 `step-1/2.mp3`(0.18, 대사 중 ×0.5, 재생 속도 지도 0.98·갯벌 0.93 ±3%), 멈추면 바로 그친다. 지도에 새 장소(장 입구·최종 보고서)가 처음 보이면 `map-open.mp3` + 0.12초 뒤 `map-open-shine.mp3` 한 번(기준은 앱을 연 순간의 진행이라 새로고침·재방문엔 안 남, 교사 전체 해금 제외), 이어지는 지도 대사는 0.3초 뒤. 파이널 창이 열려도 카드 완성 징글은 끝까지 나고 파이널 곡은 징글이 끝난 뒤 0.9초에 걸쳐 올라온다. 파이널 곡이 끝나면 메인테마 ×0.45, 창을 닫거나 떠나면 평소 크기. 악당 퇴장 대사는 3타 명중음 300ms 뒤, 카드는 퇴장 대사가 끝난 뒤(최대 6초). 악당 반응은 다른 인물 대사 중이면 최대 2초 기다렸다 건너뛰고, 악당 대사 중에 온 안내 대사는 최대 2초 뒤로 미룬다. 홈 타이틀 대사는 첫 입력 0.4초 뒤 홈에 그대로 있으면 한 번. 검증 스크립트는 `.tmp/audio-fix2-20261119/`(Git 미포함).

---

# 2026-11-18 성취 카드(지도 악당 격퇴 보상)

지도 악당을 세 번 맞혀 물리치면 카드가 돌며 나타나고 소리 버튼 앞 5칸에 모인다. 설정·연결은 `src/map-reward-cards.js`, 공통 모듈 `src/reward-cards.js`·`src/reward-cards.css`는 `_shared/reward-cards` 복사본(고치지 않음), 지침은 `_shared/reward-cards/INTEGRATION.md`. 보유는 `mapHits`의 3에서 계산해 저장 필드는 그대로다. 마지막 악당의 격퇴 징글은 카드 완성 징글이 대신하고, 파이널 영상은 카드를 닫은 뒤에 열린다.

검증: `npm test` 101개 통과, 빌드 성공, 헤드리스 Chrome으로 실제 공격 버튼 격퇴 → 카드 → 칸 → 새로고침 유지, 5장 완성 뒤 파이널, 소리 끄기, 1024×768 헤더, 움직임 줄이기 45항목과 `tests/hub-overlay-browser.mjs` 39상태(375·915·1024 폭) 통과. 검사 스크립트와 화면은 `.tmp/reward-cards/`(Git 미포함).

운영 반영: 커밋 `d07dc60`·`8f4323f`를 main에 푸시하고 `_scratch/deploy-20261118/deploy.sh 10 "10 earthsea" worker-cfg earth-and-ocean-explorer`로 배포했다. 운영 주소 https://earth-and-ocean-explorer.yelsam.workers.dev/ 의 활성 버전은 `de356018-a91f-4681-88c6-5b837bc57f06`(100%). 운영 주소의 index.html, `assets/index-D537GcfL.js`, `assets/reward-cards/card-5-5.webp`, `assets/audio/card-complete.mp3`의 SHA-256이 빌드와 같고, 같은 45항목 검사를 운영 주소에서도 통과했다. 실제 태블릿의 소리 크기와 터치감은 기기로 확인해야 한다.

---

# 2026-11-12 과학 학습·관찰 그림·조작 흐름 고도화

앱 소스61965d2를 main에 커밋·푸시했고 Actions43054191053의 Pages 배포를 확인했다. 공개120파일 일치,실제 전체 완주,저장8항목,영상5편·음성39개,보너스 사진15장까지 재검증했다. 최종 검증 점수는9.0/10이다.

최신 작업은 성취기준 [4과06-01~03]과 20개 학습 화면·40개 확장 문항을 대조해 과학 설명과 조작 흐름을 수정한 버전이다. 아래 50bae2d와59개 테스트는 이전 납품 검증의 이력이다. 이번 최종 결과는 docs/reviews/LEARNING-REVIEW-20261112.md에서 확인한다.

해안4종과 잔류물2종을 새로 생성했다. 새 사진은 photoVersion2, 옛 사진과 핀은1로 분리해 보존한다. 밀물·썰물은 중간에 변화 방향이 바뀌는 새 기록을 거절한다. 옛 완료 증거·발급일·저장 키를 보존한다. 인증서의 확장 활동 수는 실제 저장된 증거를 집계한다.

핵심 개념 표시, 쉬운 도움말, 완료된 입력에 따른 다음 행동 강조, 오답 안내 유지, 마지막 미완료 상황으로 이동을 적용했다. 개념 영상2의 표본 범위 라벨도 같은 과학 문구로 맞추고 최종 렌더의 잘림을 확인했다.

실행 근거는 외장 SSD의 artifacts/learning-upgrade-20261112/에 저장한다. 커밋·배포·공개 주소 검증 결과는 최종 교육 검토 보고서에 기록한다.

---

# 2026-11-12 납품 검증 완료

main의 최종 앱 소스는 `50bae2d`다. 공개 주소는 https://yelmovie.github.io/earth-and-ocean-explorer/ 이며 main 푸시 시 GitHub Actions가 테스트·빌드 후 Pages에 배포한다.

단위 테스트59개, 학습400상태·일반56화면·글꼴81화면·탐사40장면, 운영 전체 완주·저장7항목·PDF 한 장·영상5편·음성39개 검증을 통과했다. 최종 점수는9.0/10이고 교사 검수·실물 학교 기기·기존 제공 이미지 이용권 증빙 조건이 남아 있다. 상세 근거는 `docs/reviews/RELEASE-REVIEW-20261111.md`, `SCORE-20261111.md`에 있다.

11월12일 추가 대조에서 배포용 출처 고지의 최신화 누락과 모바일 지도 안내·이름표 겹침을 복구했다. 두 고지 사본의 일치 테스트와 허브 회귀를 추가했다. `50bae2d`를 푸시·배포한 뒤 공개 파일114개 일치, 허브39상태, 사진15장과 음성 제어, 실제 전체 학습 완주·인쇄를 다시 확인했다. 근거는 `docs/reviews/RECONCILIATION-20261112.md`에 있다.

검증 파일·캐시·임시폴더는 외장 SSD를 사용한다. 기존 `output/` 자료는 보존했다. 아래는 이전 작업 기록이다.

---

# 푸른행성 조사본부 인계 (2026-11-09 밤 고도화)

브랜치 claude/upgrade-20261109(미배포). 개념영상 5편을 HyperFrames 「모아의 탐사 노트」(15초, 효과음, 장면 질문·관찰·확대·정리)로 교체했어. 소스는 films/earth-sea-concepts, 장면 시간은 src/concept-data.js 하나로 앱 자막과 공유, 재현은 `TMPDIR=<외장> npm run concepts:render`. 글자 하한(1024 폭 ≥14px, 큰 화면 ≥18px), hover 터치 정리, 대비 수정, 오답 뒤 "다시 보기" 안내, 장별 성취기준 데이터를 넣었고, 쓰지 않는 PNG 원본은 assets/source-png로 옮겨 배포본이 52→21MB. 문구를 바꾸면 scripts/subset-fonts.py(fonttools: DevCaches/pydeps-fonttools)로 글꼴 재생성. 근거: docs/reviews/SCORE·UPGRADE-PLAN·UPGRADE-RESULT-20261109.md.

# 푸른행성 조사본부 인계 (2026-11-07)

최신 작업(제작 현황 시트의 완료작 1·2·3·4·9번 지도 비교): 이동은 5번 자석 도시 방식을 기준으로 맞췄어. 어디서든 끌면 지도 이동, 상단 툴바 손 아이콘은 자유 시점 켜고 끄기, 전체 보기 아이콘은 띠 없이 섬 전체(cover 배율), 걷거나 방향키를 누르면 부리 따라가기로 복귀. 방향키 하나로 비스듬한 길을 따라 미끄러지고(hub-world.js slideOnRoad), 짧게 눌러도 한 걸음 가고, 빈 곳을 눌러도 가까운 길로 걸어. 마지막 위치는 state.mapPosition에 저장, 건물에서 나오면 입구 앞에서 다시 시작하고 모아는 길 뒤쪽에 서(hubPointBehind).
확대: 핀치·휠로 전체 보기 배율부터 기본의 1.6배까지(손가락 중간·커서 지점 고정), 끌다 놓으면 약 260ms 감쇠로 미끄러지고 지도 끝에서 멈춰(움직임 줄이기 설정이면 꺼짐). 카메라는 월드 좌표 중심(hub-world.js clampHubView·anchorHubView·glideHubView)이고, 다시 걸으면 1배 미만 배율만 1로 돌아와. 이 둘은 완료작에 없는 추가 기능이야.
디자인: 잠긴 건물 회색 처리(3번), 다음 목적지까지 빛나는 길·입구 파동, 상단 임무 칩과 기록 점(4번), 주민 짱이·게 말풍선과 복구 후 대사 변화(2·5번, hub-world.js hubResidents), 금색 다음 버튼, 화면 밖 건물 이름 숨김(현재 목적지만 방향 화살표로 고정), 갈매기. 지도 그림은 앱 시작 때 미리 불러와.
검증: npm test 37개 통과, 빌드 성공, 1280×720·1024×768·844×390 화면, 전체 보기, 끌기, 짧은 입력, 주민 대화, 걸어서 입장·복귀 위치, 콘솔 에러 없음. 브라우저 패널이 숨겨진 상태라 걷는 흐름은 프레임을 강제로 돌려 확인했어. 실제 움직임의 부드러움과 터치감은 실제 기기로 봐야 해. 새 문구로 글꼴 재생성.

# 푸른행성 조사본부 인계 (2026-10-29)

최신 작업(1~4번 프로젝트 메인·지도 참고): 타이틀 화면을 위아래 띠·카드 없는 전체화면으로 재구성했어. 새 배경 public/assets/home-deck.jpg(Canva 생성, 원본 assets/generated/20261029)에 큰 로고·금색 시작 버튼·탐사 지도 버튼·기록 5칸 점, 우하단 부리·짱이를 배치(src/screens.js home, experience.css "Title screen" 블록).
지도: 확대 배율 1.3→1.55, 좌측 "지도 둘러보기"(손 아이콘) 켜면 드래그로 지도 이동(grab 커서), 걷기·방향키·건물 이동 시 부리 따라가기로 복귀. 캐릭터 그림 로딩 중에도 지도는 그려짐(hub.js).
교사용: 설정>교사용 가이드>"모든 단계 한 번에 열기" 켜면 스테이지·보고서·엔딩·인증서 화면에 좌하단 방향키 패드(←→ 이전/다음 화면, ↑↓ 이전/다음 스테이지, 키보드 방향키 동일)와 우하단 "다음 스테이지로 바로 가기" 버튼이 떠. 이동만 하고 완료·증거는 기록하지 않아(main.js teacherNav). 해금 끄면 학생 화면에는 안 보여.
검증: npm test 28개 통과, npm run build 성공, 개발·빌드 미리보기에서 1280×720·1024×768·844×390·768×1024 화면, 손 드래그, 방향키 복귀, s1a→인증서 빠른 이동·키보드 이동 확인. 콘솔 에러 없음. 새 문구로 글꼴 부분집합 재생성(fonttools는 외장 SSD DevCaches/pydeps-fonttools).
맥 실행 메모: node_modules가 윈도우 설치본이라 맥용 rolldown·lightningcss·fsevents 바이너리를 lock 버전 그대로 추가해 둠. .claude/launch.json에 개발(5174)·빌드 미리보기(4173) 설정.

# 푸른행성 조사본부 인계 (2026-10-28)

최신 시각 작업: image_gen으로 부리·짱이·게·짱뚱어·갈대 5종을 개별 생성해 홈/지도/이야기/최종 미션/엔딩과 갯벌 활동/도감/보고서에 적용했어. 지도 사각형 오리·CSS 시트 크롭을 제거했고, 투명 WebP와 지도용 소형 부리를 사용해. 주요 파일은 illustrations.js·specimens.js·hub.js·screens.js·experience.css, 자산은 public/assets/illustrations. 생성 프롬프트·검증은 docs/reviews/ILLUSTRATIONS-20261028.md를 봐. 원본은 assets/generated/20261028에 보존했어.

최신 작업: 전체 스테이지의 반복 조작을 줄였어. 지구 지점·해안 표시 한 번으로 기록, 갯벌 특징 선택 즉시 기록, 40문제 답 완성 즉시 검증, 분류/연결 다음 카드 자동 선택. 중간 강제 영상 15회를 없애고 장 완료는 배지와 다음 장 바로가기로 연결했어. 정답·저장·증거·해금 조건 유지.
추가 안정화: 실험 조건 실시간 안내, 가열 중 이탈 후 재시작, 타임랩스 끝/수동 조작 시 정지, 비교선 위치 보존, 이전 저장 재개, 한 입력에 중복 효과음 제거. 글꼴도 새 문구로 재생성했어.
최신 검증: Node 28개, 실제 5장·40문제·최종 5상황·인증서 완주, 4해상도 224상태, 터치·연타·키보드·이탈 회귀 통과. 상세 근거는 docs/reviews/FLOW-POLISH-20261028.md, artifacts/browser-verification.json, artifacts/experience/verification.json, artifacts/flow-polish/verification.json.

아래는 2026-10-22 구축 당시 기록이야. 현재 단계 완료는 영상을 자동으로 열지 않고, 하단 개념 영상 버튼으로 선택 재생해.
목표: 초3 지구·바다 탐사를 태블릿/전자칠판에서 직접 조작하며 배우는 게임으로 개선.
완료: 기존 5장·20화면·확장 40문제 유지. FFmpeg 개념 영상 5편(각 9초, MP4/WebM/포스터)과 큰 DOM 자막을 각 단계 완료/다시 보기에 연결. 수달 모아 생성, 지도 추종·현재 문제 힌트 적용. CC0 Kenney 효과음 9종, 소리 개별 설정·영상 중 BGM 정지. 표본 터치 분류, 실시간 실험 슬라이더·가열, 해안 쓸기·촬영, 조석 시간축·비교선, 갯벌 돋보기 구현. 팝업 중앙 배치·큰 글자·중복 안내 축약·하단 다음 버튼 고정.
검증: npm test 21개, 실제 40문제→최종 미션→인증서 완주 통과. 4해상도×26경로/40문제 224상태, 터치·영상 실패 대체·뒤로가기 검증. 정적 하위 경로 통과, 빌드 성공.
핵심: src/experience.css, concepts.js, companion.js, interactions.js, screens.js, challenges.js, main.js, audio.js.
자료: docs/EXPERIENCE-20261022.md, artifacts/experience/verification.json·tablet-contact-sheet.jpg. public/assets/concepts·audio·fonts, assets/moa-original.png와 CREDITS.md에 원본/출처. 영상 재현 scripts/render-concepts.mjs, 글꼴 재현 scripts/subset-fonts.py.
다음: 실제 학교 태블릿·전자칠판에서 터치감·뒷자리 가독성·음량 확인 후 필요한 부분만 조정.
주의: 현재 프로젝트는 F:/iscreammedia_sc34/10 earthsea. 저장/정답/해금 조건 보존. 새 문구 뒤 글꼴 부분집합 재생성. npm run dev의 실제 출력 포트 확인(이번 검증은 5174). 브라우저 검증은 설치된 Python/Playwright를 쓰며 서비스 의존성은 추가하지 않아. 반말로 소통.

## 2026-11-07 과학 6~16 순차 개선 · 10번
최초 예상/증거 보존, 손상·미래형식·다중탭 저장 보호, 교사 미리보기 완전 분리, 짧은 화면 툴바 가림·48px 터치 개선. 43단위 테스트와 실제 40과제 완주·8뷰포트·저장안전 검증 통과. docs/reviews/RELEASE-REVIEW-20261107.md, SCORE-20261107.md, UPGRADE-PROMPT-20261107.md 참조. 미리보기의 변경은 새로고침하면 사라지는 임시 기록이다. 정상 학생의 과거 저장은 보존한다. 커밋·배포 안 함.
