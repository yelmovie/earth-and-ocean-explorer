# 푸른행성 조사본부 — 에셋·도구 고지

검토일 2026-11-12. 앱의 설정 > 이미지·소리·저작권 고지에서도 핵심 정보를 볼 수 있다.

## 도구·라이선스 검토
| 대상 | 사용 범위 | 확인 결과 | 남은 확인 |
|---|---|---|---|
| Vite8.3.4 | 개발·정적 빌드 | 설치 패키지 MIT | 의존 라이선스 고지 보존 |
| Three.js0.186.1 | 지구 관찰 패널 | 설치 패키지 MIT | 원저작자 고지 보존 |
| Kenney Interface Sounds | CC0 효과음 9종 | Kenney 공식 배포 ZIP의 License.txt 보존, MP3 변환 | 실제 기기 음량 확인 |
| 과학34 공통 효과음 라이브러리 CC0 17종 (2026-11-17~19) | 지도 악당 audio/map-*.mp3 8종, 성취 카드 audio/card-*.mp3 5종, 발자국 audio/step-*.mp3 2종, 장소 열림 audio/map-open*.mp3 2종 (Freesound·OpenGameArt·Kenney 제작자) | CC0 1.0(원본 페이지 재확인). 아래 「지도 악당 효과음」「성취 카드」「소리 2차 수정」 표. 앱 설정의 「효과음」「지도·카드 효과음」 출처 줄과 같은 내용(2026-11-20) | 실제 기기 음량 확인 |
| 배경음 2곡 (Suno 생성) | audio/bgm/main-theme.mp3 (첫 탭부터 시작·지도·활동 반복), audio/bgm/final-theme.mp3 (엔딩·인증서, 지도 파이널 영상 대화상자) | 2026-11-17 사용자가 Suno로 생성해 제공. 프롬프트는 _shared/music-prompts-10-16.html | 원본은 references/suno 보관. 상업 이용 근거: 생성 당시 Suno Premier 유료 요금제(2026-11-18 사용자 확인) |
| 나눔스퀘어 네오 | 본문·제목·숫자·SVG 글꼴 | 네이버 공식 Regular/Bold/ExtraBold WOFF2, SIL OFL 1.1 원문·출처 동봉 | 새 문구에도 공식 원본 글꼴 사용 |
| 제공된 배경·로고·캐릭터10종 | 기존 프로젝트의 학습·메인·엔딩 그림 | 제공된 생성형AI 이미지로 기록되어 있음 | 최초 생성 계정·상업 이용권 증빙은 제공자 확인 필요 |
| 새 섬·시설5종 | 이 요청에서 생성·적용 | 내장 image_gen 사용, 원본·이력 보존 | 납품 주체의 계정/약관·최종 권리 증빙 확인 |
| Pillow | 전달 포맷 변환·스프라이트 추출 | 설치된 Python 라이브러리, 서비스에 배포하지 않음 | Pillow 배포 라이선스에 따른 도구 사용 |
| Natural Earth | 로컬 육지 경계 | Public Domain | 출처 고지 유지 |

제공 이미지의 최초 생성 계정·사용권 증빙은 납품 주체의 확인이 필요하다. 이미지 생성 이력은 `docs/IMAGE-GENERATION.md`, 운영 배포와 최종 검증은 `docs/reviews/RELEASE-REVIEW-20261111.md`에 기록한다.

## 이미지
- 기존 PNG: logo, terrace, ending, tide, home, observatory, characters, mudflat, coast, lab. 원본을 보존하고 동일 크기 WebP를 실행 화면에서 사용한다.
- expedition-map.webp: 2026-10-22 내장 image_gen 생성 섬, 원본 expedition-map.png는 `assets/source-png/`에 보존하며 배포에서 제외한다. 학습용 가상 탐사 지도다.
- facility-1~5.webp: 새 생성 시설 시트에서 분리한 관측소·실험실·해안 초소·수위 관측탑·생태 시설. 원본 references/generated/facilities-atlas.png, sourceCrop과 pivot은 public/assets/facilities-manifest.json.
- 지도 부리와 홈·이야기·최종 미션·엔딩의 부리/짱이: 2026-10-28 내장 image_gen으로 개별 생성한 투명 일러스트. 기존 캐릭터 시트를 정체성 참고로 사용했다.
- 게·짱뚱어·갈대 관찰 그림: 2026-10-28 내장 image_gen 생성. 실제 사진이나 종 동정 자료가 아닌 학습용 관찰 일러스트다. UI·수치와 연동되는 과학 도해는 프로젝트 자체 CSS/SVG/Canvas다.
- `illustrations/challenge-*.webp` 9장(대기·섬·염전·해안 재료·해안 안전길·새 절벽·밀물 안전·갯벌 보호·갯벌 생물): 2026-11-16 Codex 내장 이미지 도구(GPT 이미지)로 생성한 텍스트 없는 학습용 장면 그림이다. 기존 해안·갯벌 그림을 화풍 참고로 붙였고, 원본 PNG는 `assets/generated/20261116/`에 보존하며 배포에서 제외한다. 실제 장소 사진이 아니며 생성 계정과 납품 시 이용 조건은 최종 권리 검토 대상이다.
- `illustrations/tide-rock·tide-pole·tide-boat·lab-beaker·lab-hotplate·lab-salt.webp`와 `challenge-earth-layers.webp`: 2026-11-17 Codex 내장 이미지 도구(GPT 이미지)로 생성했다. 예전에 SVG·CSS 도형으로 그리던 바위·관측 기둥·배·비커·가열판·소금 결정을 투명 배경 그림으로 바꿨다. 물 높이·눈금·물의 양처럼 학습 판단에 쓰는 값은 계속 코드로 그린다. 원본 PNG는 `assets/generated/20261117/`에 보존하며 배포에서 제외한다. 생성 계정과 납품 시 이용 조건은 최종 권리 검토 대상이다.
- `illustrations/run-stage/*.webp`(3D 탐사길 걷기의 원경, 갯벌·데크 소품, 바닥 무늬, 부리·모아 동작 띠): 2026-11-17 Codex 내장 이미지 도구(GPT 이미지)로 생성한 텍스트 없는 학습용 그림이다. 원본은 `assets/generated/20261117-run-stage/`, 프롬프트는 `docs/IMAGE-PROMPTS-20261117-run-stage.json`, 크기·해시는 `illustrations/run-stage/manifest.json`에 있다. 물 높이·눈금·시계·물때 안내판 막대는 그림이 아니라 코드로 그린다.
- `illustrations/run-stage/stones.webp`(3D 탐사길의 낮은 돌 무늬): 2026-12-25 같은 도구로 생성한 텍스트 없는 학습용 그림이다. 원본은 `assets/generated/20261225-walk4/stones.png`, 프롬프트는 `docs/IMAGE-PROMPTS-20261225-walk4.json`.
- `home-deck.jpg`는 2026-10-29 Canva 이미지 생성(generate-image)으로 만든 바닷가 연구소 데크 타이틀 배경(1920×1080)이다. 원본은 `assets/generated/20261029/home-seaside-deck.jpg`에 보존한다. 납품 전 Canva 계정의 AI 생성물 이용 조건을 확인한다.
- `illustrations/evidence-1~5.webp`(최종 보고서 카드와 증거 연결의 기록 그림: 지구 홀로그램, 같은 양의 물이 담긴 비커 두 개, 네 지형이 보이는 해안, 물이 낮을 때·높을 때의 같은 해안, 갯벌의 게·짱뚱어·갈대): 2026-12-09 Codex 내장 이미지 도구(GPT 이미지)로 생성한 텍스트 없는 세로 2:3 학습용 그림이다. 기존 실험실·해안·갯벌 배경을 그림체 참고로 붙였다. 원본(1024×1536 PNG)과 프롬프트는 `assets/generated/report-cards-20261209/`.
- 장면은 현장 사진이 아닌 학습용 재현이다. 위치·날씨·크기·생물의 공간 배치는 과학 사실의 증거로 삼지 않는다.

## 교육 내용·지리 출처
| 범위 | 자료 |
|---|---|
| 교육과정 | 교육부 2022 개정 과학과 교육과정 / 경기도교육청 공개 부록2, [4과06-01~03]. goe.go.kr/resource/old/BBSMSTR_000000030136/BBS_202411110127574203.pdf |
| 지표 면적 | NOAA Ocean Service, oceanservice.noaa.gov. 학생 화면은 바다가 더 넓다는 정성 비교로 표현. |
| 육지 경계 | Natural Earth 1:110m land GeoJSON, naturalearthdata.com, Public Domain. public/assets/land.geojson에 포함. |
| 해안·실험·갯벌 | 위 성취기준의 탐구 활동과 기존 프로젝트 설계를 바탕으로 직접 구성. 실제 조석 예보나 위치 안내가 아님. |

## 저작권 안내
기획·제작: 옐샘 & ⓒ 아이스크림미디어

앱 화면 캡처·자체 제작 일러스트·자체 제작 음원은 무단 복제·재배포·전용·상업적 이용을 금지한다. 실제 제공 플랫폼의 이용 조건은 그 플랫폼 약관을 따른다.

외부 공개 자료·효과음·폰트의 저작권은 각 원저작자와 소장 기관에 있으며 각 자료의 공개 라이선스와 이용 조건을 따른다. 외부 자료에 프로젝트의 독점 권리를 주장하지 않는다.


## 이번 개선의 추가 에셋 (2026-10-22)
- 동행 캐릭터 모아의 이전 그림과 생성 기록은 `assets/moa-original.png`, `docs/EXPERIENCE-20261022.md`에 보존한다.
- 개념 영상 5종은 2026-11-09에 HyperFrames 자체 도해로 교체했다. 1920×1080 원본을 각 15초 / 1280×720 / 30fps로 변환했으며 효과음을 포함한 MP4·WebM와 정지 그림 WebP를 제공한다. 장면·자막 시점은 `src/concept-data.js`, 소스와 검증은 `films/earth-sea-concepts/`에 있다.
- 효과음: https://kenney.nl/assets/interface-sounds · Kenney · CC0 1.0. 원본 `License.txt`를 `public/assets/audio/Kenney-License.txt`에 보존. 원래 파일명과 사용처는 `sources.json`. MP3 변환과 음량 정규화 수행.
- 현재 글꼴은 네이버 나눔스퀘어 네오 공식 원본 WOFF2다. `public/assets/fonts/SOURCE.md`에 출처가 있으며 `NanumSquareNeo-OFL.txt`에 SIL OFL 1.1 전문을 보존한다. BluePlanetDisplay/BluePlanetBody는 이전 부분집합 글꼴의 이름이다. 이전 Jua·Pretendard 파생 파일과 라이선스는 과거 영상 재현 자료로 남아 있다.

## 2026-11-08 밀물·썰물 관측 배경
- `tide-foreshore.webp`는 내장 OpenAI `image_gen`으로 생성한 텍스트 없는 마른 해안 배경 1장이다. 원본은 `assets/generated/20261108/tide-foreshore-original.png`, 제작 기록은 `public/assets/tide-foreshore-manifest.json`에 있다.
- 수면·물 높이·기둥·바위·배와 라벨은 기존 SVG로 그려 고정 배경과 함께 표시한다. 학습용 관측 모형이며 생성 계정과 납품 시 이용 조건은 최종 권리 검토 대상이다.

## 캐릭터 목소리 (2026-11-18 통일)
- 화면에서 나오는 모든 캐릭터 대사는 ElevenLabs(eleven_v4, 유료 요금제 상업 이용 가능) AI 합성 음성 `public/assets/audio/voices/el-<대사 id>.mp3`. 캐릭터마다 목소리 하나: 부리 Jusen, 짱이 Bee, 모아 Taek, 게 선율 v1, 이야기 내레이터 Mina, 물때 교란 부표 Harry. 실제 사람 목소리를 흉내 내지 않음.
- 대사 원문·voiceId·generationId·받아쓰기 검수·LUFS·SHA-256은 `docs/VOICE-FILL-20261118.json`(이번 추가·교체)과 `docs/NPC-DIALOGUE-20261112.json`(이전 ElevenLabs 대사).
- 아래 2026-11-10 Qwen3-TTS 파일(`<대사 id>.mp3`)은 앱에서 더 이상 재생하지 않음(파일만 남아 있음).

## 캐릭터 목소리 (2026-11-10)
- 부리·짱이·모아·게·이야기 내레이터 대사 39개: 모모(로컬) Qwen3-TTS 프리셋 목소리로 생성한 AI 합성 음성 · Apache-2.0. 실제 사람 목소리를 쓰지 않음.
- 실행 파일 `public/assets/audio/voices/<대사 id>.mp3`(모노 44.1kHz 96kbps, 약 -16 LUFS). 대사 원문·목소리·길이·SHA-256은 `docs/VOICE-PROVENANCE-20261110.json`.
- 이전 환영 음성 `npc-welcome.m4a`(기본 F1 목소리)는 부리 목소리 `welcome.mp3`로 바꾸고 삭제함.

## 공개 배포와 고지 사본

운영 주소는 [푸른행성 조사본부](https://yelmovie.github.io/earth-and-ocean-explorer/)다. 저장소의 `assets/CREDITS.md`와 배포용 `public/assets/CREDITS.md`는 같은 내용을 유지한다. 공개 배포에서는 `assets/CREDITS.md`로 제공한다.

## 2026-11-12 해안과 증발 결과 관찰 그림

- 내장 OpenAI image_gen으로 해안 4종과 그릇 바닥 2종을 개별 생성했다. 원본은 외장 SSD 프로젝트의 assets/generated/20261112/에 보존했다.
- coast-cave·coast-arch·coast-cliff·coast-sand는 960×720 WebP다. residue-salt·residue-clear는 640×640 투명 WebP다. SHA-256, 크기, 바이트 수와 알파 범위는 public/assets/illustrations/manifest.json에 기록했다.
- 해안은 학습용 재현 그림이다. 동굴과 아치의 비교는 표시한 예시의 관찰 특징을 다룬다. 그릇 그림은 이번 가열 실험의 결과를 확대한 예시이며 실제 성분·염분을 정량 측정한 자료가 아니다.
- 새 해안 사진은 photoVersion 2 기록에서 사용한다. 이전 핀 좌표가 있는 기록은 기존 사진을 표시한다.
- 생성 플랫폼과 납품 계정의 이용 조건·권리 증빙은 납품 주체가 확인한다. 제작 범위와 프롬프트 요지는 docs/IMAGE-GENERATION.md에 기록했다.

## 2026-11-17 지도 악당 효과음

지도 악당 조우의 공격·타격·퇴장·등장·접촉·격퇴 효과음 8개. 과학34 공통 효과음 라이브러리(`_shared/sfx-library-20261117`, 라이선스 재확인된 CC0 파일만)에서 골라 `public/assets/audio/map-*.mp3`로 복사했다. 라이브러리 처리: 앞뒤 무음 제거·짧은 페이드·음량 정규화·모노 44.1 kHz MP3. `map-hit-3.mp3`만 이 프로젝트에서 앞쪽 0.12초를 더 잘라 명중 순간에 소리가 바로 나게 했다.

| 파일 | 쓰임 | 원본 | 만든 사람 | 라이선스 | 출처 |
|---|---|---|---|---|---|
| map-swing.mp3 | 공격 시작(휙) | SWOSH-01 44.1kHz.flac | qubodup | CC0 1.0 | https://freesound.org/people/qubodup/sounds/59988 |
| map-hit-1.mp3 | 1타 명중(퐁) | bubble low.wav | pinto0lucas | CC0 1.0 | https://freesound.org/people/pinto0lucas/sounds/422811 |
| map-hit-2.mp3 | 2타 명중(첨벙) | splash_09 | rubberduck | CC0 1.0 | https://opengameart.org/content/40-cc0-water-splash-slime-sfx |
| map-hit-3.mp3 | 3타 명중(풍덩) | Tiny Splash | dslrguide | CC0 1.0 | https://freesound.org/people/dslrguide/sounds/321490 |
| map-exit.mp3 | 악당 퇴장(보글보글 가라앉음) | bubbles-03.aif | kijjaz | CC0 1.0 | https://freesound.org/people/kijjaz/sounds/16738 |
| map-appear.mp3 | 악당 등장(뽁, 방문마다 악당별 한 번) | Mouth Pop 1 | michorvath | CC0 1.0 | https://freesound.org/people/michorvath/sounds/269501 |
| map-bump.mp3 | 아군 접촉(첨벙) | water splash 2.wav | VacekH | CC0 1.0 | https://freesound.org/people/VacekH/sounds/189499 |
| map-victory.mp3 | 다섯 악당 모두 격퇴(파이널 창이 열리기 전에 끝남). 2026-11-18부터 마지막 악당은 성취 카드의 컬렉션 완성 징글(`card-complete.mp3`)이 대신하고, 카드가 뜨지 않을 때만 난다 | WinBrass.wav | Fupicat | CC0 1.0 | https://freesound.org/people/Fupicat/sounds/521639 |

## 2026-11-18 성취 카드

지도 악당(물때 교란 부표)을 세 번 맞혀 물리치면 받는 성취 카드 5장의 그림과 소리.

- 그림 `reward-cards/card-{1..5}-{1..5}.webp`(640×960), `reward-cards/thumb-{1..5}-{1..5}.webp`(96×144): 2026-11-18 ChatGPT 앱의 Codex 내장 이미지 도구(GPT 이미지)로 이 프로젝트를 위해 생성했다. 부리(`illustrations/buri.webp`, `dialogue/buri.webp`)·모아(`moa.webp`, `dialogue/moa.webp`)와 각 장의 배경 그림을 화풍 참고로 붙였다. 글자 없이 생성했고 테두리·별·이름은 코드(`src/reward-cards.js`, `src/reward-cards.css`)로 올린다. 원본 PNG는 `_scratch/reward-cards-20261118/gen/10/`에 있다. 학습용 장면 그림이며 과학 사실의 증거로 쓰지 않는다.
- 소리: 과학34 공통 효과음 라이브러리(`_shared/sfx-library-20261117/`)에서 이름만 바꿔 복사했다(가공은 라이브러리에서 한 무음 제거·음량 정규화뿐). 모두 CC0 1.0이며 라이브러리 작성 때(2026-11-17) 원본 페이지에서 라이선스를 다시 확인했다.

| 파일 | 쓰는 곳 | 라이브러리 파일 | 원본 제목 · 제작자 | 원본 페이지 |
|---|---|---|---|---|
| audio/card-whoosh.mp3 | 카드가 날아올 때·보관함 칸으로 날아갈 때(휙) | `sfx/wind-whoosh-03.mp3` | Slow Swosh 40 · qubodup | https://freesound.org/people/qubodup/sounds/60027 |
| audio/card-reveal.mp3 | 카드 공개(브론즈·실버·골드, 반짝) | `sfx/reward-01.mp3` | Fantasy_ui_Button_3.wav · ZenithInfinitiveStudios | https://freesound.org/people/ZenithInfinitiveStudios/sounds/376745 |
| audio/card-epic.mp3 | 카드 공개(홀로·레전드, 긴 징글) | `sfx/reward-03.mp3` | Achievement Happy Beeps Jingle · CogFireStudios | https://freesound.org/people/CogFireStudios/sounds/619838 |
| audio/card-slot.mp3 | 카드가 보관함 칸에 들어갈 때(톡) | `sfx/pickup-01.mp3` | item-pickup-v1.wav · DeltaCode | https://freesound.org/people/DeltaCode/sounds/678384 |
| audio/card-complete.mp3 | 다섯 장을 모두 모았을 때(마지막 악당의 「전부 퇴치」 축하음. 지도 파이널 창이 열려도 끝까지 나고, 파이널 곡은 이 소리가 끝난 뒤 들어온다) | `sfx/victory-jingle-01.mp3` | Game Success Fanfare Short · el_boss | https://freesound.org/people/el_boss/sounds/677858 |

## 2026-11-19 지도 발자국·장소 열림 소리

소리 2차 수정(`_shared/AUDIO-FIX2-BRIEF-20261119.md`)에서 과학34 공통 효과음 라이브러리(`_shared/sfx-library-20261117/`)의 CC0 파일을 이름만 바꿔 복사했다(가공은 라이브러리의 무음 제거·음량 정규화뿐). 라이브러리 작성 때(2026-11-17) 원본 페이지에서 라이선스를 다시 확인했다.

| 파일 | 쓰는 곳 | 라이브러리 파일 | 원본 제목 · 제작자 | 라이선스 | 원본 페이지 |
|---|---|---|---|---|---|
| audio/step-1.mp3 | 지도·갯벌 탐사길 발자국(번갈아) | `sfx/step-01.mp3` | Footstep on Stone · sgossner | CC0 1.0 | https://freesound.org/people/sgossner/sounds/197778 |
| audio/step-2.mp3 | 지도·갯벌 탐사길 발자국(번갈아) | `sfx/step-02.mp3` | concrete footstep 4 · Yoyodaman234 | CC0 1.0 | https://freesound.org/people/Yoyodaman234/sounds/166506 |
| audio/map-open.mp3 | 지도에 새 장소가 처음 열릴 때(잠금 풀림) | `sfx/open-01.mp3` | maximize_008 · Kenney(Interface Sounds 1.0) | CC0 1.0 | https://kenney.nl/assets/interface-sounds |
| audio/map-open-shine.mp3 | 장소 열림 0.12초 뒤 반짝(작은 종소리) | `sfx/twinkle-03.mp3` | Fantasy_ui_Button_2.wav · ZenithInfinitiveStudios | CC0 1.0 | https://freesound.org/people/ZenithInfinitiveStudios/sounds/376746 |

## 인증서 테두리 · 2026-11-22

- `public/assets/certificate-frame-20261122.webp`: Codex 기본 imagegen(GPT 이미지), 1회 생성. 부리·파도·조개·갯벌 게·등대·지구본 수채 테두리, 글자는 앱에서 따로 표시합니다. 원본 `assets/source-png/certificate-20261122.png`, 프롬프트 `assets/source-png/PROMPT-10.txt`. 1800×1273, 207,582 bytes.

## 지구 관찰 · 2026-11-25

- `models/earth-globe.glb`의 지표 색은 NASA Earth Observatory의 [Blue Marble: Next Generation with Topography and Bathymetry](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/)를 사용했다. 사용자가 제공한 Meshy 지구본의 표면을 바탕으로 닫힌 메시를 만들고 지도 좌표를 맞췄다.
- `illustrations/earth-observation-scenes.webp`는 Codex 기본 이미지 도구로 만든 관찰 그림 6장이다. 지점들의 육지와 바다 모습을 설명하는 학습 그림이다.

## 지도 조사선·물때·표본 앨범 · 2026-11-30

- 그림 `map-ui/*.webp` 30개(조사선 2, 물때 다이얼 4, 갯벌 밀물·썰물 2, 도구 메달 6, 배지 4, 항로 소품 6, 표본 앨범 1, 축하 장식 4, 이름판 1): 2026-11-30 ChatGPT 앱의 Codex 내장 이미지 도구(GPT 이미지)로 이 프로젝트를 위해 생성했다. 지도(`expedition-map.webp`)·부리(`illustrations/buri.webp`)·모아(`moa.webp`)를 화풍 참고로 붙였고, 갯벌 밀물·썰물은 지도의 왼쪽 아래 조각을 같은 구도로 다시 그린 것이다. 글자 없이 생성했고 이름·문구는 코드로 올린다. 원본 PNG는 `assets/generated/20261130/`(Git 제외), 프롬프트는 `docs/IMAGE-PROMPTS-20261130-map-ui.sh`, 가공은 `scripts/prepare-map-ui.mjs`. 학습용 장면 그림이며 실제 장소의 지형·물때 자료가 아니다.
- 물때 다이얼과 갯벌 물결은 `data.js`의 학습용 관측 모형(한 칸 2시간)을 그대로 따르는 지도 연출이며, 실제 장소의 물때 자료가 아니다.

| 파일 | 쓰임 | 원본(과학34 공통 효과음 라이브러리) | 제목 · 제작자 | 라이선스 | 출처 |
|---|---|---|---|---|---|
| audio/boat-splash.mp3 | 조사선에 타고 내릴 때(찰랑) | `sfx/water-splash-04.mp3` | Water drop / Splash · bxyorna | CC0 1.0 | https://freesound.org/people/bxyorna/sounds/410335 |

## 세부 활동 고도화 · 2026-12-01

- 그림 `illustrations/trace-crab.webp`·`trace-skipper.webp`·`trace-reed.webp`(5장 관찰에서 가까이 본 흔적 3장, 800×800): 2026-12-01 ChatGPT 앱의 Codex 내장 이미지 도구(GPT 이미지)로 이 프로젝트를 위해 생성했다. 기존 `illustrations/challenge-mudflat-life.webp`를 참고 그림으로 붙여 그림체를 맞췄고, 글자는 넣지 않았다. 원본 PNG는 `assets/generated/20261201/`(Git 제외), 프롬프트는 `docs/ACTIVITY-POLISH-20261201.md`에 있다.
- 그림 `illustrations/part-claw.webp`·`part-eyes.webp`·`part-roots.webp`(5장 도전 「생김새가 하는 일」에서 가까이 본 게의 집게발·짱뚱어의 솟은 눈·갈대의 뿌리, 긴 변 640)와 `illustrations/challenge-poster.webp`(5장 적용 「보호 안내판 만들기」의 안내판 그림, 1200×800): 2026-12-10 ChatGPT 앱의 Codex 내장 이미지 도구(GPT 이미지)로 이 프로젝트를 위해 생성했다. 기존 `illustrations/crab.webp`·`skipper.webp`·`reed.webp`와 `mudflat.webp`를 참고 그림으로 붙여 그림체를 맞췄고, 글자는 넣지 않았다. 세 부분 그림은 투명 배경 가장자리의 색 찌꺼기를 걷어 내고 여백을 잘랐다. 원본 PNG는 `assets/generated/20261210/`(Git 제외), 프롬프트는 `HANDOFF.md`의 2026-12-10 항목에 있다.
- 1장 적용 2의 「친구가 고른 세 곳」 지도는 새 그림 없이 기존 `illustrations/area-world-map.webp`와 `map-ui/badge-pin.webp`를 겹쳐 쓴다. 3장 사진 핀도 `map-ui/badge-pin.webp`다.
- 목소리 13줄(`audio/voices/el-hint-1a`·`el-hint-1b`·`el-hint-3a`·`el-hint-5a`·`el-clue-tide-safety`·`el-clue-sample-new`·`el-clue-residue-look`·`el-clue-coast-claim`·`el-clue-water-scenes`·`el-clue-outgoing-proof`·`el-clue-life-match`·`el-clue-new-friend`·`el-clue-poster-build`): 화면 글이 바뀌어 같은 모아 목소리(ElevenLabs 목소리 ID `rCm09Tf1yMYbOyCRLDyB` Taek, `eleven_v4`, 연기 지시 `[warm]` — 기존 모아 줄과 같은 값)로 2026-12-01 다시 녹음했다. 줄별 글·요청 번호·받아쓰기·해시는 `docs/VOICE-FILL-20261118.json`에 있다. AI 생성 음성이다.
- 효과음 7개: 과학34 공통 효과음 라이브러리(`_shared/sfx-library-20261117/`)의 CC0 파일을 이름만 바꿔 복사했다(가공 없음).

| 파일 | 쓰임 | 원본(과학34 공통 효과음 라이브러리) | 제목 · 제작자 | 라이선스 | 출처 |
|---|---|---|---|---|---|
| audio/paint.mp3 | 칸 칠하기(뽁) | `sfx/pickup-02.mp3` | Item or Material Pickup Pop 1 of 3 · el_boss | CC0 1.0 | https://freesound.org/people/el_boss/sounds/665183 |
| audio/pickup.mp3 | 카드 집기 | `sfx/pickup-01.mp3` | item-pickup-v1.wav · DeltaCode | CC0 1.0 | https://freesound.org/people/DeltaCode/sounds/678384 |
| audio/boil.mp3 | 가열 시작(보글보글) | `sfx/bubble-01.mp3` | bubbles-03.aif · kijjaz | CC0 1.0 | https://freesound.org/people/kijjaz/sounds/16738 |
| audio/reveal.mp3 | 결과 드러남(가열 끝·흔적의 주인) | `sfx/twinkle-02.mp3` | anime.wav · 1urker | CC0 1.0 | https://freesound.org/people/1urker/sounds/457306 |
| audio/water.mp3 | 물 높이 기록 저장(물방울) | `sfx/water-splash-02.mp3` | water splash 2.wav · VacekH | CC0 1.0 | https://freesound.org/people/VacekH/sounds/189499 |
| audio/page.mp3 | 기록·더 알아보기 열기(종이 넘김) | `sfx/page-01.mp3` | paper flip 1.wav · gynation | CC0 1.0 | https://freesound.org/people/gynation/sounds/82377 |
| audio/ding.mp3 | 관찰·비교 단계 마침(작은 종) | `sfx/bell-ding-03.mp3` | sqeeeek_bell_ting1.wav · sqeeeek | CC0 1.0 | https://freesound.org/people/sqeeeek/sounds/237106 |
