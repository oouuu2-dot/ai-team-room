# 두두리 작업실 (통합 웹앱) — 정적 배포본

다섯 방(한방배포 · 애플파이 스토어방 · 릴스·카드뉴스방 · 드레쓰 & 스레드 분석방 · 카톡 압축방)을 위 메뉴 하나로 오가는 통합 화면입니다.
2026-11-30 두두리(@duduli1) 님 비서에게 인수인계받은 `duduli_portal_handoff_20261129.zip`을 GitHub Pages에 올린 것이고,
같은 날 똑똑이님 지시로 분석방·카톡 압축방 두 탭을 더 붙였습니다.

- 주소: https://oouuu2-dot.github.io/ai-team-room/work/
- 해시로 바로 열기: `#deploy` / `#store` / `#reels` / `#dreath` / `#kakao`

## 구성

| 경로 | 내용 |
|---|---|
| `work/index.html` | 통합 화면(공용 헤더 + iframe 3개). 인수인계본의 `work/portal/index.html` |
| `work/sns-deployer/index.html` | 🚀 한방배포 |
| `work/store-room/index.html` | 🛍️ 애플파이 스토어방 |
| `work/reels-cardnews-room/index.html` | 🎬 릴스·카드뉴스방 |
| `index.html`(저장소 루트) | 🧵 드레쓰 & 스레드 분석방 — 작업실에서는 `../index.html`을 iframe으로 그대로 띄웁니다(원본 유지) |
| `https://oouuu2.pythonanywhere.com/kakao` | 💬 카톡 압축방 — 다른 서버라 iframe 임베드(상단에 `새 창에서 크게 열기` 버튼) |

각 방은 외부 라이브러리 없는 단일 HTML입니다(이미지·CDN·추적 없음). 저장은 브라우저 localStorage(같은 기기에서만).

## 인수인계본과 다른 점 (정적 배포용 수정)

1. `portal/index.html` → `work/index.html` 로 올려 주소를 `/work/` 하나로 맞췄고, iframe 경로를 `../sns-deployer/` → `./sns-deployer/` 로 바꿨습니다.
2. `sns-deployer/index.html`의 `ON_SERVER` 판정에 github.io 제외를 넣었습니다. 서버 API가 없는 정적 호스팅에서 `/api/*` 요청이 404로 뜨지 않게, `file://`로 열 때와 같은 동작(예시 데이터)이 되도록 한 줄 수정입니다.
3. 채널 연결 표시에 있던 Gmail 주소를 `oouuu1@****` / `oouuu2@****` 로 가렸습니다(공개 페이지이므로).

## 올리지 않은 것

`server.py`·`deployer/`·`data/`·`docs/`·각 방의 README는 올리지 않았습니다. 정적 화면에는 필요 없고, 계정·비밀번호 관련 내부 메모가 들어 있기 때문입니다.
드라이브 목록 불러오기·실제 예약 제출 같은 서버 기능은 이 주소에서 동작하지 않습니다(정적으로 되는 부분만 동작).

## 갱신 방법

방 파일이 새로 오면 `work/<방>/index.html`만 교체해 push하면 됩니다. 통합 화면 자체가 바뀌면 `work/index.html`을 교체하고 iframe `data-src` 줄을 `./<방>/index.html?embed=1`로 맞춰 주세요.

## 외부 임베드 실측 (2026-11-30)

- `https://oouuu2.pythonanywhere.com/kakao` 응답 헤더에 `X-Frame-Options`·`Content-Security-Policy`가 없어 iframe 임베드가 됩니다.
- 같은 서버의 `/kakao/api/*`(rooms·digests·links·messages)는 `Access-Control-Allow-Origin`을 주지 않아 다른 출처(github.io)에서 `fetch`로 읽을 수 없습니다. 그래서 카톡 탭은 API 카드가 아니라 iframe입니다.
- 드레쓰 분석방은 같은 출처(`/ai-team-room/index.html`)라 iframe으로 바로 뜨고, 원본은 손대지 않았습니다.
