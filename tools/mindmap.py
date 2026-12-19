#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""خريطة ذهنية لكل محاضرة — من نص البنك/الامتحانات نفسه، مفيش محتوى مخترع.
كل محاضرة: عنوان في النص + 3-5 فروع، كل فرع 2-4 نقط قصيرة مأخوذة من شرح الأسئلة."""
import json, re, os, sys, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'mindmap')

def clean(t):
    t = re.sub(r'^\s*ليه\s*صح\s*[:：]\s*', '', t or '')
    t = re.split(r'ليه\s*الباقي\s*غلط|•', t)[0]
    t = re.sub(r'\s+', ' ', t).strip()
    return t

def short(t, n=64):
    t = t.strip()
    if len(t) <= n: return t
    cut = t[:n]
    for sep in ['،', ' - ', ':', '؛', '. ']:
        i = cut.rfind(sep)
        if i > n*0.5: return cut[:i].strip()
    return cut.rstrip() + '…'

STOP = set('في من على اللي اللي هو هي عن مع أو إن أن الـ the of and to in is are'.split())

def words(t):
    return [w for w in re.findall(r'[\w\u0600-\u06FF]+', t.lower()) if len(w) > 2 and w not in STOP]

def cluster(points, k=4):
    """تجميع بسيط بالكلمات المشتركة: كل نقطة تروح للفرع اللي بيشاركها أكتر كلمة."""
    if not points: return []
    k = min(k, max(1, len(points)//2 or 1))
    seeds = []
    for p in points:
        ws = set(words(p[1]))
        best, bi = 0, None
        for i, s in enumerate(seeds):
            sc = len(ws & s)
            if sc > best: best, bi = sc, i
        if bi is not None and best > 0 and len(seeds[bi]) < 12:
            seeds[bi] |= ws
        elif len(seeds) < k:
            seeds.append(set(ws))
        else:
            seeds[0] |= ws
    groups = [[] for _ in seeds]
    for p in points:
        ws = set(words(p[1]))
        sc = [len(ws & s) for s in seeds]
        groups[sc.index(max(sc))].append(p)
    return [g for g in groups if g]

def svg(title, branches, sub=None):
    W = 780
    pad = 26
    head_h = 128
    row_h = 42
    gap = 26
    heights = [max(1, len(b)) * row_h + 54 for b in branches]
    H = head_h + sum(heights) + gap * len(branches) + pad + 26
    o = []
    o.append(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="Noto Naskh Arabic, Noto Kufi Arabic, sans-serif">')
    o.append('<rect width="100%" height="100%" fill="#f4f7f3"/>')
    # head
    o.append(f'<rect x="{pad}" y="{pad}" width="{W-2*pad}" height="{head_h-28}" rx="22" fill="#0f5132"/>')
    o.append(f'<text x="{W/2}" y="{pad+46}" text-anchor="middle" fill="#fff" font-size="26" font-weight="700">{html.escape(short(title,52))}</text>')
    if sub:
        o.append(f'<text x="{W/2}" y="{pad+76}" text-anchor="middle" fill="#bfe3d0" font-size="16">{html.escape(sub)}</text>')
    y = head_h + 6
    o.append(f'<line x1="{W/2}" y1="{pad+head_h-28}" x2="{W/2}" y2="{y}" stroke="#7fb79b" stroke-width="4"/>')
    for bi, b in enumerate(branches):
        bh = max(1, len(b)) * row_h + 54
        # branch box
        o.append(f'<rect x="{pad}" y="{y}" width="{W-2*pad}" height="{bh-18}" rx="18" fill="#ffffff" stroke="#cfe3d7" stroke-width="2"/>')
        o.append(f'<circle cx="{pad+30}" cy="{y+30}" r="15" fill="#0f5132"/>')
        o.append(f'<text x="{pad+30}" y="{y+36}" text-anchor="middle" fill="#fff" font-size="15" font-weight="700">{bi+1}</text>')
        label = b[0][0]
        o.append(f'<text x="{W-pad-16}" y="{y+36}" text-anchor="end" fill="#0f5132" font-size="19" font-weight="700">{html.escape(short(label,46))}</text>')
        o.append(f'<line x1="{pad+52}" y1="{y+52}" x2="{W-pad-14}" y2="{y+52}" stroke="#e4efe8" stroke-width="2"/>')
        yy = y + 78
        for p in b:
            o.append(f'<circle cx="{W-pad-28}" cy="{yy-5}" r="4" fill="#7fb79b"/>')
            o.append(f'<text x="{W-pad-42}" y="{yy}" text-anchor="end" fill="#12312a" font-size="16">{html.escape(short(p[1],58))}</text>')
            yy += row_h
        y += bh + gap - 8
    o.append('</svg>')
    return '\n'.join(o)

def main():
    qb = json.load(open(os.path.join(ROOT,'assets','qbank.json'), encoding='utf-8'))['subjects']
    os.makedirs(OUT, exist_ok=True)
    index = {}
    for s in qb:
        sid = s['id']; pts = []
        for qz in s['quizzes']:
            rng = [q for q in s['q'] if ('i0' in qz and qz['i0'] <= q['n']-1 <= qz['i1']) or ('r' in qz and any(a <= q['n']-1 <= b for a,b in qz['r']))]
            items = [(clean(q.get('why') or ''), clean(q.get('why') or '') or (q.get('o')[q['a']] if isinstance(q.get('a'),int) else '')) for q in rng]
            items = [i for i in items if i[1]]
            if not items: continue
            groups = cluster(items, 4)
            tstop = set(words(qz['n']))
            branches = []
            for g in groups:
                freq = {}
                for it in g:
                    for w in words(it[1]):
                        if w in tstop: continue
                        freq[w] = freq.get(w, 0) + 1
                top = sorted(freq.items(), key=lambda kv: (-kv[1], -len(kv[0])))[:3]
                label = ' \u00b7 '.join(w for w, _ in top) if top else g[0][1]
                branches.append([(label, it[1]) for it in g[:4]])
            fn = f'{sid}-{len(index.get(sid,[]))+1}.svg'
            index.setdefault(sid, []).append({'title': qz['n'], 'file': f'assets/mindmap/{fn}', 'branches': len(branches)})
            open(os.path.join(OUT, fn), 'w', encoding='utf-8').write(svg(qz['n'], branches, s['name']))
    json.dump({'build': 'camps-v449', 'subjects': index}, open(os.path.join(ROOT,'assets','mindmap.json'),'w',encoding='utf-8'), ensure_ascii=False, indent=1)
    print({k: len(v) for k, v in index.items()})

main()
