# 실링홈 16편 「싱크대 정리템 3가지」 A/B — 흰 카드형 · 18.6초 · 결과 먼저 (2026-12-28 KST · 피클3)

셋톡 `#783`(`12/29 12:00` 마감) 확정본 A·B 두 버전 검수용 렌더.
업로드·예약·게시·셋톡/앱 채팅 발송 **0건** — 메인이 검수 후 올린다.

## 산출물

| 안 | 파일 | 길이/프레임 | 크기 | MD5 | LUFS / TP |
|---|---|---:|---:|---|---|
| A | `ep16_sink_A_white_kr_ad.mp4` | 18.600s / 558f | 6,524,159 B | `24ea9fd6c289cf07382dcb07a6d6a3e6` | −14.7 LUFS / −1.2 dBFS |
| B | `ep16_sink_B_white_kr_ad.mp4` | 18.600s / 558f | 6,481,905 B | `de30183bc3e5bb1e84af029b2a42c10e` | −14.7 LUFS / −1.2 dBFS |

- 공통 1080×1920 · 30fps · H.264 High L4.0 yuv420p · AAC-LC 48k stereo 128k · +faststart
- 전 프레임 우상단 `광고` · 상단 네이비 바(#1B3977) `실링홈` · `실링홈 | 살림템` · 제목 2줄 Black 56 · 본문 자막 2줄 Black 56 (y560/628, 줄2=블록+1.0s) · 영상 박스 920×820 @(80,1000) r20
- **A 제목**: `13년차 주부가` / `싱크대 위를 비운 이유`
- **B 제목**: `세제통, 아직도` / `따로 두세요?` — 제목 2줄만 다르고 영상·타이밍·오디오(오디오 스트림 MD5 `416f903c…` 동일)는 같음
- 검증 이미지: `ep16_contact_sheet.jpg`(0.0/2.0/4.5/7.5/10.5/14.0/17.5s) · `ep16_contact_sheet_full.jpg`(24컷) · `ep16_ab_thumb_compare.jpg`(A·B 첫 프레임 나란히)
- 요약: `SUMMARY.md` · `verify/ep16_gate_summary.json`

## 타임라인 (결과 먼저 1.5초 → 설명 한 줄 → 다음 제품)

| 구간 | 화면 (원본 → 출력) | 자막 / 음성 |
|---|---|---|
| 0.000–1.500 | 결과1: 거품 묻은 수세미 (P1_A 10.00–11.50) | — |
| 1.500–4.500 | 누르기→들기→거품 (P1_A 8.10–11.10) | 누르면 / 바로 묻어요 (1.55–2.44) |
| 4.500–6.000 | 결과2: 가드 물방울·바깥 마름 (P2_A 9.60–10.44, 0.56×) | — |
| 6.000–9.000 | 가드 안 설거지 (P2_A 6.80–9.60, 0.93×) | 설거지 물이 / 밖으로 안 튀어요 (6.05–7.35) |
| 9.000–10.500 | 결과3: 배수 트레이 물 뚝뚝 (P3_A 21.90–22.90, 0.67×) | — |
| 10.500–14.000 | 칼·도마 꽂기→트레이 (P3_A 17.90–21.40) | 꽂아 두면 / 물이 빠져요 (10.55–11.54) |
| 14.000–16.200 | 결과 3종 연속: P1_A 10.30–11.03 → P2_A 9.70–10.43 → P3_A 22.05–22.78 | 셋 중에 / 제일 먼저 살 건? (14.05–15.06) |
| 16.200–18.600 | 3분할(거품 수세미｜가드｜트레이·물줄기, P1_A 9.50–11.90·P2_A 8.04–10.44·P3_A 20.50–22.90) | 같은 자막 유지 |

## 소스 (다운로드)

계획서의 `work/silring_16_sources/`가 워크스페이스에 없어서, 같은 YouTube Shorts ID를
`en.ssyoutube.com` 변환(du.sf-converter.com) → 720p mp4로 직접 내려받아 `work/silring_16_sources/sel/`에 채웠다.

| 파일 | 원본 | 스펙 | 사용 구간 |
|---|---|---|---|
| `P1_A_wga1im4uk-E.mp4` | youtube.com/shorts/wga1im4uk-E | 1280×720 · 15fps · 28.65s | 8.10–11.10 · 9.50–11.90 · 10.00–11.50 · 10.30–11.03 |
| `P2_A_P91VDZRgYHU.mp4` | youtube.com/shorts/P91VDZRgYHU | 720×1280 · 30fps · 12.83s | 6.80–9.60 · 8.04–10.44 · 9.60–10.44 · 9.70–10.43 |
| `P3_A_isIJdtOY-8I.mp4` | youtube.com/shorts/isIJdtOY-8I | 720×1280 · 30fps · 23.04s | 17.90–21.40 · 20.50–22.90 · 21.90–22.90 · 22.05–22.78 |

- P3_A **0~1.7s 포장재 0프레임** (허용 구간 17.7s~ 만 사용, 금지 프레임 최소 MAE 28.56) · P2_A 부착/설치(0~2.0·5.5~6.5) 0프레임 · 얼굴 0 · 영문 자막·워터마크 0
- 720p 소스를 1080×962 밴드로 확대(가로 P1_A는 밴드 크롭 시 1.14×) — 12~15편과 동일 방식

## 오디오

- 보이스: `edge-tts ko-KR-InJoonNeural +60%` (실링홈 10~15편과 동일 보이스). ※ 계획서에 "여성 보이스"라고 적혔으나 기존 11~15편 `gen_tts.py` 기본값이 InJoonNeural이라 동일 보이스로 맞췄다.
- BGM: 자체 합성 120 BPM 업비트 일렉트로닉 · **`BGM_DUCK_DB = -25.05`** (대표님 피드백 -11 dB 반영) · gap +6 dB → 실측 보이스↔BGM 차이 **−24.60 dB**
- SFX: 컷마다 whoosh/pop + hook impact + 끝 ding (자체 합성, `sfx_manifest.json`)
- 최종: **−14.7 LUFS / TP −1.2 dBFS** (A·B 동일) — loudnorm 2-pass(−14.5) 후 보이스 피크만 `alimiter limit 0.86`로 −1.2 dBFS에 맞춤

## 게이트

- `sync_check.py`(faster-whisper small · Silero VAD): **exit 0 / PASS 4/4** — `verify/sync_ep16_A.md`, `verify/sync_ep16_B.md`
- 전 프레임 레이아웃 감사 15항목: **A 15/15 · B 15/15 PASS** — `verify/ep16_{A,B}_auto_checks.json`
- A/B 차이: 인코드 전 합성 프레임 차이 bbox `[287,244,790,364]` = 제목 영역만 (`verify/ep16_ab_diff.json`)
- 소스 구간·금지구간: `verify/ep16_source_map_check.json` (bad_intervals `[]`, P3_A 0~1.7s 최소 MAE 28.56)
- 출력 해시·LUFS: `verify/ep16_outputs.json` · 종합: `verify/ep16_gate_summary.json`

## 재현

```
python3 gen_tts.py                     # build/tts/b01~b04.mp3 (ko-KR-InJoonNeural +60%)
python3 build_ep16.py cuts             # build/broll.mp4 (558f, 밴드 1080×962 @ y479)
python3 build_ep16.py audio            # build/mix.wav (BGM −25.05 dB, −14.9 LUFS / TP −1.2)
python3 build_ep16.py timeline         # build/timeline.json · script_sync.json · config.json
python3 render_ep16.py all all         # A/B mp4 (제목만 다름)
python3 make_verify_ep16.py            # 시트·썸네일 비교·전 프레임 감사·소스맵·해시
python3 make_summary.py                # SUMMARY.md · verify/ep16_gate_summary.json
/workspace/work/tools/.venv/bin/python /workspace/work/tools/sync_check.py \
  --video ep16_sink_A_white_kr_ad.mp4 --script script_sync.json --timeline build/timeline.json \
  --out verify/sync_ep16_A.md --json-dump verify/sync_ep16_A.json
python3 host_ep16.py && python3 host_verify_ep16.py   # gh-pages media/ep16_sink_ab_1228/ 추가·HTTP 200·MD5 검증
```
