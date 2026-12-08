# 💬 카톡방 요약·프롬프트 방 (work/kakao-room)

오픈채팅 2방(`피클 AI 수익화 연구방`, `AI로 돈버는 사람들 피클 부이VOOY 키링 뮤즈`)에서
**12/08 15:59 이후 새로 올라오는** 요약·프롬프트 원문·이미지/영상을 쌓는 전용 방.
이전 데이터(압축방 `oouuu2.pythonanywhere.com/kakao`)는 가져오지 않는다.

- 페이지: `work/kakao-room/index.html` (작업실 상단 탭 `💬 카톡 요약` → `#kakao`)
- 데이터: `work/kakao_feed.json` (페이지가 `../kakao_feed.json`을 `no-store`로 읽음)
- 미디어: `work/kakao-room/media/` (webp/PNG/MP4. 피드의 `src`는 페이지 기준 상대경로 `media/...`)

## 갱신 방법 (피클3이 직접)

1. `work/kakao_feed.json`만 고치면 새로고침(↻)으로 바로 반영된다. 페이지 수정은 필요 없다.
2. 항목 추가 위치
   - 프롬프트: `items[]`에 `{id, room, at, who, title, text, note, tags[], link}` (id는 `p-1208-1612-1`처럼 고유)
   - 이미지·영상: 파일을 `media/`에 넣고 `media[]`에 `{id, room, at, kind:"image"|"video", src:"media/...", caption, note}`
   - 방 요약: `digests[]`에 `{id, room, at, window, title, summary, lines[{t,who,text}], shots[]}`
   - 공지: `notices[]`에 `{id, room, date, author, pin, title, body, tags[]}`
3. `updated_at`을 갱신 시각으로 바꾼다.
4. 프롬프트 `text`는 **방에 올라온 원문 그대로**(줄바꿈 포함) 넣는다. 요약·의역 금지.
5. 배포: `atr-pages`에서 `git add work/kakao_feed.json work/kakao-room && git commit && git push origin ghpages:gh-pages`
6. 페이지 자체를 고쳤으면 `work/index.html`의 iframe `?v=` 캐시버스터도 올린다.

## 화면

- 필터: 전체 / 피클 AI 수익화 / AI로 돈버는 사람들 / 프롬프트만 / 미디어
- 프롬프트 카드: 원문 + **원클릭 복사** 버튼 + 펼치기
- 공지: `<details>` 접기, 요약 카드: 대화 원문 줄 펼치기
- 미디어: 눌러서 라이트박스(원본 새 창 링크)
