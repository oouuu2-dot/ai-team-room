#!/usr/bin/env python3
"""택배의여왕(tqueens.net) /taste 모집중 캠페인 수집기
 — 2026-12-04 피클4 작성. others-open.json 의 s:"tq" 항목을 최신으로 만든다.

무엇을 모으나
  1) /taste/taste_list (POST, page 1..) → 모집중 캠페인 카드 전부 (id·제목·썸네일·D-day)
  2) 각 /taste/<id> 상세 페이지 →
       - 채널 칩: 제목의 [구매평]·[릴스]·[클립] + SNS 배지 아이콘(sns-nv-blog / sns-ins …)
       - 신청 기간(마감일) · 신청인원/모집인원 · 제공 내역
  결과를 data/others-open.json 의 tq 항목만 교체한다 (리뷰플레이스·리뷰노트는 그대로).

실행
  cd work/experience-room && python3 collect_tq.py        # 수집 → JSON 갱신
  python3 collect_tq.py --dry                            # 파일은 안 쓰고 요약만

주의
  · 이미지 CDN(dq-files.gcdn.ntruss.com)은 github.io 리퍼러를 403으로 막는다.
    보드 쪽 <img> 에 referrerpolicy="no-referrer" 가 반드시 걸려 있어야 썸네일이 뜬다.
  · 모집중 목록은 D-2~D-6 만 내려온다(사이트가 지난 캠페인은 목록에서 뺀다).
"""
import json, re, sys, time, html as H, os
import urllib.request

BASE = 'https://tqueens.net'
HDRS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    'X-Requested-With': 'XMLHttpRequest',
    'Referer': BASE + '/taste',
}
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'data', 'others-open.json')

# 캠페인 제목 [ ] 안의 채널 토큰 → 보드 태그
CHANNEL_TOKENS = {
    '구매평': 'purchase', '릴스': 'reels', '클립': 'clip', '블로그': 'blog',
    '인스타': 'insta', '인스타그램': 'insta', '유튜브': 'yt',
    '숏츠': 'short', '쇼츠': 'short', '방문': 'visit',
}
# 상세 페이지 SNS 배지 아이콘 class → 보드 태그
SNS_ICON = {
    'sns-nv-blog': 'blog', 'sns-nv': 'blog', 'sns-blog': 'blog',
    'sns-ins': 'insta', 'sns-instagram': 'insta',
    'sns-yt': 'yt', 'sns-youtube': 'yt',
    'sns-th': 'threads', 'sns-tk': 'tiktok', 'sns-clip': 'clip',
}
NON_BRAND = set(CHANNEL_TOKENS) | {'프리미엄', '랜덤픽', '체험단', '포인트', 'SNS'}


def get(url, data=None):
    req = urllib.request.Request(url, data=data, headers=HDRS, method='POST' if data is not None else 'GET')
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode('utf-8', 'replace')


def clean_text(s):
    """HTML 조각 → 한 줄 텍스트. 주석(<!--) 이후는 버린다."""
    s = s.split('<!--')[0]
    s = re.sub(r'<[^>]+>', ' ', s)
    return re.sub(r'\s+', ' ', H.unescape(s)).strip()


def list_cards():
    cards, page = {}, 1
    while page <= 60:
        d = json.loads(get(f'{BASE}/taste/taste_list?area1=&area2=&cate=&page={page}&query=&deal=', b''))
        layout = d.get('layout') or ''
        starts = [m.start() for m in re.finditer(r'<a class="qz-dq-card__link quarter" href="/taste/\d+"', layout)]
        starts.append(len(layout))
        for a, b in zip(starts, starts[1:]):
            chunk = layout[a:b]
            m = re.search(r'href="/taste/(\d+)" title="([^"]*)"', chunk)
            if not m:
                continue
            img = re.search(r'<img src="([^"]+)"', chunk)
            cards[m.group(1)] = {
                'id': m.group(1),
                'title': m.group(2).replace(' 신청하기', '').strip(),
                'img': img.group(1) if img else '',
            }
        sys.stderr.write(f'  목록 page {page}: 누적 {len(cards)}건\n')
        if not d.get('has_next') or not starts[1:]:
            break
        page += 1
        time.sleep(0.3)
    return cards


def parse_detail(cid, h):
    out = {'id': f'tq{cid}'}
    m = re.search(r'<h4 class="qz-h5-kr[^"]*">\s*<strong class="keep-a">(.*?)</strong>', h, re.S)
    raw = clean_text(m.group(1)) if m else ''
    toks = [t.strip() for t in re.findall(r'\[([^\]]+)\]', raw)]
    brands = [t for t in toks if t not in CHANNEL_TOKENS and t not in NON_BRAND]
    out['b'] = brands[0] if brands else ''
    out['p'] = re.sub(r'^(\[[^\]]*\]\s*)+', '', raw).strip()
    ch = []
    for t in toks:                                  # 제목 채널 칩
        k = CHANNEL_TOKENS.get(t)
        if k and k not in ch:
            ch.append(k)
    sm = re.search(r'id="DetailSNSTypeBadge"(.*?)</aside>', h, re.S)   # SNS 배지 아이콘
    for cls in re.findall(r'qz-ico[^"]*?(sns-[a-z0-9\-]+)', sm.group(1) if sm else ''):
        k = SNS_ICON.get(cls.split('--')[0].split('-w')[0])
        if k and k not in ch:
            ch.append(k)
    out['t'] = ch
    per = re.search(r'신청 기간</strong></h6>.*?(\d{2}\.\d{2}\.\d{2})\s*[–\-~]\s*(\d{2}\.\d{2}\.\d{2})', h, re.S) \
        or re.search(r'(\d{2}\.\d{2}\.\d{2})\s*[–\-~]\s*(\d{2}\.\d{2}\.\d{2})', h)
    if per:
        sy, sm_, sd = per.group(1).split('.'); ey, em, ed = per.group(2).split('.')
        out['start'] = f'20{sy}-{sm_}-{sd}'
        out['e'] = f'20{ey}-{em}-{ed}'
    ap = re.search(r'<span class="apply_data[^"]*"[^>]*>\s*([\d,]+)\s*</span>\s*/\s*([\d,]+)\s*명', h) \
        or re.search(r'([\d,]+)\s*/\s*([\d,]+)\s*명', clean_text(h))
    if ap:
        out['a'] = int(ap.group(1).replace(',', ''))
        out['n'] = int(ap.group(2).replace(',', ''))
    dm = re.search(r'제공 내역</strong>.*?</h5>(.*?)(?:참여 전 필수 확인사항|구매 링크|포인트 지급)', h, re.S)
    if dm:
        out['d'] = re.sub(r'^(내용 펼쳐보기|펼쳐보기)\s*', '', clean_text(dm.group(1)))[:120].strip()
    out['u'] = f'{BASE}/taste/{cid}'
    return out


def main():
    dry = '--dry' in sys.argv
    sys.stderr.write('택배의여왕 모집중 목록 수집…\n')
    cards = list_cards()
    sys.stderr.write(f'상세 {len(cards)}건 수집…\n')
    items = []
    for i, (cid, c) in enumerate(cards.items(), 1):
        try:
            it = parse_detail(cid, get(f'{BASE}/taste/{cid}'))
        except Exception as e:
            sys.stderr.write(f'  ! {cid} 실패: {e}\n')
            continue
        it['s'] = 'tq'
        it['img'] = c.get('img', '')
        items.append(it)
        if i % 10 == 0:
            sys.stderr.write(f'  {i}/{len(cards)}\n')
        time.sleep(0.2)
    items.sort(key=lambda x: (x.get('e', ''), -(x['a'] / x['n'] if x.get('n') else 0)))
    summary = {
        'collected_at': time.strftime('%Y-%m-%d %H:%M'),
        'count': len(items),
        'by_deadline': {},
        'by_channel': {},
    }
    for it in items:
        summary['by_deadline'][it.get('e', '?')] = summary['by_deadline'].get(it.get('e', '?'), 0) + 1
        for t in it['t']:
            summary['by_channel'][t] = summary['by_channel'].get(t, 0) + 1
    print(json.dumps(summary, ensure_ascii=False, indent=1))
    if dry:
        return
    old = {'sites': {'rp': '리뷰플레이스', 'tq': '택배의여왕', 'rn': '리뷰노트'}, 'items': []}
    if os.path.exists(OUT):
        old = json.load(open(OUT, encoding='utf-8'))
    keep = [x for x in old.get('items', []) if x.get('s') != 'tq']
    out = {'updated': summary['collected_at'], 'sites': old.get('sites', {}), 'items': keep + items}
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
    sys.stderr.write(f'저장: {OUT} (tq {len(items)}건 · 다른 사이트 {len(keep)}건 유지)\n')


if __name__ == '__main__':
    main()
