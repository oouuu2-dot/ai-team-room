# 두두리 작업실 (통합 웹앱) — 정적 배포본

세 방(한방배포 · 애플파이 스토어방 · 릴스·카드뉴스방)을 위 메뉴 하나로 오가는 통합 화면입니다.
2026-11-30 두두리(@duduli1) 님 비서에게 인수인계받은 `duduli_portal_handoff_20261129.zip`을 GitHub Pages에 올린 것입니다.

- 주소: https://oouuu2-dot.github.io/ai-team-room/work/
- 해시로 바로 열기: `#deploy` / `#store` / `#reels`

## 구성

| 경로 | 내용 |
|---|---|
| `work/index.html` | 통합 화면(공용 헤더 + iframe 3개). 인수인계본의 `work/portal/index.html` |
| `work/sns-deployer/index.html` | 🚀 한방배포 |
| `work/store-room/index.html` | 🛍️ 애플파이 스토어방 |
| `work/reels-cardnews-room/index.html` | 🎬 릴스·카드뉴스방 |

각 방은 외부 라이브러리 없는 단일 HTML입니다(이미지·CDN·추적 없음). 저장은 브라우저 localStorage(같은 기기에서만).

## 인수인계본과 다른 점 (정적 배포용 수정)

1. `portal/index.html` → `work/index.html` 로 올려 주소를 `/work/` 하나로 맞췄고, iframe 경로를 `../sns-deployer/` → `./sns-deployer/` 로 바꿨습니다.
2. `sns-deployer/index.html`의 `ON_SERVER` 판정에 github.io 제외를 넣었습니다. 서버 API가 없는 정적 호스팅에서 `/api/*` 요청이 404로 뜨지 않게, `file://`로 열 때와 같은 동작(예시 데이터)이 되도록 한 줄 수정입니다.
3. 채널 연결 표시에 있던 Gmail 주소를 `oouuu1@****` / `oouuu2@****` 로 가렸습니다(공개 페이지이므로).

## 올리지 않은 것

`server.py`·`deployer/`·`data/`·`docs/`·각 방의 README는 올리지 않았습니다. 정적 화면에는 필요 없고, 계정·비밀번호 관련 내부 메모가 들어 있기 때문입니다.
드라이브 목록 불러오기·실제 예약 제출 같은 서버 기능은 이 주소에서 동작하지 않습니다(정적으로 되는 부분만 동작).

## 갱신 방법

방 파일이 새로 오면 `work/<방>/index.html`만 교체해 push하면 됩니다. 통합 화면 자체가 바뀌면 `work/index.html`을 교체하고 iframe `data-src` 세 줄만 `./<방>/index.html?embed=1`로 맞춰 주세요.
