# 실링홈 15편 v3_white — BGM 볼륨 대폭 축소 재믹스 비교 (v2 → v3)

- 요청: 대표님 `#49931` "배경 소리가 너무 커." (v2_white `ep15_entry_v2_white_kr_ad.mp4`)
- 방법: `work/ep15_entry_v3/remix_v3.py` — v1/v2 `render.py build_audio`와 동일 파이프라인·동일 `voice.wav`(TTS)·동일 BGM(`bgm_v4`, 120 BPM 자체 합성)·동일 SFX 이벤트에서 **BGM 덕킹 값만 `BGM_DUCK_DB` −14.05 → −25.05 dB** (무음 gap boost +6 dB 유지) → loudnorm 2-pass `TARGET −14.4 LUFS / TP −1.5 dBFS / LRA 11`.
- 재현 검증: 같은 스크립트에 v2 파라미터(−14.05)를 넣어 만든 mix.wav의 MD5가 v2 원본 `3bfe28c8dddf3cf73912ac30a02ce67e`와 **완전 일치** (차이 −223 dB) → v3는 BGM 게인 한 곳만 바뀐 것 확인.
- 비디오: `ep15_entry_v2_white_kr_ad.mp4`의 H.264 스트림을 `-c:v copy`로 그대로 재사용 (영상 스트림 MD5 `4077e71452d45a79ee64f923e714481f` 동일, 879f · 29.300s, 프레임·자막·흰 카드·싱크 100% 동일).

## BGM·보이스 실측 비교표 (dBFS · RMS)

| 항목 | v2_white | v3_white | 변화 (v3 − v2) |
|---|---:|---:|---:|
| BGM 덕킹 설정 `BGM_DUCK_DB` | −14.05 dB | −25.05 dB | **−11.00 dB** |
| 보이스 활성 구간 RMS (프리믹스 실측) | −18.05 | −18.05 | 0.00 |
| 말소리 구간 BGM RMS (프리믹스 실측) | −32.05 | −43.05 | −11.00 dB |
| **보이스 대비 BGM 차이 — 말소리 구간 (실측)** | **−14.00 dB** | **−25.00 dB** | **−11.00 dB (분리 14 → 25 dB)** |
| 무음(gap) 구간 BGM RMS (프리믹스 실측) | −26.07 | −37.07 | −11.00 dB |
| 무음 구간 BGM vs 보이스 활성 차이 | −8.02 dB | −19.02 dB | −11.00 dB |
| 최종 음원 환산 보이스 활성 RMS | −14.99 | −15.72 | −0.73 dB |
| 최종 음원 환산 말소리 구간 BGM RMS | −28.99 | −40.72 | −11.73 dB |
| 최종 음원 환산 gap BGM RMS | −23.01 | −34.74 | −11.73 dB |
| **mp4 디코드 실측 gap(무음) 구간 RMS** | −20.64 | −32.38 | **−11.74 dB** |
| 전체 라우드니스 ebur128 I (정밀) | −14.451 LUFS (표기 −14.5) | −14.444 LUFS (표기 −14.4) | +0.007 LU |
| loudnorm `input_i` (mp4) | −14.74 LUFS | −14.74 LUFS | 0.00 |
| True Peak (loudnorm / ebur128) | −1.35 / −1.4 dBFS | −1.87 / −1.9 dBFS | −0.52 dB |
| LRA (ebur128) | 2.0 LU | 2.6 LU | +0.6 LU |
| 오디오 스트림 MD5 (AAC) | `a5870de0a7d6bfad0e62517d4514d015` | `e4f1128102bd222048e56cd559cea578` | 변경 |
| 영상 스트림 MD5 (H.264) | `4077e71452d45a79ee64f923e714481f` | `4077e71452d45a79ee64f923e714481f` | **동일 (`-c:v copy`)** |

- SFX(후킹 임팩트 1 · whoosh 38 · pop 19 · ding 1 = 59개): v1과 동일 이벤트·동일 절대 피크 타깃(−11.0 / −15.0 / −12.5 / −13.0 dBFS)으로 게인 재수렴 — 평균 오차 0.00 dB(최대 0.25 dB). SFX 위치·음량 변화 없음.
- 보이스(TTS `voice.wav`)는 바이트 동일 — 발화·자막 싱크 변화 없음(`sync_ep15_v3.md`: exit 0 / PASS 8/8).
- 요약: **BGM만 말소리 대비 −14.0 dB → −25.0 dB로 11 dB 내려**(최종 음원 절대 레벨 −11.7 dB, mp4 디코드 실측 −11.74 dB), 보이스가 압도적으로 또렷하게 들리는 잔잔한 깔림. 전체 라우드니스는 v2와 동일(−14.74 LUFS, ebur128 −14.44 vs v2 −14.45)이며 TP −1.87 dBFS ≤ −1.0 dBFS.

## 파일
- `work/ep12_13_14_white/ep15_entry_v3_white_kr_ad.mp4` · 29.300s · 879f · 13,087,246 B · MD5 `d7866b1dccf8af2ffed3841b7326d401`
- `work/ep15_entry_v3/remix_v3.py` · `compare_v2_v3.json` · `sfx_manifest_v3.json` · `sync_ep15_v3.md` · `build_v3/mix_v3.wav` (MD5 `d3cddc9bcea27bee81cdb8d442116406`)
