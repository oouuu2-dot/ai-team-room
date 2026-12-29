# 실링홈 14편 「お風呂場の便利グッズ3つ」 v3_white 일본판 (`ep14_bathroom_v3_white_jp_ad.mp4`) — 결과 먼저 · 20.0초 · 제품명 내레이션 · 끝질문 큰 자막 (2026-12-29 KST · 피클3)

한국판 `work/ep14_bathroom_v3_1229/ep14_bathroom_v3_white_kr_ad.mp4`(v3_white, 20.000s/600f)와 **같은 타임라인·같은 broll(컷·TAMPAX 블러본 포함)·같은 BGM·같은 레이아웃 상수** 그대로, 텍스트·보이스만 일본어로 재제작.
**업로드·예약·게시 0건** — 검수용 파일만 gh-pages `media/ep14_v3_jp_1229/`에 올림. 한국판 v3·기존 일본판 14편(v2_white, 29초) 파일은 손대지 않음.

## 산출물
| 파일 | 길이/프레임 | 크기 | MD5 | LUFS / TP / LRA |
|---|---:|---:|---|---|
| `ep14_bathroom_v3_white_jp_ad.mp4` | 20.000s / 600f | 6,832,946 B | `1bb5bce10076cf5144a363bbe4b82907` | -14.7 LUFS / -2.0 dBFS / 7.4 LU |

- 1080×1920 · 30fps · H.264 High L4.0 yuv420p · AAC-LC 48k stereo 128k · +faststart (moov@36 < mdat@23324)
- 상단 네이비 바 #1B3977 `ママのラク家事` · 우상단 `広告` 전 프레임 · 부제 `ママのラク家事 | 家事ラクグッズ`
- 제목 `13年目の主婦が` / `お風呂場の床を空けた方法` (일본판 14편 v2_white 확정 제목 그대로)
- 검증 이미지: `ep14_v3_jp_contact_sheet.jpg`(8컷) · `ep14_v3_jp_contact_sheet_full.jpg`(24컷) · `ep14_v3_jp_thumb.jpg`(0.00s, 1080×1920) · `ep14_v3_jp_blur_check.jpg`(TAMPAX 전/후 + 최종 mp4 4.6/15.0/17.5s)
- 상세 요약: `SUMMARY_jp_v3.md` · 게이트 JSON: `verify_v3/ep14_v3_jp_gate_summary.json` · 캡션·제목 초안: `captions_jp_v3.json`

## 일본어 대본 4줄 (TTS `ja-JP-NanamiNeural` — 12~16편 JP 승인 보이스)
| # | 블록(초) | 자막 1줄 / 2줄 | 음성 (rate · 발화) |
|---:|---|---|---|
| 1 | 1.50–4.50 | シャワーコーナー棚、 / 段ごとにシャンプーを置くだけ | シャワーコーナー棚、段ごとにシャンプーを置くだけ。 (+40% · 2.46s) |
| 2 | 6.00–9.00 | トイレ上収納、 / タンクの上に置いてペーパーを入れる | トイレ上収納、タンクの上に置いてペーパーを入れる。 (+55% · 2.50s) |
| 3 | 10.50–14.00 | ドア裏タオル棚、 / タオルをどんどん詰めるだけ | ドア裏タオル棚、タオルをどんどん詰めるだけ。 (+40% · 2.31s) |
| 4 | 14.00–20.00 | 3つの中で / 最初に買うならどれ？ (Black 78 큰 자막, 검정+네이비) | 3つの中で、最初に買うならどれ？ (+40% · 1.98s) |

- 발화 1.55–4.01s / 6.05–8.55s / 10.55–12.86s / 14.05–16.03s (LEAD_IN 0.05s) · **발화 9.245s / 20.0s = 46.23%** · 무음 10.755s
- 0–1.5 · 4.5–6.0 · 9.0–10.5s 결과 컷 3곳은 자막·음성 없음 (한국판 v3와 동일)
- 끝질문 문구는 일본판 16편 v2(`3つの中で` / `最初に買うならどれ？`)과 같은 공식 문구로 맞춤

## 구조 (한국판 v3와 동일 · 600f)
`0–1.5` 결과1(손 동작) → `1.5–4.5` 샤워 코너 선반 → `4.5–6.0` 결과2(변기 수납함) → `6.0–9.0` 변기 위 수납함 → `9.0–10.5` 결과3(문 뒤 수건 선반) → `10.5–14.0` 문 뒤 수건 선반 → `14.0–20.0` 끝질문 큰 자막 + 몽타주 66f + 3분할 114f

## 게이트
| 항목 | 결과 |
|---|---|
| `sync_check_jp.py` (faster-whisper small, ja) | **exit 0 · PASS 4/4** — 시작오차 +132/+80/+124/+80 ms · 유사도 0.88/0.91/0.90/0.86 |
| 전 프레임 레이아웃 감사 (600f) | **19/19 PASS** · 큰 자막 bbox `[153, 528, 911, 711]` · 여백 침범 0 |
| 소스 구간·금지구간 | `bad_intervals: []` · 금지 인트로 최소 MAE 33.53 · 첫 컷 caddy 4.433 |
| TAMPAX 블러 | 소스 54f 블러(broll 재사용) · 출력 158f 커버 · 누락 0 |
| 길이 | 20.000s (19~21초) · 600f |

## 재현 — `work/ep14_bathroom_v3_jp_1229/`
```
python3 gen_tts_jp_v3.py                 # build_v3j/tts/b01~b04.mp3 (ja-JP-NanamiNeural, rate 자동 맞춤)
python3 build_audio_jp_v3.py             # build_v3j/timeline.json · voice · BGM(duck −25.05, 간주 +6 dB) · SFX · mix.wav · script_sync_jp_v3.json
python3 render_ep14_v3_jp.py all         # ep14_bathroom_v3_white_jp_ad.mp4
python3 make_verify_jp_v3.py             # 시트·썸네일·블러 비교·전 프레임 감사·소스맵·해시
/workspace/work/tools/.venv/bin/python /workspace/work/silring_jp_white_1228/sync_check_jp.py --video ep14_bathroom_v3_white_jp_ad.mp4 --script script_sync_jp_v3.json --timeline build_v3j/timeline.json --out verify_v3/sync_ep14_v3_jp.md --json-dump verify_v3/sync_ep14_v3_jp.json
python3 make_summary_jp_v3.py            # SUMMARY_jp_v3.md · verify_v3/ep14_v3_jp_gate_summary.json
python3 host_ep14_v3_jp.py && python3 host_verify_ep14_v3_jp.py   # gh-pages media/ep14_v3_jp_1229/ · HTTP 200·MD5 검증
```
- 입력 broll: `work/ep14_bathroom_v3_1229/build_v3/broll.mp4` (한국판 v3가 `find_blur_v3.mp4`로 만든 600f broll 그대로 재사용) · 타임라인: `work/ep14_bathroom_v3_1229/build_v3/timeline.json` (컷·시각 동일, 텍스트만 교체)
