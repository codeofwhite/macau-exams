from datetime import datetime, date, timezone, timedelta
from pathlib import Path
import json
import re
import time
import xml.etree.ElementTree as ET
from email.utils import format_datetime

from tech import gazette_topics, update_university
import requests
from bs4 import BeautifulSoup

HOST = 'https://www.bo.dsaj.gov.mo'
INDEX = HOST + '/cn/news/list/b/?d=11'
SITE = 'https://codeofwhite.github.io/macau-exams/'
DATA = Path('site/jobs.json')
TZ = timezone(timedelta(hours=8))
NUM = '零一二三四五六七八九'


def number(s):
    if '百' in s:
        a, b = s.split('百')
        return NUM.index(a)*100 + (number(b.lstrip('零')) if b else 0)
    if '十' in s:
        a, b = s.split('十')
        return (NUM.index(a) if a else 1)*10 + (NUM.index(b) if b else 0)
    return int(''.join(str(NUM.index(c)) for c in s))


def period(text):
    n = f'([{NUM}十]+)'
    m = re.search(r'報[考名]期限為[^。；]{0,110}?即' + n+'年'+n+'月'+n+'日至(?:'+n+'年)?(?:'+n+'月)?'+n+'日', re.sub(r'\s+', '', text))
    if not m:
        return None
    y, mon, d, y2, mon2, d2 = m.groups()
    start = date(number(y), number(mon), number(d))
    end = date(number(y2 or y), number(mon2 or mon), number(d2))
    if end < start:
        raise ValueError(text)
    return [start.isoformat(), end.isoformat()]


def paragraphs(html, anchor):
    doc = BeautifulSoup(html, 'html.parser')
    head = doc.find('a', attrs={'name': anchor})
    if not head:
        return []
    lines = []
    for tag in head.find_all_next(['p','a']):
        if tag.name == 'a' and tag.has_attr('name'):
            break
        if tag.name == 'p':
            lines.append(re.sub(r'\s+', '', tag.get_text()))
    return lines


def detail(html, anchor, desc=""):
    lines = paragraphs(html, anchor)
    dates = next((period(t) for t in lines if '期限為' in t), None)
    pay = set()
    training = set()
    for t in lines:
        if '薪俸' not in t:
            continue
        points = re.findall(r'(?<!\d)(\d{3,4})點', t)
        if '第一職階' in t and '薪俸點' in t:
            pay.update(map(int, points))
        elif re.search('學員|實習', t) and '原薪俸' not in t[:20]:
            training.update(map(int, points))
    body = '\n'.join(lines)
    group = re.search(r'合共名額為([一二三四五六七八九十百零]+)名',body)
    exams = [x for x in ('體格檢查','體格檢驗','體能測試','知識考試','常識測試','心理評估','心理技術測試','試教','甄選面試','履歷分析') if x in body]
    return dict(topics=gazette_topics(desc,lines), dates=dates, points=next(iter(pay)) if len(pay)==1 else None,
                training=next(iter(training)) if len(training)==1 else None,
                seats=number(group[1]) if group else None, exams=exams)


def add_seats(job):
    match = re.search(r'([一二三四五六七八九十百零兩]+|\d+)缺',job['desc'])
    if match and not job['seats']:
        n = match[1].replace('兩','二')
        job['seats'] = int(n) if n.isdecimal() else number(n)


def listings(html):
    doc = BeautifulSoup(html,'html.parser')
    rows = {}
    for a in doc.select('td > a[href^="/cn/bo/b/link/"]'):
        key = a['href'].split('/')[-1]
        day = date.fromisoformat(a.find_parent('tr').get_text(strip=True)[-10:].replace('/','-'))
        desc = a.parent.get_text(strip=True).removeprefix(a.text).lstrip(', ')
        if re.search('更改|名單|分配任用|更正|取消|評核結果|延期|典試委員會成員|合格學員.*具體安排',desc):
            continue
        rows[key] = dict(org=a.text.strip(), desc=desc, day=day.isoformat(), url=HOST+a['href'])
    if not rows:
        raise ValueError('入職開考列表為空，請檢查公報網頁結構')
    return rows


def feed(jobs, filename, title):
    ordered = sorted(jobs.values(), key=lambda x:x['day'], reverse=True)
    rss = ET.Element('rss', version='2.0')
    channel = ET.SubElement(rss,'channel')
    for k,v in dict(title=title,link=SITE,description='特區公報入職開考及澳大科技職位').items():
        ET.SubElement(channel,k).text=v
    for job in ordered[:50]:
        item = ET.SubElement(channel,'item')
        for k,v in dict(title=job['org']+'｜'+job['desc'],link=job.get('notice',job['url']),guid=job['url'],
                        pubDate=format_datetime(datetime.fromisoformat(job['day']).replace(tzinfo=TZ))).items():
            ET.SubElement(item,k).text=v
    ET.ElementTree(rss).write(filename,encoding='utf-8',xml_declaration=True)


def save(jobs, now):
    feed(jobs,'site/feed.xml','澳門公職開考')
    feed({k:v for k,v in jobs.items() if v['topics']},'site/tech.xml','澳門 AI、資訊及智慧城市招聘')
    DATA.write_text(json.dumps(dict(updated=now.isoformat(timespec='minutes'),jobs=jobs),ensure_ascii=False,indent=2)+'\n',encoding='utf8')


def main():
    jobs = json.loads(DATA.read_text(encoding='utf8'))['jobs']
    r = requests.get(INDEX,timeout=45)
    r.raise_for_status()
    rows = listings(r.content)
    if max(j['day'] for j in rows.values()) < max(j['day'] for j in jobs.values() if 'notice' not in j):
        raise ValueError('公報列表日期倒退')
    for key, job in rows.items():
        if (date.today()-date.fromisoformat(job['day'])).days > 120:
            continue
        if key in jobs and jobs[key]['desc'] == job['desc']:
            continue
        time.sleep(11)
        r = requests.get(job['url'],timeout=45)
        r.raise_for_status()
        job.update(detail(r.content.decode('cp950',errors='replace'),r.url.partition('#')[2],job['desc']))
        add_seats(job)
        print('新增或修訂', key, job)
        jobs[key] = job
    update_university(jobs)
    save(jobs,datetime.now(TZ))


if __name__ == '__main__':
    main()

