import { tideHeight } from './data.js';

// 탐사길 걷기(4장 적용 문제 tide-safety)의 규칙. 화면과 3D 무대는 이 값만 읽는다.
// 한 칸은 2시간인 학습용 관측 모형이다. 실제 밀물·썰물 시각과 높이는 장소와 날짜에 따라 다르다.
// 걷기는 모형에서 물이 가장 낮은 06:00(0칸)부터 가장 높은 12:00(3칸)까지만 쓰고, 새 물 높이를 만들지 않는다.
export const WALK_TASK = 'tide-safety';
export const WALK_LAST_SLOT = 3;
export const WALK_WARN_SLOT = 2;
// 한 칸(2시간)을 화면에서 보여 주는 시간(초). 24 → 20(2026-12-15) → 14(2026-12-17): 20초도 속도감이 없다는 사용자 지적으로 더 줄였다.
// 경고 눈금까지 28초다. 멈추지 않고 걸으면 6가지를 모으고 20초쯤에 돌아온다. 머뭇거리는 아이는 4~5가지에서 돌아서야 하고,
// 절반 빠르기로 끝까지 가면 모아가 부른다(13초로 줄이면 절반 빠르기 아이가 4가지만 모아도 불려서 14초로 정했다).
export const SLOT_SECONDS = 14;
// 화면에는 '칸'이 보이지 않아 아이가 무엇을 가리키는지 알 수 없었다(2026-12-09). 화면에 보이는 시계와 물 높이로 말한다.
// 2026-12-25: 화면 아래 줄이 길어 두 줄로 넘쳐 짧게 줄였다.
export const WALK_NOTE = '학습용 관측 모형이에요. 실제 물때는 장소와 날짜마다 달라요.';
// 임무 문장. 언제 돌아와야 하는지(경고 눈금)는 말하지 않는다. 그것은 물때 안내판을 본 아이가 스스로 알아내는 내용이다.
export const WALK_MISSION = '밀물이 탐사길에 닿기 전에 조사수첩 재료 6가지를 모아 데크로 돌아와요.';
// 조사수첩 재료 6가지(2026-12-09). 한 줄 사실은 생김새와 사는 곳만 말한다. 문제의 답(물때·돌아올 때)과는 무관하다.
export const WALK_FINDS = {
  reed: { name: '갈대', fact: '줄기가 길고 키가 커요. 갯벌 가장자리에 무리 지어 자라요.' },
  seablite: { name: '칠면초', fact: '통통한 잎이 붉게 물들어요. 짠 갯벌에서도 잘 자라요.' },
  crab: { name: '게', fact: '집게발이 있고 옆으로 걸어요. 갯벌에 구멍을 파고 살아요.' },
  skipper: { name: '짱뚱어', fact: '눈이 머리 위로 솟았어요. 지느러미로 갯벌을 기어 다녀요.' },
  barnacle: { name: '따개비', fact: '껍데기가 하얗고 단단해요. 바위에 딱 붙어 살아요.' },
  gull: { name: '갈매기', fact: '몸은 희고 날개는 잿빛이에요. 바닷가에서 먹이를 찾아요.' },
};
// 걷는 빠르기(m/초)와, 노란 원의 왼쪽 몇 m부터 살펴볼 수 있는지.
export const WALK_SPEED = 3.6, WALK_REACH = 1.9;
export const WALK_SAFETY = '실제 갯벌에서는 어른과 함께 해당 장소·날짜의 국립해양조사원 공식 물때와 현장 안내를 확인해요.';

// 단위는 미터. x는 데크(음수)에서 바다 쪽(양수)으로 커지고, 탐사길 윗면의 높이가 0이다.
export const course = {
  // z는 길 가운데에서 난간까지의 폭. back은 안쪽(화면 위쪽)으로 걸을 수 있는 한계다. 안내판·소품이 선 난간 앞은 비워 둔다.
  deck: { x0: -7, x1: 0, z: 3.2, back: 2.1 },
  path: { x0: 0, x1: 30, z: 1.25 },
  end: { x0: 30, x1: 33, z: 2.1, back: 1.3 },
  start: { x: -2.6, z: 0.5 },
  board: { x: -4.7 },
  // 탐사길로 이만큼 나갔다가 데크로 돌아오면 탐사를 마친다. 첫 관찰 지점(갈대) 앞에 닿기 전의 거리다.
  gate: 3,
  // 살펴볼 것 6가지를 길 뒤쪽과 앞쪽(front)에 번갈아 둔다. 갈대·칠면초·바위는 키가 있어 물이 들어와도 물 위로 보이고, 게와 짱뚱어는 갯벌 바닥이 잠기면 보이지 않는다.
  // 느린 아이도 잠기기 전에 닿도록 짱뚱어를 26 → 19.5로 당겼다. 갈매기는 07:00(from 0.5칸)에 데크 가까운 말뚝으로 내려앉아, 돌아오는 길에 만난다.
  spots: [
    { id: 'reed', x: 6, tall: true },
    { id: 'seablite', x: 10.5, tall: true, front: true },
    { id: 'crab', x: 15 },
    { id: 'skipper', x: 19.5 },
    { id: 'barnacle', x: 24, tall: true, front: true },
    { id: 'gull', x: 2.4, tall: true, from: 0.5 },
  ],
  // 2026-12-25 고도화 4(동작 시안): 탐사길 앞쪽 반(z > LOW_EDGE)은 군데군데 낮은 돌길이다. 물이 그 돌 높이에 닿는 때(sink 칸)부터 디딜 수 없다.
  // 살펴보는 자리(노란 원 왼쪽 1.9m~오른쪽 1m)와 겹치지 않는다. 바다 쪽 돌이 먼저 잠긴다. 제때 돌아서는 아이는 1.5칸 전에 모든 돌을 지나 막히지 않고, 경고 눈금을 넘겨 곧장 걷는 아이는 돌아오는 길에 막힌다.
  low: [
    { x0: 7.1, x1: 8.5, sink: 2.3 },
    { x0: 11.6, x1: 13, sink: 2 },
    { x0: 16.1, x1: 17.5, sink: 1.85 },
    { x0: 20.6, x1: 22, sink: 1.7 },
  ],
  // 데크에서 기다리는 친구들. 부리가 겹쳐 서지 않게 비켜 간다.
  friends: { moa: { x: -1.5, z: -2.75 }, jjang: { x: -6.1, z: 1.7 } },
};

const clampSlots = (slots, last = WALK_LAST_SLOT) => Math.max(0, Math.min(last, Number.isFinite(slots) ? slots : 0));
// 끝 장면(물이 빠질 때, 2026-12-25): 데크로 돌아온 뒤 시계가 18:00(6칸)까지 간다. 모형 물때(tideHeight)는 12:00을 가운데로 대칭이라,
// 12:00 뒤의 물 높이·잠김은 같은 높이의 오전 칸(tideSlot)으로 그대로 잰다.
export const EBB_LAST_SLOT = 6;
export const tideSlot = slots => slots <= WALK_LAST_SLOT ? slots : Math.max(0, 2 * WALK_LAST_SLOT - slots);

/** 칸 사이를 직선으로 이은 물 높이. 정수 칸에서는 tideHeight와 같다. */
export function walkHeight(slots) {
  const t = clampSlots(slots), i = Math.min(WALK_LAST_SLOT - 1, Math.floor(t));
  return tideHeight(i) + (tideHeight(i + 1) - tideHeight(i)) * (t - i);
}

/** 모형 시각. 재촉하지 않도록 10분 단위로만 보여 준다. */
export function walkClock(slots, last = WALK_LAST_SLOT) {
  const minutes = 6 * 60 + Math.floor(clampSlots(slots, last) * 12) * 10;
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

/** 갯벌 바닥의 높이. 바다 쪽으로 갈수록 낮아진다. 비탈이 가파르면 탐사길 뒤의 갯벌이 길에 가려 보이지 않는다. */
export const MUD_TOP = -0.45, MUD_SLOPE = 0.025;
export const mudY = x => MUD_TOP - MUD_SLOPE * Math.max(0, x);
const lowWater = mudY(42), highWater = -0.3;
/** 물 높이 눈금을 무대의 수면 높이로 옮긴다. 가장 높은 물도 탐사길 윗면(0)보다 낮다. */
export const waterY = height => lowWater + (height - tideHeight(0)) / (tideHeight(WALK_LAST_SLOT) - tideHeight(0)) * (highWater - lowWater);
/** 물이 관찰 지점의 갯벌 바닥까지 올라와 생물이 보이지 않는가. */
export const spotCovered = (spot, slots) => !spot.tall && waterY(walkHeight(slots)) >= mudY(spot.x);
/** 살펴볼 것이 그 자리에 와 있는가(갈매기만 나중에 온다). */
export const spotOpen = (spot, slots) => clampSlots(slots) >= (spot.from ?? 0);
/** 그 자리가 물에 잠기기 시작하는 때(칸). 잠기지 않으면 Infinity. */
export function spotCoverSlot(spot) {
  if (!spot.tall) for (let slots = 0; slots <= WALK_LAST_SLOT; slots += 0.01) if (spotCovered(spot, slots)) return slots;
  return Infinity;
}
/** 탐사길 위 x에 서면 살펴볼 수 있는 지점. 살펴볼 것은 노란 원의 오른쪽에 있어, 원의 왼쪽 WALK_REACH부터 오른쪽 1m까지다. */
export const nearSpot = (x, slots) => x > 0 ? course.spots.find(spot => spotOpen(spot, slots) && x >= spot.x - WALK_REACH && x <= spot.x + 1) ?? null : null;
/** 탐사길 뒤쪽 반(z ≤ LOW_EDGE)은 높은 나무길이라 잠기지 않는다. */
export const LOW_EDGE = -0.25;
/** (x, z)가 낮은 돌 위인가. 돌이면 그 구간을 돌려준다. */
export const lowAt = (x, z) => z > LOW_EDGE ? course.low.find(stone => x >= stone.x0 && x <= stone.x1) ?? null : null;
/** 발 딛는 높이. 낮은 돌의 윗면은 그 돌이 잠기는 때의 물 높이다. */
export const groundY = (x, z) => { const stone = lowAt(x, z); return stone ? waterY(walkHeight(stone.sink)) : 0; };
/** 그 자리의 낮은 돌이 물에 잠겨 디딜 수 없는가. */
export const stoneSunk = (x, z, slots) => { const stone = lowAt(x, z); return !!stone && clampSlots(slots) >= stone.sink; };
/** 물이 경고 눈금(10:00의 물 높이)에 닿았는가. */
export const warned = slots => walkHeight(slots) >= tideHeight(WALK_WARN_SLOT);

/** 걷기에서 한 행동을 기존 문제의 보기 id로 옮긴다. 맞았는지는 correctResponse가 정한다. */
export function walkResponse(log) {
  return [log?.calledBack ? '1' : '0', log?.checkedBoard ? '2' : '3'];
}

/** 틀렸을 때 모아가 건네는 말. 정답을 말하지 않고 다시 볼 곳만 알려 준다. */
export function walkHint(log) {
  const lines = [];
  if (!log?.checkedBoard) lines.push('출발하기 전에 데크에서 무엇을 확인하면 돌아올 때를 정할 수 있을까요? 데크를 다시 둘러봐요.');
  if (log?.calledBack) lines.push('모아가 부를 때는 물이 이미 경고 눈금까지 들어왔어요. 기둥에 닿는 물 높이를 보고 더 일찍 돌아서요.');
  return lines.join(' ');
}
