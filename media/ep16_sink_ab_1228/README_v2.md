# 실링홈 16편 「싱크대 정리템 3가지」 A/B v2 — 흰 카드형 · 20.0초 · 제품명 내레이션 · 끝질문 큰 자막 (2026-12-28 KST · 피클3)

셋톡 `#799` 클로드 수정 지시 + `#800` 피클5 교차검수 반영 v2 렌더. v1 파일은 덮어쓰지 않고 v2 파일을 새로 만들었다.
업로드·예약·게시·셋톡/앱 채팅 발송 **0건** — 메인이 검수 후 올린다.

## 산출물 (v2)
| 안 | 파일 | 길이/프레임 | 크기 | MD5 | LUFS / TP / LRA |
|---|---|---:|---:|---|---|
| A | `ep16_sink_A_v2_white_kr_ad.mp4` | 20.000s / 600f | 6,786,251 B | `6a4f8db7cc959da2274c782bae4298f8` | -14.5 LUFS / -1.2 dBFS / 11.2 LU |
| B | `ep16_sink_B_v2_white_kr_ad.mp4` | 20.000s / 600f | 6,696,879 B | `66c1b82f8105738522a3dc896ab48a6c` | -14.5 LUFS / -1.2 dBFS / 11.2 LU |

- 공통 1080×1920 · 30fps · H.264 High L4.0 yuv420p · AAC-LC 48k stereo 128k · +faststart
- v2 변경: ① 내레이션 4줄 제품명 포함(원문 그대로) ② 끝질문 `셋 중에 / 제일 먼저 살 건?` Black 78(+39.3%) 큰 자막 2줄 동시 1회 ③ 0.00~1.50s 첫 컷 P1_A 8.53~10.03(손 누름→수세미 대고 거품)
- 검증 이미지: `ep16_v2_contact_sheet.jpg` · `ep16_v2_contact_sheet_full.jpg` · `ep16_v2_ab_thumb_compare.jpg`
- 요약: `SUMMARY_v2.md` · `verify_v2/ep16_v2_gate_summary.json`

## 재현 (v2)
```
python3 gen_tts_v2.py                    # build_v2/tts/b01~b04.mp3 (ko-KR-InJoonNeural +60%)
python3 build_ep16_v2.py cuts            # build_v2/broll.mp4 (600f, 밴드 1080×962 @ y479)
python3 build_ep16_v2.py audio           # build_v2/mix.wav (-14.7 LUFS / TP -1.3, BGM duck -25.05, gap +6)
python3 build_ep16_v2.py timeline        # build_v2/timeline.json · script_sync_v2.json · config_v2.json
python3 render_ep16_v2.py all all        # A/B v2 mp4 (제목만 다름)
python3 make_verify_ep16_v2.py           # 시트·썸네일 비교·전 프레임 감사·소스맵·첫 컷 대조·해시
/workspace/work/tools/.venv/bin/python /workspace/work/tools/sync_check.py \
  --video ep16_sink_A_v2_white_kr_ad.mp4 --script script_sync_v2.json --timeline build_v2/timeline.json \
  --out verify_v2/sync_ep16_v2_A.md --json-dump verify_v2/sync_ep16_v2_A.json
python3 make_summary_v2.py               # SUMMARY_v2.md · verify_v2/ep16_v2_gate_summary.json
python3 host_ep16_v2.py && python3 host_verify_ep16_v2.py   # gh-pages media/ep16_sink_ab_1228/ v2 추가·HTTP 200·MD5 검증
```
