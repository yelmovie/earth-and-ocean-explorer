// Suno background music (references/suno) + locally hosted Kenney CC0 feedback.
// The main theme loops from the first tap; the final theme plays once on the ending/certificate
// and while the map finale dialog is open, then the main theme carries on at ×0.45 until the learner leaves.
// The intro film plays over the main theme and the finale film over the final theme (2026-12-16): the films carry dialogue only.
// Effects come in three lanes: UI (one at a time), battle·reward (up to four at once, never cut by UI or steps)
// and footsteps (their own single player). The settings' effect volume (sfxVolume, 0–1, default 1) scales every lane,
// so the default sounds exactly as before.
import { audioContext, setLevel, getLevel } from './media-gain.js';
// 크기는 setLevel로 바꾼다: 첫 터치 뒤 같은 출처 소리는 GainNode(iPad 사파리도 적용), 안 되면 el.volume.
const BASE = import.meta.env?.BASE_URL ?? '/';
export function createAudio(getSettings) {
  let context, started = false, videoQuiet = false, videoOn = false, voiceDuck = false, uiEffect, stepPlayer, stepTurn = 0;
  let routeTrack = 'main', mapFinale = false, finalDone = false, finalHold = 0, fadeFrom = 0, holdTimer = 0, fadeTimer = 0;
  const effects=new Map(), music=new Map(), steps=new Map(), battle=new Set();
  const musicFiles={main:'main-theme.mp3',final:'final-theme.mp3'};
  const effectNames=['click','scan','camera','drop','hint','success','retry','reward','heat'];
  // 활동 조작음(2026-12-01, 같은 CC0 라이브러리): 칸 칠하기, 카드 집기, 가열 보글보글, 결과 드러남, 물 높이 저장, 기록 넘김, 단계 완료.
  effectNames.push('paint','pickup','boil','reveal','water','page','ding');
  // Map villain cues (CC0, _shared/sfx-library-20261117): 퐁 → 첨벙 → 풍덩, then the villain bubbles away.
  // 크기는 2026-12-05 earshot 검사로 맞춤: 일반 -34.5, 보상·카드·마지막 일격 -32.5(조금 크게), 퐁·첨벙·풍덩은 한 단계씩 커짐.
  const mapVolumes={'map-swing':0.29,'map-hit-1':0.27,'map-hit-2':0.4,'map-hit-3':0.54,'map-exit':0.11,'map-appear':0.24,'map-bump':0.42,'map-victory':0.13};
  // Achievement card cues (map-reward-cards.js, same CC0 library): fly in, reveal (the two rarest cards use the longer jingle), land in the slot, full set.
  // 조사선 타고 내리기(map-voyage.js, 같은 CC0 라이브러리 water-splash-04).
  Object.assign(mapVolumes,{'boat-splash':0.19});
  Object.assign(mapVolumes,{'card-whoosh':0.2,'card-reveal':0.16,'card-epic':0.11,'card-slot':0.22,'card-complete':0.13});
  // A new map place opens: a soft latch, then a buoy-bell shimmer 0.12 s later (same CC0 library).
  Object.assign(mapVolumes,{'map-open':0.24,'map-open-shine':0.14});
  effectNames.push(...Object.keys(mapVolumes));
  // 활동 효과음 크기(2026-12-05 earshot 검사): 파일마다 가장 큰 0.4초 크기(momentary max)에 맞춰 들리는 크기를 고르게(-34.5, 성공·보상 -32.5).
  // click·paint는 0.1초 안 짧은 딸깍이라 그 측정이 맞지 않아 그대로 0.26.
  // 오답음 retry는 정답음과 ±2 LU 안(2026-12-06 기준: 정답 -32.3, 오답 -33.9).
  const uiVolumes={'scan':0.14,'camera':0.28,'drop':0.22,'hint':0.19,'success':0.21,'retry':0.32,'reward':0.28,'heat':0.2,'pickup':0.17,'boil':0.11,'reveal':0.16,'water':0.42,'page':0.29,'ding':0.16};
  // Footsteps (same CC0 library): alternate two files, a little slower on the sandy tidal flat.
  // 배경음 기본값을 0.35 → 0.6(+4.7 dB)로 올리면서(2026-12-05) 효과음·발소리도 같은 만큼 올려 배경음에 묻히지 않게 한다.
  const MIX=0.6/0.35;
  const STEP_VOLUME=0.2*MIX, stepRates={map:.98,flat:.93};
  const settings = () => getSettings();
  const volume = () => Math.max(0, Math.min(1, Number(settings().volume) || 0));
  const sfxVolume = () => { const v = Number(settings().sfxVolume); return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 1; };
  const canPlayMusic = () => started && !document.hidden && !settings().muted && settings().bgmEnabled !== false && volume() > 0;
  const effectsOn = () => !videoQuiet && !videoOn && !!context && context.state === 'running' && !document.hidden && !settings().muted && settings().sfxEnabled !== false && sfxVolume() > 0;
  const halt = player => { player.pause(); player.currentTime = 0; };
  function stopUi(){if(uiEffect){halt(uiEffect);uiEffect=null;}}
  function stopBattle(){for(const player of battle)halt(player);battle.clear();}
  function stopStep(){if(stepPlayer){halt(stepPlayer);stepPlayer=null;}}
  function stopEffect(){stopUi();stopBattle();stopStep();}
  function load(map,name,file){
    let player=map.get(name);
    if(!player){player=new Audio(`${BASE}assets/audio/${file}.mp3`);player.preload='auto';map.set(name,player);}
    return player;
  }
  function effect(name='click'){
    if(!effectNames.includes(name))name='click';
    const lane=name in mapVolumes?'battle':'ui';
    // A new UI sound only replaces the previous UI sound; battle and reward sounds overlap and are never cut by UI.
    if(lane==='ui')stopUi();
    if(!effectsOn())return;
    const player=load(effects,name,name);
    player.baseVolume=Math.min(1,(mapVolumes[name]??uiVolumes[name]??.26)*MIX);setLevel(player,player.baseVolume*sfxVolume());player.currentTime=0;
    if(lane==='ui')uiEffect=player;
    else{
      battle.delete(player);
      if(battle.size>=4){const oldest=battle.values().next().value;halt(oldest);battle.delete(oldest);}
      battle.add(player);
      const done=()=>{battle.delete(player);if(finalHold)syncMusic();};
      player.addEventListener('ended',done,{once:true});
    }
    player.play().catch(()=>{battle.delete(player);});
  }
  // One footstep. kind: 'map' (island paths) or 'flat' (tidal flat walk). Plays beside every other sound, cuts none.
  function step(kind='map'){
    if(!effectsOn())return;
    const file=`step-${stepTurn++%2+1}`,player=load(steps,file,file);
    if(stepPlayer&&stepPlayer!==player)halt(stepPlayer);
    player.preservesPitch=false;player.playbackRate=(stepRates[kind]??1)*(1+(Math.random()*2-1)*.03);
    setLevel(player,stepVolume());player.currentTime=0;stepPlayer=player;player.play().catch(()=>{});
  }
  function track(name){
    let player=music.get(name);
    if(!player){
      player=new Audio(`${BASE}assets/audio/bgm/${musicFiles[name]}`);
      player.preload='auto';player.loop=name==='main';player.dataset.track=name;
      if(name==='final')player.addEventListener('ended',()=>{finalDone=true;syncMusic();});
      music.set(name,player);
    }
    return player;
  }
  function stepVolume(){return STEP_VOLUME*(voiceDuck?.5:1)*sfxVolume();}
  // The effect volume slider moves sounds that are already playing too.
  function syncEffectVolume(){for(const player of [uiEffect,...battle])if(player&&player.baseVolume!=null)setLevel(player,player.baseVolume*sfxVolume());if(stepPlayer)setLevel(stepPlayer,stepVolume());}
  const battlePlaying=()=>[...battle].some(player=>!player.paused&&!player.ended);
  // 9~16번 통일 기준(_shared/AUDIO-MIX-STANDARD-20261205.md, earshot): 대사 -13.7 LUFS에 대해 배경음은 평소 7.6 LU, 대사 중 9.0 LU 작게.
  // 파이널 곡 파일이 메인보다 0.9 LU 작아 x1.1로 맞춘다. 크기는 0.25초에 걸쳐 바꾼다.
  // 인트로·파이널 이야기 영상 중에는 멈추지 않고 대사 때와 같은 x0.85로 깐다(2026-12-16 사용자 지시, 12-22 다시 잼).
  // 영상 대사는 story-video.js가 x0.87로 틀어 -14.0 LUFS, 그 구간 배경음은 메인 -22.3, 파이널 -22.5 LUFS로 대사보다 8.3~8.6 LU 작다(기준 8~10).
  // 12-16의 x0.67은 영상 대사를 한쪽 채널 값(-15.8)으로 잡은 계산이라 실제로는 11.6~11.9 LU 작게 깔렸다.
  const TRACK_GAIN={main:1,final:1.1},DUCK=.85,GLIDE_MS=250;
  function glide(player,target,ms=GLIDE_MS){
    clearInterval(player.glideTimer);player.glideTimer=0;
    if(ms<=0||Math.abs(getLevel(player)-target)<.003){setLevel(player,target);if(player.stopAfter){player.stopAfter=false;player.pause();}return;}
    const from=getLevel(player),t0=performance.now();
    player.glideTimer=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/ms);setLevel(player,from+(target-from)*k);
      if(k>=1){clearInterval(player.glideTimer);player.glideTimer=0;if(player.stopAfter){player.stopAfter=false;player.pause();}}},25);
  }
  function fadeOut(player){if(player.paused||player.stopAfter)return;player.stopAfter=true;glide(player,0);}
  function syncMusic(){
    let name=mapFinale?'final':routeTrack,level=1;
    // After the final theme the main theme carries on while the finale, ending or certificate stays open.
    if(name==='final'&&finalDone)name='main';
    const now=performance.now();
    // The map finale waits for the card set jingle to finish (at most 3 s), then fades the final theme in.
    if(finalHold&&(now>=finalHold||!battlePlaying()||name!=='final')){finalHold=0;clearTimeout(holdTimer);if(name==='final')fadeFrom=now;}
    // 이야기 영상 중에도 배경음은 멈추지 않는다(아래에서 줄이기만 한다). 지도 피날레 영상은 무음이라 파이널 곡이 그 영상의 소리다.
    const silent=!canPlayMusic()||finalHold>0;
    for(const [key,player] of music)if(silent||key!==name)(document.hidden?player.pause():fadeOut(player));
    if(silent)return;
    const player=track(name);
    const fade=fadeFrom?Math.min(1,(now-fadeFrom)/900):1;
    if(fade>=1)fadeFrom=0;else{clearTimeout(fadeTimer);fadeTimer=setTimeout(syncMusic,60);}
    // 대사·대화 창·이야기 영상 동안은 x0.85로 줄인다(멈추지 않음).
    const target=Math.min(1,volume()*.8*TRACK_GAIN[name]*level*fade*(videoOn||videoQuiet||voiceDuck?DUCK:1));
    player.stopAfter=false;
    if(player.paused){setLevel(player,fadeFrom?target:0);player.play().catch(()=>{});}
    glide(player,target,fadeFrom?0:GLIDE_MS);
  }
  function restartFinal(){finalDone=false;const player=music.get('final');if(player){player.pause();player.currentTime=0;}}
  function prepare() { context ||= audioContext(); return !!context; }
  function sync() {
    if(document.hidden||settings().muted||settings().sfxEnabled===false||sfxVolume()<=0)stopEffect();else syncEffectVolume();
    syncMusic();
  }
  function start() {
    started = true;
    if (prepare()) context.resume().then(sync).catch(() => {});
    sync();
  }
  function tone(frequency = 520) {
    effect(frequency>=650?'success':frequency<400?'retry':'click');return;
  }
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('pointerdown',start,{once:true});
  document.addEventListener('keydown',start,{once:true});
  // map-finale.js announces its dialog; the video stays muted and the final theme plays instead.
  // The card set jingle (battle lane) is left to finish: the final theme starts after it.
  document.addEventListener('map-finale',event=>{
    mapFinale=!!event.detail?.open;stopUi();stopStep();
    if(mapFinale){restartFinal();if(battlePlaying()){finalHold=performance.now()+3000;clearTimeout(holdTimer);holdTimer=setTimeout(syncMusic,3010);}else fadeFrom=0;}
    else{finalHold=0;fadeFrom=0;}
    sync();
  });
  window.addEventListener('pagehide',()=>{stopEffect();for(const player of music.values())player.pause();context?.suspend().catch(()=>{});});
  return { start, sync, tone, effect, step, stopStep, effectsAllowed:()=>!settings().muted&&settings().sfxEnabled!==false,effectVolume:sfxVolume, quiet(value){videoQuiet=value;if(value)stopEffect();sync();},
    // 이야기 영상(인트로·파이널)이 열려 있는 동안: 배경음을 대사 아래로 줄이고 효과음은 끈다. 닫으면 0.25초에 걸쳐 다시 올린다.
    video(value){videoOn=!!value;if(value)stopEffect();sync();},
    // 지도에 새 장소가 열릴 때: 잠금 풀림 + 0.12초 뒤 반짝(전투·보상 갈래라 UI 소리에 끊기지 않는다).
    opened(){effect('map-open');setTimeout(()=>effect('map-open-shine'),120);},
    // 엔딩·인증서는 파이널 곡, 나머지 화면은 메인 테마.
    music(name){name=name==='final'?'final':'main';if(name===routeTrack)return;routeTrack=name;if(name==='final')restartFinal();sync();},
    // 캐릭터 대사가 나오는 동안 배경음만 줄인다(효과음은 그대로, 발자국은 ×0.5).
    duck(value){voiceDuck=!!value;if(stepPlayer)setLevel(stepPlayer,stepVolume());sync();} };
}
