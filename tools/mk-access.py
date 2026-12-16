#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يبني assets/access.json من صفوف شيت الزوار.
الاستخدام: python3 tools/mk-access.py /tmp/rows.json > assets/access.json
/tmp/rows.json هو ناتج tools google-sheets read-range --range "الزوار!A1:F200" --include values
مابيكتبش أسماء ولا IDs: عدد بس + هاش للأرقام المسموح لها تدخل بعد ما العدد يكمل.
"""
import hashlib
import json
import sys

CAPACITY = 7
SALT = 'sz-access-v1|'


def main(path):
    with open(path, encoding='utf-8') as f:
        data = json.load(f)
    rows = data.get('values') or []
    ids, seen = [], set()
    for row in rows[1:]:
        if not row or len(row) < 3:
            continue
        raw = str(row[2]).strip()
        digits = ''.join(ch for ch in raw if ch.isdigit())
        if not digits:
            continue
        if digits in seen:
            continue
        seen.add(digits)
        ids.append(digits)
    allowed = [hashlib.sha256((SALT + i).encode('utf-8')).hexdigest()[:16] for i in ids]
    out = {
        'capacity': CAPACITY,
        'taken': len(ids),
        'updated': None,
        'allowed': allowed,
    }
    print(json.dumps(out, ensure_ascii=False, indent=1))
    sys.stderr.write('taken=%d capacity=%d\n' % (len(ids), CAPACITY))


if __name__ == '__main__':
    main(sys.argv[1])
