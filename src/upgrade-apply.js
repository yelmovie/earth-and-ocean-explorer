// 2026-12-07 고도화(적용 단계): 탐사길 걷기에서 화면을 직접 눌러 걷는 방향을 정한다.
// 부리가 선 자리에서 손가락까지의 화면 거리(dx, dy)로 네 방향 중 하나를 고른다. 손가락 가까이 오면 멈춘다(null).
export function aimDirection(dx,dy,dead=28){
 if(!Number.isFinite(dx)||!Number.isFinite(dy)||Math.hypot(dx,dy)<dead)return null;
 return Math.abs(dx)>=Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
}
// 학생 플레이(2026-12-07 밤): 아이들은 갈 곳을 꾹 누르지 않고 톡 누른다. 톡 누른 곳은 목적지로 남겨 부리가 닿을 때까지 걷게 한다.
// 짧게(TAP_MS 안) 거의 움직이지 않고 뗀 누름만 톡으로 본다. 꾹 누르거나 끄는 동안은 예전처럼 손가락을 따라간다.
export const TAP_MS = 350, TAP_SLOP = 24, GOAL_MS = 4000;
export const isTap = (press, x, y, now) => !!press && now - press.t < TAP_MS && Math.hypot(x - press.x0, y - press.y0) < TAP_SLOP;
