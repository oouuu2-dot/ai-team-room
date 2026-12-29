# 🪐 유닉(@unic.130) 유로파·금성 v2 실사 영상 — 제작·검증·배포 보고

작성: 2026-12-29 · 작업 폴더 `work/unic130_v2_1229/` (기존 `work/unic130_new2_1228/` 보존)
브리프: `handoffs/🪐-유닉-유로파-금성-v2-실사-영상-렌더/plan.md` (셋톡 `#899` 대본 · `#900` 클로드 수정 판정)

## 1. 결과 요약 (완료)

| 항목 | 편 A · 유로파 | 편 B · 금성 |
|---|---|---|
| 파일 | `epA_europa_v2_kr.mp4` | `epB_venus_v2_kr.mp4` |
| 해상도·fps | 1080×1920 · 30fps | 1080×1920 · 30fps |
| 코덱 | H.264 High L4.0 yuv420p +faststart (crf 14) | 동일 |
| 길이·프레임 | **19.000s · 570프레임** | **19.000s · 570프레임** |
| 크기 | 19,768,693 B | 11,478,887 B |
| MD5 | `8094937be0fecb740ccd66f1dc016a8e` | `704d46ea0fc83cd39354ac718f95680e` |
| 오디오 | AAC LC 48kHz stereo 163.8k · **-15.0 LUFS** · TP **-3.3 dBFS** | AAC LC 48kHz stereo 162.7k · **-15.0 LUFS** · TP **-3.2 dBFS** |
| 디코드 검증 | rc 0 · 오류 0 | rc 0 · 오류 0 |

- 자막 6구간 전부 **#900 수정 반영 대본과 문자열 완전 일치**(프로그램 대조 `all match: True`). 줄바꿈만 화면용 분할, 토씨·따옴표·`vs` 모두 그대로.
- 화면: 순검정 `#000000`(유닉 TOP 공식) + 상단 중앙 명조체 자막(Noto Serif CJK KR Regular, 흰색 + 앰버 `#FBC440` 강조) + 중앙 실사 밴드 1080×720 @ y=626~1346. 자막 블록 y 279~605(상단 UI 여백 250 아래·밴드 위), 하단 1346~1920 비움(릴스 하단 UI 안전).
- **13개 세그먼트 전부 NASA 공개 "움직이는 영상 클립"** — 정지 사진에 줌/팬(Ken Burns)을 준 컷 **0건**. 우리가 임의 줌·팬을 넣은 컷도 0건(원본 영상 클립을 3:2 크롭만 함).
- 라벨·로고 **블러 0**(상표·기관 로고 블러 금지 지침 준수). 원본에 자막·라벨이 있던 구간은 아예 잘라 사용하지 않음(예: SVS 13163 `EUROPA` 라벨 8~14s·`OVER 2,000 TONS` 63~67s, 13339 `VENUS` 타이틀 122s~).
- 오디오: 외부 음원 0건 — `make_audio.py` 자체 합성(저음 드론 55Hz/49Hz + 저역 노이즈 + 컷 스웰). 라이선스 100% 안전.
- 외부 게시·예약·셋톡/앱 채팅 **0건** (파일·링크·검증 결과만 보고).

## 2. 대본 → 세그먼트 구성 (토씨 그대로)

### 편 A · 유로파 — `epA_europa_v2_kr.mp4`

| 구간 | 화면 자막(대본 원문) | 원본 클립 (in–out) | 크롭(원본 px) |
|---|---|---|---|
| 0.0–2.0s | `목성 옆 이 하얀 달, 땅 아래에 뭐가 숨어 있을까?` (3줄) | SVS 13163 Water Vapor Plumes on Europa — 목성+유로파 초승달 (0.4–2.4s) | 1620×1080 @x100 |
| 2.0–6.0s | `겉은 영하 160도 아래, 단단한 얼음 껍데기뿐인데` (2줄) | Europa Clipper Mission Animation `Shot-011B` 4K — 표면 비행 (11.0–15.0s) | 3240×2160 @x300 |
| 6.0–11.0s | `붉은 균열은 얼음 밑 물이 밀려 올라온 자국으로 봐요` (2줄) | `Shot-011B` 4K — 붉은 균열(lineae) 표면 비행 (15.5–20.5s) | 3240×2160 @x300 |
| 11.0–15.0s | `지구 바다의 2배 넘는 액체 바다가 얼음 밑에 통째로 숨어 있음` (3줄) | SVS 13163 — 내부 단면 → 얼음 밑 파란 바다 (18.4–22.4s) | 1620×1080 @x150 |
| 15.0–17.0s | `사실은 태양계에서 '외계 생명체 1순위'로 꼽히는 얼음 달` (3줄) | SVS 13163 — 목성 앞 유로파 (16.0–18.0s) | 1620×1080 @x270 |
| 17.0–19.0s | `여기 잠수함 보내면 뭐가 나올 것 같아?` (2줄) | SVS 13163 — 유로파 간헐천 + 목성 (75.0–77.0s) | 1620×1080 @x150 |

### 편 B · 금성 — `epB_venus_v2_kr.mp4`

| 구간 | 화면 자막(대본 원문) | 원본 클립 (in–out) | 크롭(원본 px) |
|---|---|---|---|
| 0.0–2.0s | `태양에서 두 번째인데, 왜 제일 가까운 수성보다 더 뜨거울까?` (3줄) | SVS 13640 Venus in a Minute — 태양 + 행성 transit 줌아웃 (62.2–64.2s) | 1080×720 @x180 |
| 2.0–6.0s | `밤낮없이 460도, 납이 물처럼 녹는 지옥 같은 온도` (2줄) | SVS 20308 Evolution of Venus 4K — 용암 화산 지표 (24.0–28.0s) | 3240×2160 @x902 |
| 6.0–11.0s | `하늘을 덮은 두꺼운 이산화탄소 공기가 열기를 한 번 들어가면 못 빠져나가게 가둠` (4줄) | SVS 13339 The Mysterious Planet — 두꺼운 구름 덮개 → 행성 (105.0–110.0s) | 1620×1080 @x150 |
| 11.0–15.0s | `실제로 구 소련 탐사선도 착륙 후 약 2시간 만에 열과 압력을 못 버티고 멈췄어요` (4줄) | SVS 13640 — 금성 화산 폭발 → 칼데라 지표 (33.5–37.5s) | 1080×720 @x100 |
| 15.0–17.0s | `사실 금성에도 아주 옛날엔 바다가 있었을지 모른다는 연구가 있어요` (3줄) | SVS 20308 4K — 초기 금성의 바다·화산 (0.0–2.0s) | 3240×2160 @x902 |
| 17.0–17.8s | `지구 다음 이사 갈 행성, 금성 vs 화성?` (2줄) | SVS 3728 Magellan: Venus False-Color Terrain — 금성 레이더 구체 회전 (9.0–9.8s) | 1620×1080 @x150 |
| 17.8–19.0s | (같은 자막) | SVS 30338 Rotating Mars — 화성 구체 회전 (30.0–31.2s) | 1010×673 @(563,204) |

## 3. 검증 (실측)

### 3.1 ffprobe / ebur128 / 디코드
- `verify/verify_summary.json` 참조.
- 두 편 모두: 1080×1920 · r_frame_rate 30/1 · avg 30/1 · H.264 High level 40 · yuv420p · 570 프레임 · 19.000s · AAC 48000Hz stereo 19.000s.
- ebur128(peak=true): A `I=-15.0 LUFS / LRA 5.4 / Peak -3.3 dBFS`, B `I=-15.0 LUFS / LRA 6.6 / Peak -3.2 dBFS` → 목표(-14~-16 LUFS, TP ≤ -1.0) 충족.
- 전체 디코드 `ffmpeg -f null`: rc 0, stderr 빈 문자열.

### 3.2 실제 움직임 (프레임 간 차분)
- 방법: 최종 영상에서 160×90 그레이스케일로 30fps 추출 후 연속 프레임 평균 절대차(0~255). **캔버스 전체 기준**(밴드가 캔버스 높이의 37.5%라 밴드 자체의 움직임은 이 값의 약 2.7배).
- 참고: 이전 v1(정지사진 Ken Burns) 밴드 기준 30fps 차분 ≈ **2.27** (밴드만 320px 폭 측정).

| 세그먼트 | 전체 프레임 차분 mean (min~max) | 밴드 기준 참고값(320px, 30fps) |
|---|---:|---:|
| A1 유로파 훅 (0–2s) | 0.426 (0.178~1.86) | 1.33 |
| A2 얼음 껍데기 (2–6s) | 2.186 (1.947~2.423) | 16.09 |
| A3 붉은 균열 (6–11s) | 2.488 (2.269~2.595) | 17.38 |
| A4 액체 바다 (11–15s) | 1.112 (0.01~3.40) | 4.76 |
| A5 얼음 달 (15–17s) | 0.516 (0.312~2.14) | 2.47 |
| A6 잠수함 (17–19s) | 0.452 (0.323~0.55) | 1.95 |
| B1 금성 훅 (0–2s) | 0.855 (0.557~1.89) | 2.71 |
| B2 460도 (2–6s) | 0.287 (0.018~1.00) | 0.83 |
| B3 CO₂ 공기 (6–11s) | 0.930 (0.228~4.82) | 2.56 |
| B4 베네라 (11–15s) | 0.836 (0.044~25.0) | 2.55 |
| B5 옛 바다 (15–17s) | 0.327 (0.12~1.21) | 1.34 |
| B6a 금성 구체 (17.0–17.8s) | 0.266 | 1.81 |
| B6b 화성 구체 (17.8–19.0s) | 0.088 | 0.26 |

- 모든 세그먼트가 0이 아닌 지속적 프레임 변화(원본 자체가 영상) — 정지 프레임 컷 0.
- `max` 스파이크는 2.0 / 6.0 / 11.0 / 15.0 / 17.0 / 17.8s 컷(자막 전환)에서 의도적으로 발생.
- 경계 프레임(컷 전/후 프레임 59/60, 179/180, 329/330, 449/450, 509/510, 533/534) 낙하 없음 · 첫 프레임 검정 없음(`setpts=PTS-STARTPTS` 적용 후 확인, epB frame0 밝기 104.4).

### 3.3 컷 시트·자막 가림 확인
- `epA_v2_contact.jpg`, `epB_v2_contact.jpg` (12컷, 0.5~18.8s).
- 자막은 항상 밴드 위 검정 영역(별도 레이아웃)에만 있어 피사체·UI를 가리지 않음. 컨택트 시트로 13개 컷 전부 육안 확인.
- 사용 구간 원본에 타인 자막·워터마크·로고 없음 확인(후보 프레임 시트로 확인, 회피 구간은 `sources_manifest_v2.json` caveat에 기록).

### 3.4 대본 정합성
- `segments_v2.py` 자막 줄을 공백으로 이어 붙인 문자열 == 브리프 대본 문자열 (6/6편 각각, `all match: True`).
- 수정 반영 확인: A2 `영하 160도 아래` ✓ / A3 `붉은 균열은 … 자국으로 봐요` ✓ / A5 `얼음 달` ✓ / B2 `밤낮없이 460도` ✓ / B3 `두꺼운 이산화탄소 공기` ✓ / B4 `착륙 후 약 2시간 만에 … 멈췄어요` ✓ / B5 지구 미래 문장 제거 ✓.

## 4. 출처·라이선스 (전체 표: `sources_manifest_v2.json`)

| 원본 파일 | 출처 | 라이선스 | 사용 클립 |
|---|---|---|---|
| `13163_WaterVaporEuropa.mp4` | SVS #13163 Water Vapor Plumes on Europa — https://svs.gsfc.nasa.gov/13163/ | NASA PD (NASA Media Usage Guidelines) | A1 0.4–2.4 · A4 18.4–22.4 · A5 16.0–18.0 · A6 75.0–77.0 |
| `Shot-011B.mp4` | Europa Clipper Mission Animation: Europa Flyby (`Shot-011B_v008`) — science.nasa.gov | NASA/JPL-Caltech, NASA PD | A2 11.0–15.0 · A3 15.5–20.5 |
| `VenusEvo_4k.mp4` | SVS #20308 Evolution of Venus Animations (4K 21:9) — https://svs.gsfc.nasa.gov/20308/ | NASA PD | B2 24.0–28.0 · B5 0.0–2.0 |
| `viam_13640.mp4` | SVS #13640 Venus in a Minute (facebook_720) — https://svs.gsfc.nasa.gov/13640/ | NASA PD | B1 62.2–64.2 · B4 33.5–37.5 |
| `mysterious_13339.mp4` | SVS #13339 The Mysterious Planet — https://svs.gsfc.nasa.gov/13339/ | NASA PD | B3 105.0–110.0 |
| `venus_topo_1080p30.mp4` | SVS #3728 Magellan: Venus False-Color Terrain | NASA PD | B6a 9.0–9.8 |
| `rotating_mars_1080p.mp4` | SVS #30338 Rotating Mars | NASA PD | B6b 30.0–31.2 |

- 폰트: Noto Serif CJK KR Regular (SIL OFL 1.1) — 로컬 폰트 `/workspace/work/kmong/fonts/NotoSerifCJKkr-Regular.otf`.
- 오디오: 전량 자체 합성(`make_audio.py`, numpy) — 외부 음원 없음.
- 각 원본 파일의 MD5·용량·원본 스펙은 `sources_manifest_v2.json` `sources`에 기록.

## 5. 배포 (gh-pages `oouuu2-dot/ai-team-room` → `media/unic130_v2_1229/`)

- 커밋(본문 7개): `6cae5f98351eaf3afeb7bd2402eec3ddab5c83d7` (부모 head `7590d4c0…`, base_tree 추가만, 기존 파일 수정 0)
- 본문 7개 전부 **HTTP 200 · MD5 일치** 확인(다운로드 바이트 md5 대조). ※ epA 첫 확인 때 전파 지연으로 1회 실패 → 즉시 재확인 200·MD5 일치.
- 직링크:
  - https://oouuu2-dot.github.io/ai-team-room/media/unic130_v2_1229/epA_europa_v2_kr.mp4
  - https://oouuu2-dot.github.io/ai-team-room/media/unic130_v2_1229/epB_venus_v2_kr.mp4
  - https://oouuu2-dot.github.io/ai-team-room/media/unic130_v2_1229/epA_v2_contact.jpg
  - https://oouuu2-dot.github.io/ai-team-room/media/unic130_v2_1229/epB_v2_contact.jpg
  - https://oouuu2-dot.github.io/ai-team-room/media/unic130_v2_1229/sources_manifest_v2.json
  - https://oouuu2-dot.github.io/ai-team-room/media/unic130_v2_1229/captions_v2.md
  - https://oouuu2-dot.github.io/ai-team-room/media/unic130_v2_1229/verify_summary.json
- 후속 커밋(REPORT_v2.md·README.md): `deploy/host_result_report.json` 참조(같은 폴더).

## 6. 정직한 한계

1. **"실사 영상 클립"의 성격**: 사용한 13컷은 모두 NASA가 공개한 **공식 애니메이션/시각화 영상 클립**(SVS·Europa Clipper mission animation)이다. 허블/탐사선 카메라가 찍은 '카메라 영상'은 아니다 — NASA/ESA/JAXA 공개 자료 중 유로파·금성의 실제 카메라 영상은 존재하지 않거나(유로파: Juno 근접 비행은 스틸 사진뿐, 금성: 착륙선은 스틸 사진뿐) 자유 사용이 불가했다. 정지 사진에 줌/팬을 넣은 것(Ken Burns)은 0건이고, 소스 자체가 움직이는 영상이다.
2. **움직임이 완만한 컷**: `B6b 화성 구체`(1.2s, 밴드 차분 0.26), `B2 460도 용암`(0.83), `A1 유로파 훅`(1.33), `B5 옛 바다`(1.34)는 움직임이 잔잔하다. 30fps로 연속 프레임 변화는 있으나(정지 아님) '역동적 클립'이라 부르긴 어렵다 — 원본 NASA 애니메이션의 카메라/회전 속도가 느린 구간이다.
3. **베네라 착륙선 관련**: 자유 사용 가능한 "움직이는" 베네라 착륙 영상이 없어(유료 스톡/Science Photo Library 각색 클립만 확인), `B4`는 NASA SVS 금성 표면 애니메이션(화산 폭발→칼데라)으로 대체했다. 자막 서술("구 소련 탐사선도 착륙 후 약 2시간 만에…")을 화면이 직접 묘사하지는 않는다.
4. **720p 원본 2컷**: `B1`·`B4`는 SVS 13640의 720p(1280×720) 버전을 사용했다. 밴드 1080×720 크롭이 1:1 픽셀(스케일 0)이 되도록 택한 것 — 원본 4K(3840×2160)도 존재하나 1080×720 밴드에는 1.5배 다운스케일이라 택하지 않음(화질 문제는 없음).
5. **A1·A4·A5·A6 (SVS 13163)은 1080p 원본을 1620×1080→1080×720 다운스케일** — 해상도 손실 없음. **A3/B2/B5(4K)도 다운스케일**.
6. **오디오**: TTS 0 · 자체 합성 저음 앰비언트(단조 드론 + 저역 노이즈 + 컷 스웰). 19초 내내 같은 톤조로, 컷마다 스웰이 아주 약하게 들어간다. 청감 테스트는 하지 않았고 수치(-15.0 LUFS / TP -3.3·-3.2 dBFS)로만 검증.
7. **자막 가독성**: 4줄 구간(B3·B4)은 자동 축소로 67px(2~3줄은 74px, 훅은 84px). 2초 훅·2초 마무리(B1·A1·B6)는 글자 수(26~30자)가 많아 2초 안에 완독은 빠듯 — 유닉 기존 편들처럼 반복 재생 시 읽히는 속도를 전제.

## 7. 재현·파일 목록

- `render_common_v2.py` — 레이아웃·명조체 자막 렌더러(자동 맞춤: 폭 960 / 높이 330)
- `segments_v2.py` — 대본·클립·크롭 정의(편 A/B)
- `render_v2.py` — 세그먼트 ffmpeg 렌더 → concat → 오디오 mux (`build/render_report.json`)
- `make_audio.py` — 합성 앰비언트(`build/ambient_epA.wav`, `ambient_epB.wav`)
- `verify_v2.py` — ffprobe·ebur128·프레임차분·컨택트 시트 (`verify/verify_summary.json`)
- `build_manifest_v2.py` — `sources_manifest_v2.json`
- `preview_layout.py` — 레이아웃 미리보기 시트(`build/preview_epA.jpg`, `preview_epB.jpg`)
- `deploy/host_v2.py` · `deploy/host_result.json` · `deploy/host_result_report.json` · `deploy/verify_http_main.json`
- `src_raw/` — 원본 다운로드 13개(사용 7개 + 후보) 및 `sheets/`(후보·타임코드 컨택트 시트)
- 산출물: `epA_europa_v2_kr.mp4`, `epB_venus_v2_kr.mp4`, `epA_v2_contact.jpg`, `epB_v2_contact.jpg`, `sources_manifest_v2.json`, `captions_v2.md`, `REPORT_v2.md`, `README.md`
