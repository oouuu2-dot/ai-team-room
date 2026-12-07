#!/usr/bin/env python3
"""리뷰플레이스(reviewplace.co.kr) 모집중 캠페인 수집기
 — 2026-12-07 피클4 작성. others-open.json 의 s:"rp" 항목을 최신으로 만든다.

무엇을 모으나
  GET /theme/rp/_ajax_cmp_list_tpl.php?device=pc&rpage=N (로그인 없이 공개)
  → 캠페인 카드: id · 제목([채널] 장소/브랜드 제품) · D-day · 신청/모집 인원 · 썸네일

실행
  cd work/experience-room && python3 collect_rp.py         # 수집 → JSON 갱신
  python3 collect_rp.py --dry                              # 파일은 안 쓰고 요약만

주의
  · 마감일은 카드에 'D-n' 형식만 있어 수집일 + n 으로 계산한다.
  · 두 자리 이상 D-day(예: D-30)도 처리하지만, 사이트가 목록에서 지난 캠페인은 뺀다.
"""
import datetime
import json
import os
import re
import sys
import time
import urllib.request

BASE = 'https://www.reviewplace.co.kr'
AJAX = BASE + '/theme/rp/_ajax_cmp_list_tpl.php?device=pc&rpage=%d'
HDRS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    'Referer': BASE + '/pr/',
}
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'data', 'others-open.json')

CHANNEL_TOKENS = {
    '구매평': 'purchase', '릴스': 'reels', '클립': 'clip', '블로그': 'blog',
    '인스타': 'insta', '인스타그램': 'insta', '유튜브': 'yt',
    '숏츠': 'short', '쇼츠': 'short', '방문': 'visit', '기자단': 'visit',
}


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=HDRS), timeout=30) as r:
        return r.read().decode('utf-8', 'replace')


def text_of(chunk):
    s = re.sub(r'<svg.*?</svg>', ' ', chunk, flags=re.S)
    s = re.sub(r'<[^>]+>', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()


def parse_cards(html, today):
    out = []
    for chunk in html.split("<div class='item'>")[1:]:
        m = re.search(r"href='/pr/\?id=(\d+)", chunk)
        if not m:
            continue
        cid = m.group(1)
        img = re.search(r'<img src="([^"]+)"', chunk)
        t = text_of(chunk)
        # 제목: [토큰] ... (앞쪽 대괄호 토큰들)
        toks = re.findall(r'\[([^\]]+)\]', t)
        chans, places = [], []
        for tk in toks:
            key = CHANNEL_TOKENS.get(tk.strip())
            if key:
                if key not in chans:
                    chans.append(key)
            else:
                places.append(tk.strip())
        # 첫 대괄호 앞까지의 잡음(NEW/D-day) 제거한 제목
        mt = re.search(r'((?:\[[^\]]+\]\s*)+)(.+?)\s+(?:D\s*-\s*\d+|D-DAY|오늘\s*마감|신청\s*\d+)', t)
        title = mt.group(2).strip() if mt else ''
        if not title:
            mt2 = re.search(r'((?:\[[^\]]+\]\s*)+)(.+?)(?:\s{2,}|$)', t)
            title = mt2.group(2).strip() if mt2 else t[:60]
        ap = re.search(r'신청\s*([\d,]+)\s*/\s*([\d,]+)\s*명', t)
        a = int(ap.group(1).replace(',', '')) if ap else 0
        n = int(ap.group(2).replace(',', '')) if ap else 0
        dd = re.search(r'D\s*-\s*(\d+)', t)
        if dd:
            days = int(dd.group(1))
        elif re.search(r'D-DAY|오늘\s*마감', t):
            days = 0
        else:
            days = 14          # 표기가 없으면 보수적으로 '모름' → 목록 뒤로
        e = (today + datetime.timedelta(days=days)).isoformat()
        out.append({
            'id': 'rp' + cid, 's': 'rp',
            'b': (places[0] if places else ''),
            'p': title[:90], 'n': n, 'a': a, 'e': e,
            't': chans,
            'img': img.group(1) if img else '',
            'u': BASE + '/pr/?id=' + cid,
        })
    return out


def main():
    dry = '--dry' in sys.argv
    today = datetime.date.today()
    seen, items = {}, []
    empty = 0
    for page in range(0, 20):
        try:
            html = get(AJAX % page)
        except Exception as e:  # noqa: BLE001
            sys.stderr.write(f'  ! page {page} 실패: {e}\n')
            break
        got = parse_cards(html, today)
        fresh = [x for x in got if x['id'] not in seen]
        for x in fresh:
            seen[x['id']] = 1
        items.extend(fresh)
        sys.stderr.write(f'  page {page}: {len(got)}건 (새 {len(fresh)}건, 누적 {len(items)})\n')
        if not got:
            empty += 1
            if empty >= 2:
                break
        time.sleep(0.3)
    # 오늘 이후 마감만
    items = [x for x in items if x['e'] >= today.isoformat()]
    items.sort(key=lambda x: (x['e'], -x['a']))
    summary = {
        'collected_at': time.strftime('%Y-%m-%d %H:%M'),
        'count': len(items),
        'by_deadline': {},
        'by_channel': {},
    }
    for it in items:
        summary['by_deadline'][it['e']] = summary['by_deadline'].get(it['e'], 0) + 1
        for t in it['t']:
            summary['by_channel'][t] = summary['by_channel'].get(t, 0) + 1
    print(json.dumps(summary, ensure_ascii=False, indent=1))
    if dry:
        return
    old = {'sites': {'rp': '리뷰플레이스', 'tq': '택배의여왕', 'rn': '리뷰노트'}, 'items': []}
    if os.path.exists(OUT):
        old = json.load(open(OUT, encoding='utf-8'))
    keep = [x for x in old.get('items', []) if x.get('s') != 'rp']
    out = {'updated': summary['collected_at'], 'sites': old.get('sites', {}), 'items': keep + items}
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
    sys.stderr.write(f'저장: {OUT} (rp {len(items)}건 · 다른 사이트 {len(keep)}건 유지)\n')


if __name__ == '__main__':
    main()
