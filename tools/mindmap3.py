#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""خريطة ذهنية لكل محاضرة من ملف مصدر مكتوب بإيدي بعد قراءة صفحات المحاضرة نفسها.
المصدر: mindmap-src/<key>.json  {title_ar,title_en,branches:[{ar,en,facts:[...]}]}
الخرج: assets/mindmap/<key>.svg"""
import json, os, re, html, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'mindmap-src')
OUT = os.path.join(ROOT, 'assets', 'mindmap')

def short(s, n):
    s = (s or '').strip()
    if len(s) <= n: return s
    cut = s[:n]
    for sep in ['،', '؛', '. ', ' - ', ':']:
        i = cut.rfind(sep)
        if i > n*0.55: return cut[:i].strip(' ،؛.')
    return cut.rstrip() + '…'

def wrap(t, n):
    words, lines, cur = (t or '').split(' '), [], ''
    for w in words:
        if not cur: cur = w
        elif len(cur) + 1 + len(w) <= n: cur += ' ' + w
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines

def svg(title_ar, title_en, branches, W=780):
    small = W <= 420
    pad = 14 if small else 24
    fs_t = 17 if small else 25
    fs_b = 15 if small else 20
    fs_e = 10.5 if small else 13
    fs_f = 12.5 if small else 15.5
    lh = 18 if small else 22          # ارتفاع سطر النقطة
    per = 50 if small else 58          # عدد الحروف في السطر
    head_h = 64 if small else 104
    bpad_top = 30 if small else 40
    bpad_bot = 12 if small else 16
    gap = 12 if small else 18
    blocks = []
    for b in branches:
        hlines = wrap(b['ar'], 30 if small else 44)[:2]
        elines = wrap(b.get('en',''), 34 if small else 50)[:2] if b.get('en') else []
        lines = [wrap(f, per)[:3] for f in b['facts']]
        hh = len(hlines)*(19 if small else 26) + (len(elines)*(13 if small else 17) if elines else 0) + (16 if small else 20)
        h = hh + sum(len(ls)*lh + 8 for ls in lines) + bpad_bot
        blocks.append((b, hlines, elines, lines, h, hh))
    H = pad + head_h + 14 + sum(h + gap for _, _, _, _, h, _ in blocks) + pad
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="Noto Naskh Arabic, Noto Kufi Arabic, sans-serif" direction="rtl">']
    o.append('<rect width="100%" height="100%" fill="#f2f6f3"/>')
    o.append(f'<rect x="{pad}" y="{pad}" width="{W-2*pad}" height="{head_h}" rx="18" fill="#0f5132"/>')
    o.append(f'<text x="{W/2}" y="{pad+(26 if small else 44)}" text-anchor="middle" fill="#ffffff" font-size="{fs_t}" font-weight="700">{html.escape(short(title_ar,40))}</text>')
    if title_en:
        o.append(f'<text x="{W/2}" y="{pad+(48 if small else 76)}" text-anchor="middle" fill="#bfe3d0" font-size="{fs_e+1}" direction="ltr">{html.escape(short(title_en,52))}</text>')
    y = pad + head_h + 14
    for b, hlines, elines, lines, h, hh in blocks:
        o.append(f'<rect x="{pad}" y="{y}" width="{W-2*pad}" height="{h}" rx="14" fill="#ffffff" stroke="#cfe3d7" stroke-width="1.5"/>')
        o.append(f'<rect x="{W-pad-6}" y="{y}" width="6" height="{h}" rx="3" fill="#0f5132"/>')
        hy = y + (20 if small else 28)
        for k, hl in enumerate(hlines):
            o.append(f'<text x="{W-pad-16}" y="{hy+k*(19 if small else 26)}" text-anchor="start" fill="#0f5132" font-size="{fs_b}" font-weight="700">{html.escape(hl)}</text>')
        ey = hy + (len(hlines)-1)*(19 if small else 26) + (14 if small else 18)
        for k, el in enumerate(elines):
            o.append(f'<text x="{W-pad-16}" y="{ey+k*(13 if small else 17)}" text-anchor="end" fill="#8aa79a" font-size="{fs_e}" direction="ltr">{html.escape(el)}</text>')
        o.append(f'<line x1="{pad+8}" y1="{y+hh-6}" x2="{W-pad-8}" y2="{y+hh-6}" stroke="#e6f0ea" stroke-width="1.5"/>')
        yy = y + hh + (lh if small else lh+2)
        for ls in lines:
            o.append(f'<circle cx="{W-pad-14}" cy="{yy-4}" r="3.2" fill="#8fbfa6"/>')
            for k, line in enumerate(ls):
                o.append(f'<text x="{W-pad-24}" y="{yy+k*lh}" text-anchor="start" fill="#1d3b31" font-size="{fs_f}">{html.escape(line)}</text>')
            yy += len(ls)*lh + 8
        y += h + gap
    o.append('</svg>')
    return '\n'.join(o)

def main():
    os.makedirs(OUT, exist_ok=True)
    index = {}
    for f in sorted(glob.glob(os.path.join(SRC, '*.json'))):
        d = json.load(open(f, encoding='utf-8'))
        key = os.path.basename(f)[:-5]
        open(os.path.join(OUT, key + '.svg'), 'w', encoding='utf-8').write(
            svg(d['title_ar'], d.get('title_en',''), d['branches'], d.get('w', 780)))
        index[key] = {'sid': d.get('sid'), 'title': d['title_ar'], 'file': f'assets/mindmap/{key}.svg',
                      'branches': len(d['branches'])}
    json.dump({'subjects': index}, open(os.path.join(ROOT,'assets','mindmap.json'),'w',encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(index), 'maps')

main()
