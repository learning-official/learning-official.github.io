"""Regenerate the static notebook index with python3 wrapped/build.py."""
from pathlib import Path
import json
import re

here = Path(__file__).resolve().parent
days = []
for part in range(1, 5):
    source = (here.parent / f'Java_part{part}.md').read_text(encoding='utf8')
    sections = re.split(r'(?m)^ *## .*?Day(\d+) *$', source)
    for num, body in zip(sections[1::2], sections[2::2]):
        assert int(num) == len(days) + 1
        title = re.sub(r'^#### 學習重點 *[:：] *', '', body.strip().splitlines()[0])
        topics = re.findall(r'(?m)^ *- +(.{1,64}?) *[⭐🌟]+ *$', body)
        topics = [re.sub(r'[*`]', '', t).strip() for t in topics if t.strip() not in title and t.strip() != '測驗內容']
        days.append(dict(part=part, title=title, topics=list(dict.fromkeys(topics))[:5],
                         examples=len(re.findall(r'(?im)^ *```java=? *$', body))))
assert len(days) == 364
(here / 'days.js').write_text('const days = ' + json.dumps(days, ensure_ascii=False, indent=1) + ';\n',encoding='utf8')
