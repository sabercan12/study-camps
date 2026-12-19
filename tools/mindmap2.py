#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""خريطة ذهنية لكل محاضرة، مبنية من نص المحاضرة نفسه (الـPDF في الملخصات).
الفرع = عنوان قسم من المحاضرة (عربي/إنجليزي زي ما هو مكتوب)، والنقط = جُمل القسم نفسه."""
import json, re, os, subprocess, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'mindmap')
AR = re.compile(r'[\u0600-\u06FF]')
LAT = re.compile(r'[A-Za-z]')

def clean(s):
    for ch in ('\u202b','\u202c','\u200e','\u200f','\u2066','\u2067','\u2068','\u2069','\u00a0'):
        s = s.replace(ch, ' ')
    return re.sub(r'\s+', ' ', s).strip()

def pdf_text(p):
    return subprocess.run(['pdftotext', p, '-'], capture_output=True, text=True).stdout

PREFIX = set('بكفوهلءأإآ')
def fix_lamalef(w):
    out, i = [], 0
    while i < len(w):
        if i > 0 and w[i:i+2] == '\u0627\u0644' and w[i-1] not in PREFIX:
            out.append('\u0644\u0627'); i += 2
        else:
            out.append(w[i]); i += 1
    return ''.join(out)

def fixar(s):
    # إصلاح تفكيك لام-ألف اللي بيطلع من الـPDF: األ -> الأ
    for a, b in [('األ', 'الأ'), ('اإل', 'الإ'), ('اآل', 'الآ')]:
        s = s.replace(a, b)
    s = re.sub(r'^\.+\s*', '', s).strip()
    # الـPDF بيكتب لام-ألف مقلوبة (ا+ل بدل ل+ا): غالف -> غلاف، خاليا -> خلايا
    s = ' '.join(fix_lamalef(w) for w in s.split(' '))
    return s

BAD_HEAD = re.compile(r'يسرد|يحدد|يشرح|يذكر|الهدف|أهداف|يقارن|يميز|يوضح|د\.|دكتور|بالعربي|رانيا|نسرين')

def is_ar_only(s): return bool(AR.search(s)) and not LAT.search(s)
def is_lat_only(s): return bool(LAT.search(s)) and not AR.search(s)

def short(s, n):
    s = (s or '').strip()
    if len(s) <= n: return s
    cut = s[:n]
    for sep in ['،','؛','. ',' - ',':']:
        i = cut.rfind(sep)
        if i > n*0.55: return cut[:i].strip(' ،؛.')
    return cut.rstrip()+'…'

def parse(p):
    lines = [clean(l) for l in pdf_text(p).split('\n')]
    lines = [l for l in lines if l]
    title_en = lines[0] if lines else ''
    title_ar = ''
    for l in lines[1:6]:
        if AR.search(l) and len(l) < 70: title_ar = l; break
    topics = []
    for i, l in enumerate(lines):
        if 'Lecture map' in l or 'خريطة المحاضرة' in l:
            for j in range(i+1, min(i+8, len(lines))):
                m = re.match(r'^(.{3,60}?)\s*[—–-]\s*(.+)$', lines[j])
                if m: topics.append((clean(m.group(1)), clean(m.group(2))))
            break
    # نبدأ بعد فهرس المحاضرة عشان الغلاف وأسماء الدكاترة مايدخلوش
    start = 0
    for i, l in enumerate(lines):
        if 'Lecture map' in l or 'خريطة المحاضرة' in l:
            start = i + 1
            while start < len(lines) and re.match(r'^\d{1,2}$', lines[start]): start += 1
            break
    lines = lines[start:] if start else lines
    secs = []
    i = 0
    while i < len(lines)-1:
        a, b = lines[i], lines[i+1]
        if (is_ar_only(a) and is_lat_only(b) and 4 <= len(a) <= 50 and 3 <= len(b) <= 70
                and not re.match(r'^\d+$', a) and not a.startswith('.') and not BAD_HEAD.search(a)):
            body, k = [], i+2
            while k < len(lines):
                n1 = lines[k]
                n2 = lines[k+1] if k+1 < len(lines) else ''
                if (is_ar_only(n1) and is_lat_only(n2) and 4 <= len(n1) <= 50 and 3 <= len(n2) <= 70
                        and not n1.startswith('.') and not BAD_HEAD.search(n1)):
                    break
                if re.match(r'^\d{1,2}$', n1): k += 1; continue
                if AR.search(n1) and len(n1) >= 16:
                    t = fixar(n1)
                    if re.search(r'[0-9A-Za-z\u0660-\u0669\u06F0-\u06F9]', t):
                        t = ''
                    t = re.sub(r'\([^)]*[A-Za-z][^)]*\)', '', t)
                    t = re.sub(r'\s+', ' ', t).strip(' ،.')
                    if len(t) >= 14 and t not in body: body.append(t)
                k += 1
                if len(body) >= 4: break
            if len(body) >= 2:
                ar = fixar(a)
                if any(x['ar'] == ar for x in secs):
                    ar = ar + ' (٢)'
                secs.append({'ar': ar, 'en': b, 'body': body})
            i = k
        else:
            i += 1
    return {'title_en': title_en, 'title_ar': fixar(title_ar), 'topics': topics, 'secs': secs}

def svg(title_ar, title_en, branches):
    W, pad, head_h, row_h, gap = 780, 24, 150, 52, 18
    heights = [max(1, len(b['body']))*row_h + 76 for b in branches]
    H = head_h + sum(heights) + gap*max(0, len(branches)-1) + pad + 18
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="Noto Naskh Arabic, Noto Kufi Arabic, sans-serif" direction="rtl">']
    o.append('<rect width="100%" height="100%" fill="#f2f6f3"/>')
    o.append(f'<rect x="{pad}" y="{pad}" width="{W-2*pad}" height="104" rx="24" fill="#0f5132"/>')
    o.append(f'<text x="{W/2}" y="{pad+44}" text-anchor="middle" fill="#ffffff" font-size="25" font-weight="700" direction="rtl">{html.escape(short(title_ar,44))}</text>')
    o.append(f'<text x="{W/2}" y="{pad+76}" text-anchor="middle" fill="#bfe3d0" font-size="15" direction="ltr">{html.escape(short(title_en,58))}</text>')
    y = pad + 104 + 16
    o.append(f'<line x1="{W/2}" y1="{pad+104}" x2="{W/2}" y2="{y}" stroke="#8fbfa6" stroke-width="4"/>')
    for b in branches:
        bh = max(1, len(b['body']))*row_h + 76
        o.append(f'<rect x="{pad}" y="{y}" width="{W-2*pad}" height="{bh-14}" rx="18" fill="#ffffff" stroke="#cfe3d7" stroke-width="2"/>')
        o.append(f'<rect x="{pad}" y="{y}" width="8" height="{bh-14}" rx="4" fill="#0f5132"/>')
        lab = b['ar'] if b.get('ar') and not re.search(r'[0-9A-Za-z\u0660-\u0669]', b['ar']) else b.get('en','')
        o.append(f'<text x="{W-pad-18}" y="{y+34}" text-anchor="start" fill="#0f5132" font-size="20" font-weight="700" direction="rtl">{html.escape(short(lab,40))}</text>')
        if b.get('en'):
            o.append(f'<text x="{W-pad-18}" y="{y+56}" text-anchor="end" fill="#6d8b7c" font-size="13" direction="ltr">{html.escape(short(b["en"],54))}</text>')
        o.append(f'<line x1="{pad+16}" y1="{y+66}" x2="{W-pad-14}" y2="{y+66}" stroke="#e6f0ea" stroke-width="2"/>')
        yy = y + 94
        for fact in b['body']:
            o.append(f'<circle cx="{W-pad-14}" cy="{yy-5}" r="4" fill="#8fbfa6"/>')
            o.append(f'<text x="{W-pad-26}" y="{yy}" text-anchor="start" fill="#1d3b31" font-size="15.5" direction="rtl">{html.escape(short(fact,64))}</text>')
            yy += row_h
        y += bh + gap - 8
    o.append('</svg>')
    return '\n'.join(o)

def main():
    subs = json.load(open(os.path.join(ROOT,'assets','summaries.json'), encoding='utf-8'))['subjects']
    os.makedirs(OUT, exist_ok=True)
    index, report = {}, []
    for s in subs:
        sid = s['id']; index[sid] = []
        for it in s['items']:
            p = os.path.join(ROOT, it['file'])
            if not os.path.exists(p): continue
            d = parse(p)
            secs = [x for x in d['secs'] if x['body']]
            branches = secs[:5]
            if len(branches) < 3 and d['topics']:
                branches = [{'ar': t[0], 'en': '', 'body': [t[1]]} for t in d['topics'][:4]]
            if not branches: continue
            fn = os.path.basename(it['file']).replace('.pdf', '.svg')
            open(os.path.join(OUT, fn), 'w', encoding='utf-8').write(svg(d['title_ar'] or it.get('ar',''), d['title_en'], branches))
            index[sid].append({'title': it['title'], 'ar': it.get('ar',''), 'file': f'assets/mindmap/{fn}', 'branches': [b['ar'] for b in branches]})
            report.append((sid, len(branches), [b['ar'] for b in branches][:3]))
    json.dump({'subjects': index}, open(os.path.join(ROOT,'assets','mindmap.json'),'w',encoding='utf-8'), ensure_ascii=False, indent=1)
    print({k: len(v) for k, v in index.items()})
    for r in report[:5]: print(r)

main()
