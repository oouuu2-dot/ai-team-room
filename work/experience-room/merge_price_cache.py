#!/usr/bin/env python3
"""누적 가격 캐시(price-cache.json)와 others-open.json 병합기.
규칙:
  - 새 수집값에 가격 8필드 중 하나라도 있으면 새 값으로 캐시 갱신
  - 새 수집값에 가격 8필드가 없으면 캐시 값 유지(마감 연장·재등장 건 보호)
  - 다른 필드 및 신규 미입력 건은 건드리지 않음
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, 'data', 'others-open.json')
CACHE = os.path.join(HERE, 'data', 'price-cache.json')
PFIELDS = ['pr', 'sh', 'pb', 'pbk', 'pbw', 'net', 'psrc', 'pnote']

def main():
    data_path = sys.argv[1] if len(sys.argv) > 1 else DATA
    cache_path = sys.argv[2] if len(sys.argv) > 2 else CACHE
    d = json.load(open(data_path, encoding='utf-8'))
    c = json.load(open(cache_path, encoding='utf-8')) if os.path.exists(cache_path) else {'fields': PFIELDS, 'items': {}}
    cmap = c.get('items', {})
    updated_cache = 0
    restored = 0
    kept_new = 0
    for it in d.get('items', []):
        cid = it.get('id')
        new_p = {f: it[f] for f in PFIELDS if f in it}
        if new_p:
            if cmap.get(cid) != new_p:
                cmap[cid] = new_p
                updated_cache += 1
            kept_new += 1
        elif cid in cmap:
            for f, v in cmap[cid].items():
                it[f] = v
            restored += 1
    c['updated'] = d.get('updated', c.get('updated', ''))
    c['fields'] = PFIELDS
    c['items'] = cmap
    with open(data_path, 'w', encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False, separators=(',', ':'))
    with open(cache_path, 'w', encoding='utf-8') as f:
        json.dump(c, f, ensure_ascii=False, separators=(',', ':'))
    print(f"merged: kept_new={kept_new}, restored_from_cache={restored}, cache_updated={updated_cache}, cache_total={len(cmap)}")

if __name__ == '__main__':
    main()
