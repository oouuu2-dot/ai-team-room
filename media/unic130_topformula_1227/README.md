# 🎬 유닉(@unic.130) TOP 1~3 공식 실사 2편 — 제작·검증

- **일자**: 2026-12-27
- **브리프**: `handoffs/🎬-유닉-unic-130-top-1-3-공식-실사-2편-제작/plan.md` (`#49748` 확정)
- **역분석 근거**: `work/unic130_top_analysis_1227/REPORT.md` §6 · `compare_top_vs_recent.jpg` (TOP1 `196.9만` · TOP2 `51.5만` · TOP3 `5.3만`)
- **편성**: ① 우주·천문 실사 — 태양 플레어(SDO 4K 실제 폭발) ② 실사 착시·심리 — 화성의 얼굴(1976 Viking 1 → 2007 HiRISE, 파레이돌리아)
- **재현 공식**: `1080×1920` · 30fps · H.264 High L4.0 yuv420p · `+faststart` · 9~12초 · 순검정 `#000000` · 0.00초부터 고정 3줄 훅(흰 박스/노랑/흰) · 밴드 `1080×720`(3:2, y 740~1459, 둥근 모서리 0) · **TTS 0 · 무음(오디오 스트림 없음) · 벡터 UI 0 · 광고 표기 없음(`#144`)**
- **업로드·예약·셋톡·앱 채팅 게시 0건** (검수용 결과물만)

## 1. 납품물

| 파일 | 해상도·코덱 | 길이 | 프레임 | 크기 | MD5 |
|---|---|---:|---:|---:|---|
| `unic130_space_v1.mp4` | 1080×1920 · 30fps · H.264 High L4.0 yuv420p · SAR 1:1 · 무음 | **10.400초** | 312 | 4,008,441 B | `89647aa726cacfd2497d7735e87e8b83` |
| `unic130_illusion_v1.mp4` | 1080×1920 · 30fps · H.264 High L4.0 yuv420p · SAR 1:1 · 무음 | **11.000초** | 330 | 4,124,106 B | `80cd3c1ef4e99d621471be9a50007d2d` |

- 오디오 스트림 0개(무음) · 전체 디코드 오류 0 · `moov` 헤더 최상단(`+faststart`) · `-map_metadata -1 -bitexact`
- 검증 프레임 `verify/frames/` (0.0s · 3.0s · 7.0s + 마지막 프레임) · 콘택트시트 `verify/space_contact_sheet.jpg` · `verify/illusion_contact_sheet.jpg` · 비교 `verify/compare_new_vs_top3.jpg` · 원자료 `verify/verify_summary.json`

## 2. 편 1 — 우주·천문 실사 「태양이 폭발한 순간」

- **훅(0.00초 고정, y 360~674, Noto Sans KR Black 88px)**
  - 1줄(흰 박스+검정): `태양이 폭발한 순간`
  - 2줄(노랑 `#FBC440`): `눈에 보이지 않는 빛이다`
  - 3줄(흰색): `NASA가 찍은 실제 장면`
- **실사 소스**: NASA GSFC · **NASA's SDO Captures Stunning 4K View of April 17 Solar Flare** (`GSFC_20160426_SDO_m12224_SolarFlare_4K`, SVS/USD `m12224`)
  - `https://images-assets.nasa.gov/video/GSFC_20160426_SDO_m12224_SolarFlare_4K/GSFC_20160426_SDO_m12224_SolarFlare_4K~large.mp4` (HTTP 200, 1920×1080, 30fps, 79.57초) — NASA 공개 PD(저작권 없음)
  - 사용 구간: 원본 **29.10s~39.50s (10.40s)** — 31.67s의 SDO 편집 컷(동일 폭발 줌인) 포함 · 원본 내레이션 오디오 전부 폐기(무음)
  - 밴드: 원본 1920×1080 → 3:2 중앙 크롭(1620×1080, x=150) → 1080×720 LANCZOS · y 740~1459
- **사실 확인(캡션 근거, NASA 설명문 그대로)**: 2016-04-17 태양 오른쪽 활성 영역에서 중간 단계(M6.7) 플레어 폭발 · NOAA 우주기상예보센터 기준 moderate radio blackouts 유발 · 극자외선(눈에 보이지 않는 빛)으로 촬영해 색을 입힌 SDO 실사 영상
- **주제 중복 0**: `reels_146_views.csv` 146편에 태양 플레어·SDO 영상 없음(태양 관련 기존 편: 사라진다면/블랙홀/흰색/지구 130만 개/태양계 평면 — 전부 다른 주제)

## 3. 편 2 — 실사 착시·심리 「화성의 얼굴」

- **훅(0.00초 고정, y 360~686, Noto Sans KR Black 92px)**
  - 1줄(흰 박스+검정): `화성에 사람 얼굴이?`
  - 2줄(노랑 `#FBC440`): `30년 뒤 다시 찍었다`
  - 3줄(흰색): `실제로는 그냥 언덕`
- **실사 소스(둘 다 NASA/JPL PD, 실제 사진 100%)**
  1. **1976 Viking 1** — `PIA01141` (Geologic Face on Mars Formation, 640×472, NASA/JPL) `https://images-assets.nasa.gov/image/PIA01141/PIA01141~orig.jpg` — 화성 바이킹 1호 촬영(1976-07-25)
  2. **2007 HiRISE (MRO)** — `PIA09654` (Popular Landform in Cydonia Region, PSP_003234_2210, 2048×1532, NASA/JPL/Univ. of Arizona) `https://images-assets.nasa.gov/image/PIA09654/PIA09654~orig.jpg` — 촬영 2007-04-05, 공개 2007-04-11
- **컷 구성(330f = 11.0s)**
  - 0.00~4.60s (f0~137): 1976 Viking 1 사진 · 줌 1.00→1.20 (얼굴 중심) · 밴드 아래 라벨 `1976 · VIKING 1`
  - 4.60~8.00s (f138~239): 2007 HiRISE 원경 · 줌 1.00→1.06 · 라벨 `2007 · HiRISE (MRO)` (TOP3 `Dec 2010` 방식의 작은 회색 라벨 `#C6C6C6` 34px)
  - 8.00~11.00s (f240~329): 2007 HiRISE 접사 · 줌 1.50→1.85 (탁상지 중심)
- **사실 확인(NASA 설명문)**: HiRISE가 찍은 것은 "a Viking Orbiter image with much lower spatial resolution and a different lighting geometry" 때문에 사람 얼굴처럼 보였던 **eroded mesa(침식된 탁상지)** · 1976-07 → 2007-04 = 약 30년
- **주제 중복 0**: `reels_146_views.csv`에 화성의 얼굴·파레이돌리아·화성 관련 편 없음

## 4. 캡션·해시태그·고정 첫 댓글 초안 (게시 미실행)

### 편 1 — 태양 플레어
> 2016년 4월 17일, 태양 오른쪽의 활성 영역에서 M6.7급 플레어가 폭발했습니다.
> 이 영상은 NASA의 태양 역학 관측소(SDO)가 극자외선이라는 우리 눈에 보이지 않는 빛으로 찍은 것을 색으로 입힌 실제 영상이에요.
> 이 날 폭발은 지구의 무선 통신에 중간 수준의 전파 장애를 일으켰습니다.
> 밤하늘의 태양은 조용해 보여도, 그 표면에서는 이런 폭발이 계속 일어나고 있어요.
> 이렇게 큰 폭발이 지구를 향하면 어떤 일이 벌어질까요? 댓글로 알려 주세요.
>
> #태양 #태양폭발 #태양플레어 #SDO #NASA #우주

고정 첫 댓글: `이 글이 흥미롭다면 @unic.130 팔로우 ❤️ 여러분은 태양이 폭발하는 영상을 본 적 있나요?`

### 편 2 — 화성의 얼굴
> 1976년 7월, NASA의 바이킹 1호가 화성에서 사람 얼굴처럼 보이는 지형을 찍었습니다. 가로 약 1.5km짜리 언덕이었어요.
> 한동안 '화성의 얼굴'로 불리며 엄청난 화제가 됐죠.
> 그런데 2007년 4월, 화성 정찰 궤도선(MRO)의 HiRISE 카메라가 같은 곳을 훨씬 높은 해상도로 다시 찍었습니다.
> 해상도가 낮고 그림자 때문에 얼굴처럼 보였을 뿐, 실제로는 침식된 언덕(탁상지)이었어요.
> 우리 뇌는 무작위 무늬에서도 얼굴을 먼저 찾아내는 습성이 있는데, 이걸 '파레이돌리아'라고 합니다.
> 여러분은 처음 사진에서 얼굴이 보였나요? 댓글로 알려 주세요.
>
> #화성 #화성의얼굴 #착시 #파레이돌리아 #NASA #우주

고정 첫 댓글: `이 글이 흥미롭다면 @unic.130 팔로우 ❤️ 첫 사진에서 사람 얼굴이 보였나요?`

## 5. 검증 요약

| 항목 | 편 1 (space) | 편 2 (illusion) |
|---|---|---|
| 해상도·fps | 1080×1920 · 30fps | 1080×1920 · 30fps |
| 코덱 | H.264 High L4.0 yuv420p · SAR 1:1 · +faststart | 동일 |
| 길이·프레임 | 10.400s · 312f | 11.000s · 330f |
| 오디오 | 스트림 없음(무음, TTS 0) | 스트림 없음(무음, TTS 0) |
| 훅 3줄 | 0.00초부터 완성·전 구간 고정 (y 360~674) | 0.00초부터 완성·전 구간 고정 (y 360~686) |
| 배경·밴드 | #000000 · 밴드 y 740~1459 (1080×720, 둥근 모서리 0) | 동일 |
| 실사 여부 | NASA SDO 실제 영상 100% | NASA Viking/HiRISE 실제 사진 100% |
| 벡터 UI·AI 그림·얼굴 클로즈업 | 0 | 0 |
| 광고 표기 | 없음(`#144`) | 없음(`#144`) |
| 디코드 오류 | 0 | 0 |

- `verify/compare_new_vs_top3.jpg`: TOP1~3 실측 썸네일 옆에 새 2편(0.0s·7.0s)을 나란히 — 같은 뼈대(검정+3줄 훅+실사 밴드), 퀴즈 UI·카드·버튼·진행바 0 확인

## 6. 폴더 구조

- `unic130_space_v1.mp4` · `unic130_illusion_v1.mp4` — 납품 영상 2편
- `render_common.py` — 훅/라벨 렌더러(1080×1920, y 740 밴드, `#FBC440` 노랑, Noto Sans KR Black)
- `ep2_render.py` — 편 2 프레임 렌더(1976→2007 켄번즈 줌, 라벨 전환) → x264 파이프
- `src/` — NASA 원본(`sdo_flare_large.mp4`, `PIA01141_orig.jpg`, `PIA09654_orig.jpg`, `sdo_flare_meta.json`)
- `build/` — 훅 PNG(`hook_space.png`, `hook_illusion.png`)·미리보기·좌표 그리드
- `verify/` — 검증 프레임·콘택트시트·비교 이미지·`verify_summary.json`
- `deploy/host.py` · `deploy/host_result.json` — gh-pages 배포 스크립트·결과
