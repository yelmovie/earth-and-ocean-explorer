const curriculumSource = {
  title: '경기도교육청 · 초등 깊이있는 수업 프레임워크 부록(3~4학년군)',
  url: 'https://www.goe.go.kr/resource/old/BBSMSTR_000000030136/BBS_202411110127574203.pdf',
  section: '인쇄 85~86쪽 · (6) 지구와 바다 · [4과06-01]·[4과06-02]·[4과06-03]',
};
const scienceSources = {
  1: { title: 'NOAA · How many oceans are there?', url: 'https://oceanservice.noaa.gov/facts/howmanyoceans.html', section: '지구 표면에서 바다가 차지하는 넓이' },
  2: { title: 'USGS · Chloride, Salinity, and Dissolved Solids', url: 'https://www.usgs.gov/mission-areas/water-resources/science/chloride-salinity-and-dissolved-solids', section: '자연의 물에 녹아 있는 물질과 소금류' },
  3: { title: '미국 국립공원청 · Sea/Littoral Caves', url: 'https://www.nps.gov/subjects/caves/sea-or-littoral-caves.htm', section: '해안 동굴과 구멍 난 바위의 관찰 가능한 모습' },
  4: { title: 'NOAA · Tides', url: 'https://www.noaa.gov/education/resource-collections/ocean-coasts/tides', section: '같은 기준에서 시간에 따른 물 높이 변화와 지역별 관측 정보' },
  5: { title: '해양수산부 · 순천만 갯벌 이야기책 발간', url: 'https://www.mof.go.kr/iframe/doc/ko/selectDoc.do?bbsSeq=10&docSeq=50590&menuSeq=971', section: '순천만 갈대 군락과 다양한 갯벌 생물의 서식·보전' },
};

export const chapters = [
  { needsReview: true, reviewer: null, sources: [curriculumSource, scienceSources[1]],
    keyConcepts: ['육지와 바다', '대기', '전체 넓이'],
    conceptSummary: '지구를 둘러싼 공기가 대기이며, 지구 표면에서는 바다가 육지보다 넓어요.',
    id: 1, standard: '4과06-01', objective: '지구를 둘러싼 대기를 알고, 지구 표면에서 육지와 바다의 특징과 넓이를 비교한다.', title: '지구 관측소', short: '지구 표면', icon: '◎', color: '#7ddfd0', asset: 'observatory', evidence: '지구 관찰 기록', reward: '관측소의 신호와 지구 지도가 돌아왔어!', goal: '지구를 여러 방향에서 살펴보고, 육지와 바다의 모습을 기록해 줘.', steps: ['푸른 지구를 돌려 봐', '같은 넓이 칸으로 육지와 바다를 재어 봐'] },
  { needsReview: true, reviewer: null, sources: [curriculumSource, scienceSources[2]],
    keyConcepts: ['증발', '녹아 있는 물질', '같은 조건'],
    conceptSummary: '물이 수증기로 바뀌는 증발이 일어나면 바닷물에 녹아 있던 소금 등이 남아요.',
    id: 2, standard: '4과06-02', objective: '같은 조건에서 육지의 물과 바닷물을 증발시켜 남는 물질을 비교한다.', title: '물 표본 실험실', short: '두 물의 차이', icon: '⚗', color: '#ffcf78', asset: 'lab', evidence: '실험 비교 기록', reward: '실험실의 표본 보관대가 다시 열렸어!', goal: '두 물을 같은 조건에서 비교해서 잃어버린 표본 설명을 복구해 줘.', steps: ['공정한 실험을 준비해', '물이 증발한 뒤 남은 물질을 살펴봐'] },
  { needsReview: true, reviewer: null, sources: [curriculumSource, scienceSources[3]],
    keyConcepts: ['지형', '재료와 모양', '관찰 근거'],
    conceptSummary: '지형은 땅의 생김새이며, 해안에는 모래사장·절벽·동굴처럼 여러 지형이 있어요.',
    id: 3, standard: '4과06-02', objective: '바닷가의 여러 지형을 사진으로 조사하고 특징으로 구분한다.', title: '해안 조사구역', short: '해안 지형', icon: '▧', color: '#aad692', asset: 'coast', evidence: '해안 조사 앨범', reward: '네가 찍은 사진이 탐사길에 전시됐어!', goal: '해안의 네 지형을 사진으로 남겨 탐사 안내 지도를 완성해 줘.', steps: ['해안의 특징을 사진에 담아', '사진에 특징을 표시해'] },
  { needsReview: true, reviewer: null, sources: [curriculumSource, scienceSources[4]],
    keyConcepts: ['밀물', '썰물', '높이 변화'],
    conceptSummary: '같은 곳에서 물이 들어오며 높아지는 변화는 밀물, 빠지며 낮아지는 변화는 썰물이에요.',
    id: 4, standard: '4과06-03', objective: '같은 기준물에서 시간에 따른 물 높이 변화로 밀물과 썰물을 구분한다.', title: '밀물·썰물 관측소', short: '밀물과 썰물', icon: '≋', color: '#a8c5ff', asset: 'tide', evidence: '시간 비교 기록', reward: '관측소에 네 A/B 비교 게시판이 켜졌어!', goal: '같은 해안의 시간별 기록을 비교해서 물 높이 변화를 알려 줘.', steps: ['같은 장소, 다른 시간을 저장해', '두 장면에서 변화의 증거를 찾아'] },
  { needsReview: true, reviewer: null, sources: [curriculumSource, scienceSources[5]],
    keyConcepts: ['생김새와 생활', '생물이 사는 곳', '갯벌 보전'],
    conceptSummary: '갯벌은 여러 생물이 살아가는 곳이어서, 생물과 사는 곳을 함께 지켜야 해요.',
    conservation: {
      claim: '갯벌은 여러 생물이 살아가는 소중한 곳이에요.',
      evidenceLabel: '내가 관찰한 생물과 특징',
      action: '생물의 구멍과 갈대를 건드리지 않고, 쓰레기는 되가져가요.',
      sharePrompt: '내가 관찰한 생물과 지킬 약속을 연결해서 친구에게 설명해 봐요.',
    },
    id: 5, standard: '4과06-03', objective: '갯벌 생물의 생김새와 사는 모습을 관찰하고 보전의 필요성을 설명한다.', title: '갯벌 탐사구역', short: '갯벌의 생명', icon: '♧', color: '#f2b2a6', asset: 'mudflat', evidence: '생태 도감과 보호 근거', reward: '갯벌 생태 안내판 완성! 이제 다섯 기록을 연결해 보자.', goal: '작은 흔적에서 생물을 찾아, 갯벌을 지켜야 하는 까닭을 알려 줘.', steps: ['작은 흔적에서 생명을 찾아', '관찰한 증거로 갯벌을 지켜'] },
];
// 보상 두 종류의 역할(2026-11-30). 배지 창과 설정에서 같은 한 줄을 쓴다.
export const REWARD_ROLES = '탐사 도장은 장소 탐구를 마친 기록, 성취 카드는 지도에서 악당을 물리친 기념이에요.';
export const sites = [
  { id: 'asia', name: '아시아 안쪽', lon: 105, lat: 45, type: '육지', picture: '산과 평지가 펼쳐진 아시아 대륙 안쪽의 그림', detail: '산과 평지 사이로 땅이 넓게 이어져요.' },
  { id: 'pacific', name: '태평양 한가운데', lon: -145, lat: 5, type: '바다', picture: '수평선까지 이어지는 태평양의 푸른 물 그림', detail: '눈에 들어오는 곳마다 푸른 물이 이어져요.' },
  { id: 'africa', name: '아프리카 안쪽', lon: 20, lat: 10, type: '육지', picture: '풀과 나무가 드문드문 자라는 아프리카 평원의 그림', detail: '넓은 평원에 풀과 나무가 자라요.' },
  { id: 'atlantic', name: '대서양 한가운데', lon: -35, lat: 10, type: '바다', picture: '수평선까지 파도가 이어지는 대서양 그림', detail: '아메리카와 아프리카 사이예요. 두 대륙에서 멀리 떨어진 곳에 물이 넓게 펼쳐져요.' },
  { id: 'australia', name: '오스트레일리아 안쪽', lon: 135, lat: -25, type: '육지', picture: '붉은 땅과 낮은 바위 언덕이 펼쳐진 오스트레일리아 그림', detail: '붉은 땅과 낮은 바위 언덕을 볼 수 있어요.' },
  { id: 'indian', name: '인도양 한가운데', lon: 80, lat: -25, type: '바다', picture: '끝없이 넓게 펼쳐진 인도양의 물 그림', detail: '아시아 남쪽이에요. 수평선까지 바닷물이 넓게 펼쳐져 있어요.' },
];
// 1장 비교(s1b, 2026-11-30): 넓이가 같은 칸 50개(10×5, 원통 정적도법 지도). scripts/prepare-area-compare.mjs가 잰 값이다.
// L 육지가 65% 넘는 칸(육지로 칠해야 함), S 35% 아래(바다로 둬야 함), ? 해안이 걸친 칸(어느 쪽도 인정). 실제 육지는 지구 겉면의 약 29%.
export const AREA_GRID = { cols: 10, rows: 5, cells: 'S?LSS?LLLSSS?S?LLLSSSSSLSLSSSSSSSLS?SS?SSSSSSSSSSS' };
// aim(2026-12-25 특징 맞춰 찍기): box는 960×720 그림 기준 %로 특징이 있는 곳, start는 사진 칸 기준 % 틀 처음 자리(특징 밖), look은 어긋났을 때 다시 볼 곳.
export const terrains = [
  { id: 'sand', name: '모래사장', x: 72, y: 82, feature: '고운 모래가 넓게 쌓여 있어', detail: '알갱이가 작은 모래가 펼쳐진 곳이야.', position: '75% 95%', aim: { box: [4, 50, 72, 97], start: [80, 22], look: '바닷가 어디에 모래가 쌓였는지 찾아봐요.' } },
  { id: 'cliff', name: '절벽', x: 77, y: 25, feature: '바위가 높고 가파르게 서 있어', detail: '바닷가에 높고 가파른 바위 면이 보여.', position: '90% 20%', aim: { box: [6, 22, 72, 84], start: [82, 24], look: '바위 어디가 깎였는지 찾아봐요.' } },
  { id: 'cave', name: '동굴', x: 90, y: 38, feature: '바위 안쪽으로 깊은 빈 공간이 있어', detail: '입구 안쪽으로 어두운 공간이 이어져.', position: '100% 32%', aim: { box: [36, 30, 78, 66], start: [20, 80], look: '바위 어디가 안쪽으로 들어갔는지 찾아봐요.' } },
  { id: 'arch', name: '구멍 난 바위', x: 48.5, y: 37, feature: '바위의 구멍 너머로 바다가 보여', detail: '뚫린 부분 반대편까지 바라볼 수 있어.', position: '48% 31%', aim: { box: [28, 32, 66, 60], start: [20, 80], look: '바위 어디가 뚫려 있는지 찾아봐요.' } },
];
// evidence(2026-12-22): 갯벌을 지켜야 하는 근거로 남길 수 있는 내 관찰 한 가지(5장 비교).
export const creatures = [
  { id: 'crab', name: '게', trace: '작은 구멍과 옆으로 난 발자국', evidence: '게의 구멍과 발자국을 봤어', feature: '집게와 여러 다리로 옆으로 걸어', symbol: '🦀', x: 24, y: 62 },
  { id: 'skipper', name: '짱뚱어', trace: '물가에서 폴짝이는 움직임', evidence: '물가에서 뛰는 짱뚱어를 봤어', feature: '눈이 위로 솟고 지느러미로 움직여', symbol: '🐟', x: 57, y: 73 },
  { id: 'reed', name: '갈대', trace: '진흙에서 솟은 가느다란 잎', evidence: '진흙에서 자라는 갈대를 봤어', feature: '뿌리를 내리고 줄기와 잎이 자라', symbol: '🌿', x: 7, y: 39 },
];
export const finalCases = [
  { title: '새 지구 전시의 설명을 골라 줘', problem: '친구가 “내가 본 곳은 육지가 더 많으니 지구도 육지가 더 넓어!”라고 말했어.', stage: 1, reasons: ['몇 곳만 보면 지구 전체를 알 수 있어', '내가 본 몇 곳과 지구 전체 넓이는 따로 견줘야 해', '초록색이 예쁘니까 육지가 더 넓어'], answer: 1 },
  { title: '두 물의 실험 기록', problem: '육지의 물과 바닷물을 같은 양, 같은 조건에서 가열했어. 바닷물 쪽에 흰 물질이 더 뚜렷하게 남았어. 어떤 기록으로 설명할까?', stage: 2, reasons: ['물을 더 많이 넣어서만 생긴 차이야', '색이 맑으면 녹아 있는 물질이 없어', '바닷물에는 소금 등 녹아 있는 물질이 있어'], answer: 2 },
  { title: '해안 탐사 안내판을 고쳐 줘', problem: '바위 구멍 너머 바다가 보이는 사진에 “모래사장”이라고 적혀 있어.', stage: 3, reasons: ['사진 속 재료와 모양을 보고 지형 이름을 연결해', '바닷가는 모두 모래사장이야', '높은 곳이면 모두 동굴이야'], answer: 0 },
  { title: '해안 길 일부가 물에 잠겼어', problem: '같은 해안에서 물 높이가 점점 올라 길 일부가 잠겼어. 관찰한 변화는 무엇일까?', stage: 4, reasons: ['물이 빠지는 썰물의 변화야', '물이 들어오는 밀물의 변화야', '관측 장비가 바다를 높인 거야'], answer: 1 },
  { title: '갯벌 체험 약속을 정해 줘', problem: '친구들이 생물의 구멍을 모두 파 보고 싶대. 우리가 모은 기록으로 설명해 보자.', stage: 5, reasons: ['갯벌은 아무것도 살지 않는 빈 땅이야', '많이 잡을수록 갯벌을 잘 조사한 거야', '갯벌은 생물의 집이므로 흔적을 지키며 관찰해'], answer: 2 },
];
export const routes = ['home', 'hub', ...chapters.flatMap(c => [`s${c.id}a`, `s${c.id}b`, `s${c.id}c`, `s${c.id}d`]), 'report', 'link', 'ending', 'certificate'];
export const asset = name => { const relative=`${import.meta.env?.BASE_URL ?? '/'}assets/${name}.webp`; return typeof document==='undefined'?relative:new URL(relative,document.baseURI).href; };
export function tideHeight(t) { return [28, 45, 66, 83, 66, 45, 28][t] ?? 28; }
// 한 칸은 2시간인 학습용 관측 모형이다. 실제 밀물·썰물 시각과 높이는 장소와 날짜에 따라 다르다.
export function timeLabel(t) { return `${String(6 + t * 2).padStart(2, '0')}:00`; }
