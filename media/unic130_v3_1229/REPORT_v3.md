# 🪐 유닉(@unic.130) 유로파·금성 v3 — 자막 수정 2곳 반영 재렌더 보고 (2026-12-29)

브리프: `handoffs/🪐-유닉-유로파-금성-v3-자막-수정-렌더/plan.md` (클로드 `#920` 판정, 마감 16:00 KST)
작업 폴더: `work/unic130_v3_1229/` — 기존 `work/unic130_v2_1229/`는 손대지 않고 그대로 보존(원본 클립은 `src_raw` symlink로 읽기만 함)
기준: v2에서 **자막 수정 2곳만** 반영. 나머지 세그먼트·클립·크롭·타이밍·음원·레이아웃은 v2와 동일.

## 1. 결과 요약 (완료)

| 항목 | 편 A · 유로파 | 편 B · 금성 |
|---|---|---|
| 파일 | `epA_europa_v3_kr.mp4` | `epB_venus_v3_kr.mp4` |
| 해상도·fps | 1080×1920 · 30fps | 1080×1920 · 30fps |
| 코덱 | H.264 High L4.0 yuv420p · +faststart (crf 14) | 동일 |
| 길이·프레임 | **19.000s · 570프레임** | **19.000s · 570프레임** |
| 크기 | 19,689,195 B | 11,441,562 B |
| MD5 | `3ef9b7c283d84afc8b27f18c4d84409a` | `0ff782d48faa1438ce1635ec58a28387` |
| 오디오 | AAC LC 48kHz stereo 163.8k · **-15.0 LUFS** · TP **-3.3 dBFS** | AAC LC 48kHz stereo 162.7k · **-15.0 LUFS** · TP **-3.2 dBFS** |
| 무음(-40dB/0.25s) | **0건** | **0건** |
| 디코드 검증 | rc 0 · 오류 0 | rc 0 · 오류 0 |
| faststart | moov@36 < mdat@22164 | moov@36 < mdat@22264 |

- v2 대비 **바뀐 세그먼트 6개(A1·A6·B1·B4·B6a·B6b)만** 다르고, **나머지 7개 세그먼트(A2~A5·B2·B3·B5)는 v2와 바이트 단위로 동일**(세그먼트 MP4 · 자막 PNG MD5 대조 일치) → 수정 2곳 외 변경 0을 기계적으로 확인.
- 음원: v2와 동일한 `make_audio.py`(v3에서 `make_audio_v3.py`) 재합성 — 결과 WAV MD5가 v2와 동일(`d4dfa692…` / `4b6e580a…`). 컷 위치(2/6/11/15/17s)도 동일.

## 2. 클로드 `#920` 반영 — 변경된 자막 대조 (토씨 그대로)

| 세그 | 구간 | v2 자막 | **v3 자막** | 줄 수 | 글자 수(줄별, 공백 포함) | 강조 `#FBC440` |
|---|---|---|---|---|---|---|
| A1 훅 | 0–2s | 목성 옆 이 하얀 달, / 땅 아래에 뭐가 / 숨어 있을까? (3줄) | **`얼음 밑에` / `뭐가 숨어 있을까?`** | 2줄 (≤2 ✓) | 5 · 10 (**최대 10 ≤ 12 ✓**) | `얼음` |
| A6 마무리 | 17–19s | 여기 잠수함 보내면 / 뭐가 나올 것 같아? (2줄) | **`뭐가 나올 것 같아?`** | 1줄 (≤1 ✓) | 11 (**≤ 12 ✓**) | `뭐가` |
| B1 훅 | 0–2s | 태양에서 두 번째인데, / 왜 제일 가까운 수성보다 / 더 뜨거울까? (3줄) | **`수성보다 먼데` / `왜 더 뜨거울까?`** | 2줄 (≤2 ✓) | 7 · 9 (**최대 9 ≤ 12 ✓**) | `뜨거울까` |
| B4 | 11–15s | 실제로 구 소련 탐사선도 / 착륙 후 약 2시간 만에 / 열과 압력을 못 버티고 / 멈췄어요 (4줄) | **`지금도 화산이` / `살아 있을지 모른대요`** | 2줄 | 7 · 11 (**최대 11 ≤ 12 ✓**) | `화산` |
| B6a | 17.0–17.8s | 지구 다음 이사 갈 행성, / 금성 vs 화성? (2줄) | **`금성 vs 화성?`** | 1줄 (≤1 ✓) | 9 (**≤ 12 ✓**) | `금성` · `화성` |
| B6b | 17.8–19.0s | (같은 2줄) | **`금성 vs 화성?`** | 1줄 (≤1 ✓) | 9 (**≤ 12 ✓**) | `금성` · `화성` |

- 변경 6개 전부 `exact_match: true`, `within_limit: true` (`verify_summary.json` → `captions.changed`).
- 미변경 7개(A2·A3·A4·A5·B2·B3·B5)는 v2와 문구·강조·클립·크롭·길이 모두 동일(`captions.unchanged[*].same_as_v2: true`).
- **A6 선택 사유**: 브리프 후보 중 `뭐가 나올 것 같아?`(11자) 선택. ①질문으로 가장 자연스럽고 ②앞 세그먼트(A5 "외계 생명체 1순위로 꼽히는 얼음 달") 문맥만으로 주어가 통하며 ③v2 문장 꼬리를 그대로 살려 댓글 유도가 분명함. (`잠수함 보내면 뭐가?`는 끝맺음이 어색해 제외.)
- **강조 배치**: 기존 v2 스타일(핵심 단어 앰버)대로 새 문장의 핵심 단어에만 적용 — A1 `얼음` · A6 `뭐가` · B1 `뜨거울까` · B4 `화산` · B6 `금성`/`화성`(사이 `vs`는 흰색).
- A1·B1 훅은 v2와 같이 84px(명조체, 자막 블록 y 340~544), 마무리·B4는 본문 74px(블록 y 397~487 / 352~532). 모두 밴드(626~1346) 위 — 피사체·UI 가림 없음.
- 컨택트 시트(`epA_v3_contact.jpg` · `epB_v3_contact.jpg`) 육안 확인: 새 훅·마무리·B4 문구가 정상 렌더, 밴드·클립 v2와 동일.

## 3. 검증 (실측 — `verify_summary.json`)

### 3.1 ffprobe / ebur128 / 무음 / 디코드
- 두 편 모두 1080×1920 · 30/1fps · H.264 High level 40 · yuv420p · **570프레임 · 19.000s** · AAC 48000Hz stereo 19.000s.
- 음량(ebur128, peak=true): A **I −15.0 LUFS / LRA 5.4 / Peak −3.3 dBFS**, B **I −15.0 LUFS / LRA 6.6 / Peak −3.2 dBFS** → 목표(−14~−16 LUFS, TP ≤ −1.0) 충족.
- 무음 검출 `silencedetect=noise=-40dB:d=0.25`: A **0건**, B **0건**.
- 전체 디코드 `ffmpeg -f null`: rc 0, stderr 빈 문자열.
- 첫 프레임 검정 아님: A frame0 평균 휘도 41.8(밴드 106.9) · B 40.9(밴드 104.4).

### 3.2 움직임 (프레임 간 차분, 160×90 grayscale 30fps, 캔버스 전체 기준)

| 세그먼트 | mean (min~max) | v2 대비 |
|---|---|---|
| A1 훅 (0–2s) | 0.422 (0.171~1.861) | v2 0.426 (배경 클립 동일, 자막만 변경) |
| A2 (2–6s) | 2.186 (1.947~2.423) | 동일 |
| A3 (6–11s) | 2.488 (2.269~2.595) | 동일 |
| A4 (11–15s) | 1.112 (0.01~3.399) | 동일 |
| A5 (15–17s) | 0.516 (0.312~2.139) | 동일 |
| A6 (17–19s) | 0.452 (0.33~0.549) | v2 0.452 (배경 클립 동일) |
| B1 훅 (0–2s) | 0.854 (0.554~1.891) | v2 0.855 |
| B2 (2–6s) | 0.287 (0.018~0.995) | 동일 |
| B3 (6–11s) | 0.930 (0.228~4.817) | 동일 |
| B4 (11–15s) | 0.836 (0.046~25.001) | v2 0.836 (클립 동일, 자막만 변경) |
| B5 (15–17s) | 0.327 (0.12~1.21) | 동일 |
| B6a (17.0–17.8s) | 0.266 (0.242~0.294) | v2 0.266 |
| B6b (17.8–19.0s) | 0.088 (0.072~0.106) | v2 0.088 |

- 전 세그먼트 `min > 0` — 정지 컷 0. `max` 스파이크는 의도된 컷 경계(2/6/11/15/17/17.8s).
- 클립·크롭·타이밍이 v2와 같아 움직임 수치도 v2와 사실상 동일.

### 3.3 v2 대비 변경 범위 기계 검증 (세그먼트·자막 레이어 MD5)

| 구분 | 세그먼트 | v2 MD5 대비 |
|---|---|---|
| 변경 | A1_hook, A6_sub, B1_hook, B4_volcano, B6a_vs_venus, B6b_vs_mars | DIFF (6개) + B4는 id 변경(lander→volcano) |
| 유지 | A2_ice, A3_cracks, A4_ocean, A5_moon, B2_heat, B3_air, B5_ocean | **SAME** (세그먼트 MP4·자막 PNG 모두 바이트 동일 — 7개) |

## 4. 출처·라이선스

- 클립 13컷·출처·라이선스·원본 MD5·크롭·타임코드: v2와 동일 — `sources_manifest_v3.json`(v2 매니페스트 계승, `changes_from_v2` 추가).
- NASA 공개 영상(SVS #13163/#20308/#13640/#13339/#3728/#30338, Europa Clipper `Shot-011B`) · NASA PD. 폰트 Noto Serif CJK KR Regular(SIL OFL 1.1). 오디오 전량 numpy 자체 합성(외부 음원 0).
- 라벨·로고 블러 0 (v2와 동일 구간 사용).

## 5. 배포 (gh-pages `oouuu2-dot/ai-team-room` → `media/unic130_v3_1229/`)

- 커밋: `278f6532f1ae0db6345ce12e3bae6e726fb5fe13` (HEAD `910b99f3…` 위에 `base_tree` 추가만 — 기존 파일 수정·삭제 0, v2 폴더 `media/unic130_v2_1229/` 미변경)
- 본문 7개 전부 **HTTP 200 · 다운로드 바이트 MD5 일치** 확인 (`deploy/verify_http_main.json`; Pages 빌드 완료 06:09:27Z 후 재확인).
- 직링크:
  - https://oouuu2-dot.github.io/ai-team-room/media/unic130_v3_1229/epA_europa_v3_kr.mp4
  - https://oouuu2-dot.github.io/ai-team-room/media/unic130_v3_1229/epB_venus_v3_kr.mp4
  - https://oouuu2-dot.github.io/ai-team-room/media/unic130_v3_1229/epA_v3_contact.jpg
  - https://oouuu2-dot.github.io/ai-team-room/media/unic130_v3_1229/epB_v3_contact.jpg
  - https://oouuu2-dot.github.io/ai-team-room/media/unic130_v3_1229/verify_summary.json
  - https://oouuu2-dot.github.io/ai-team-room/media/unic130_v3_1229/captions_v3.md
  - https://oouuu2-dot.github.io/ai-team-room/media/unic130_v3_1229/sources_manifest_v3.json
  - (추가 커밋) REPORT_v3.md · README_v3.md — `deploy/host_result_report.json` 참조
- 외부 게시·예약·셋톡/앱 채팅 **0건** (검수용 파일·링크만 반환).

## 6. 정직한 한계

1. **클립 성격·움직임·해상도 한계는 v2와 동일** — 13컷 모두 NASA 공식 애니메이션/시각화(실사 카메라 아님), 완만한 컷(B6b 0.088, B6a 0.266, B2 0.287, B5 0.327, A1 0.422 등), B1·B4는 720p 원본 크롭. v3는 자막만 수정했으므로 이 한계는 그대로.
2. **B4 화면·문장 정합**: 이제 B4 자막("지금도 화산이 살아 있을지 모른대요")이 화산 폭발→칼데라 영상과 말이 맞음. 다만 영상은 NASA SVS 시각화이며 실제 관측 영상은 아님.
3. **마무리 선택**: A6는 브리프가 허용한 선택지 중 `뭐가 나올 것 같아?`로 확정(위 2절 사유). 다른 문구를 원하면 한 줄 교체 후 20초 내 재렌더 가능.
4. **청감 테스트 없음**: 음량은 ebur128 수치(−15.0 LUFS / TP −3.3·−3.2 dBFS)로만 검증.

## 7. 재현·파일 목록

- `segments_v3.py` — 대본·클립·크롭 정의(v3 변경 반영)
- `render_common_v3.py` — v2 레이아웃·명조체 자막 렌더러(코드 동일)
- `render_v3.py` — 세그먼트 렌더 → concat → 오디오 mux (`build/render_report.json`)
- `make_audio_v3.py` — 저음 앰비언트 재합성(v2와 MD5 동일 WAV)
- `verify_v3.py` — ffprobe·ebur128·silencedetect·프레임차분·자막 대조·컨택트 시트 → `verify_summary.json`
- `build_manifest_v3.py` → `sources_manifest_v3.json`
- `deploy/host_v3.py` · `host_result.json` · `host_result_report.json` · `verify_http_main.json`
- 산출물: `epA_europa_v3_kr.mp4`, `epB_venus_v3_kr.mp4`, `epA_v3_contact.jpg`, `epB_v3_contact.jpg`, `verify_summary.json`, `captions_v3.md`, `sources_manifest_v3.json`, `REPORT_v3.md`, `README_v3.md`
