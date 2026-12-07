// 2026-12-07 고도화(적용 단계): 탐사길 걷기에서 화면을 직접 눌러 걷는 방향을 정한다.
// 부리가 선 자리에서 손가락까지의 화면 거리(dx, dy)로 네 방향 중 하나를 고른다. 손가락 가까이 오면 멈춘다(null).
export function aimDirection(dx,dy,dead=28){
 if(!Number.isFinite(dx)||!Number.isFinite(dy)||Math.hypot(dx,dy)<dead)return null;
 return Math.abs(dx)>=Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
}
