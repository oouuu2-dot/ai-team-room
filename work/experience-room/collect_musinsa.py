#!/usr/bin/env python3
"""무신사 체험단(preuser) 모집중 목록 수집기
 — 2026-12-08 피클4 작성. data/musinsa-open.json 을 최신으로 만든다.

무엇을 모으나 (공개 JSON API 두 개)
  1) /preuser/api/v1/event/count                       → {"data": 273}  모집중 전체 건수
  2) /preuser/api/v1/event/events?page=1&size=100      → data.content[] 캠페인 목록
     (page 1부터, data.content 가 비거나 totalOpen 이상 모이면 종료)
  → state == "OPEN" 인 항목만 data/musinsa-open.json 의 items 로 저장한다.

실행
  cd work/experience-room && python3 collect_musinsa.py        # 수집 → JSON 갱신
  python3 collect_musinsa.py --dry                            # 파일은 안 쓰고 요약만

주의
  · 이미지(mainImage)는 CDN 전체 URL 로 내려오지만 보드(index.html)는 THUMB_BASE 뒤에
    파일명을 붙여 쓰므로 접두사를 떼고 파일명만 저장한다.
  · 0건으로 끝나면(API 변경·차단) 기존 파일을 덮어쓰지 않고 그대로 둔다.
"""
import json, os, sys, time
import urllib.request
from datetime import datetime

try:
    from zoneinfo import ZoneInfo
    KST = ZoneInfo('Asia/Seoul')
except Exception:                                    # zoneinfo 없으면 UTC+9 고정
    from datetime import timedelta, timezone
    KST = timezone(timedelta(hours=9))

BASE = 'https://www.musinsa.com/preuser'
PATH_COUNT = '/api/v1/event/count'
PATH_EVENTS = '/api/v1/event/events'
HDRS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    'Accept': 'application/json',
    'Referer': 'https://www.musinsa.com/preuser/main',
}
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'data', 'musinsa-open.json')

IMG_BASE = 'https://image.msscdn.net/thumbnails/community/preuser/images/'
SOURCE = 'https://www.musinsa.com/preuser/main (모집중 목록)'
PAGE_SIZE = 100
MAX_PAGE = 50


def get_json(url):
    req = urllib.request.Request(url, headers=HDRS)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode('utf-8', 'replace'))


def total_open():
    d = get_json(BASE + PATH_COUNT)
    v = d.get('data')
    return int(v) if isinstance(v, (int, float)) else 0


def list_events(total):
    seen, items, page = set(), [], 1
    while page <= MAX_PAGE:
        d = get_json(f'{BASE}{PATH_EVENTS}?page={page}&size={PAGE_SIZE}')
        data = d.get('data') or {}
        content = data.get('content') or []
        sys.stderr.write(f'  목록 page {page}: {len(content)}건 (누적 {len(items)})\n')
        for ev in content:
            eid = ev.get('id')
            if eid in seen:
                continue
            seen.add(eid)
            items.append(ev)
        if not content or not data.get('hasNext') or len(items) >= total:
            break
        page += 1
        time.sleep(0.3)
    return items


def img_name(ev):
    u = ev.get('mainImage') or ''
    if u.startswith(IMG_BASE):
        u = u[len(IMG_BASE):]
    return u.split('?')[0]


def to_item(ev):
    return {
        'id': 'm' + str(ev.get('id')),
        'b': (ev.get('brand') or {}).get('name', ''),
        'p': ev.get('name', ''),
        'n': ev.get('recruitmentCount') or 0,
        'a': ev.get('applicantsCount') or 0,
        'e': ev.get('endDate', ''),
        'img': img_name(ev),
    }


def main():
    dry = '--dry' in sys.argv
    sys.stderr.write('무신사 모집중 건수 확인…\n')
    try:
        total = total_open()
    except Exception as e:
        total = 0
        sys.stderr.write(f'  ! count API 실패: {e}\n')
    sys.stderr.write(f'  totalOpen: {total}\n')

    sys.stderr.write('무신사 모집중 목록 수집…\n')
    events = list_events(total or PAGE_SIZE * MAX_PAGE)

    items = [to_item(ev) for ev in events if ev.get('state') == 'OPEN']
    items.sort(key=lambda x: (x['e'], -x['a']))      # 마감 빠른 순 · 동일 마감은 신청자 많은 순

    summary = {
        'updated': datetime.now(KST).strftime('%Y-%m-%d %H:%M'),
        'source': SOURCE,
        'totalOpen': total,
        'count': len(items),
        'by_deadline': {},
    }
    for it in items:
        k = it['e'] or '?'
        summary['by_deadline'][k] = summary['by_deadline'].get(k, 0) + 1
    print(json.dumps(summary, ensure_ascii=False, indent=1))

    if dry:
        return
    if not items:
        sys.stderr.write('  ! 0건 — 기존 파일 유지 (덮어쓰지 않음)\n')
        sys.exit(1)
    out = {k: summary[k] for k in ('updated', 'source', 'totalOpen', 'count')}
    out['items'] = items
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, indent=1)   # 기존 파일과 같은 1칸 들여쓰기(사람이 읽는 diff)
    sys.stderr.write(f'저장: {OUT} (OPEN {len(items)}건 · totalOpen {total})\n')


if __name__ == '__main__':
    main()
