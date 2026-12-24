"""Technology topics in Gazette job descriptions and UM recruitment bulletins."""
import re
import time
from datetime import date
from bs4 import BeautifulSoup
import requests

HRS = 'https://e-bulletin.um.edu.mo/notice/department/admo-hrs/'
TOPICS = {
    '人工智能 AI': r'人工智[能慧]|機器學習|深度學習|大語言模型|自然語言處理|電腦視覺|計算機視覺|\b(?:AI|LLM|NLP|artificial intelligence|machine learning|deep learning|computer vision|generative AI)\b',
    '智慧城市': r'智慧(?!型手機)|智能(?:城市|交通|建築|政務|醫療|系統|感知|製造|物流|管理|駕駛|控制)|物聯網|數字孿生|數位孿生|\b(?:smart \w+|intelligent \w+|IoT|internet of things|digital twin)',
    '機器人與自動化': r'機[械器]人|機械臂|自動化工程|自動駕駛|robotics?|autonomous (?:vehicles|systems)|mechatronics',
    '數據科學': r'大數據|數據(?:分析|科學|挖掘|工程|治理|庫)|資料庫|商業智能|商業智慧|data (?:science|engineering|analytics|analysis|mining)|big data|business intelligence|database',
    '資訊安全': r'電子證據|資訊(?:保安|安全)|網[絡路](?:安全|保安)|電腦(?:犯罪|法證)|數碼法證|cyber.?security|digital forensics|information security',
    '計算機與軟件': r'計算[機机]|電腦科學|電腦工程|軟[件體]|程式設計|應用系統|系統開發|程序開發|computer (?:science|engineering)|software|programmer|system[s]? analyst',
    '資訊科技': r'資訊(?:科技|技術|工程|管理|系統|範疇|[（(])|信息(?:技術|工程|系統)|電子政務|數字化轉型|雲端|雲計算|網絡管理|網絡工程|通訊工程|information (?:technology|systems)|network (?:engineer|communication)|cloud computing|\bIT (?:officer|technician|engineer)',
    '金融科技': r'金融科技|fintech|financial technology'
}


def topics(text):
    return [label for label, pattern in TOPICS.items() if re.search(pattern,text,re.I)]


def gazette_topics(desc, lines):
    relevant = [t for t in lines if re.search('學士學位|學歷程度|專業資格|專業範疇|職務內容|負責|開發及|開發和|設計及|維護及', t)]
    return topics('\n'.join([desc, *relevant]))


def notice_links(html):
    page = BeautifulSoup(html,'html.parser')
    if not page.select_one('a[href*="/notice/department/admo-hrs"]'):
        raise ValueError('無法識別澳大人力資源處目錄')
    return list(dict.fromkeys(a['href'] for a in page.select('a[href]')
                if re.fullmatch(r'https://e-bulletin\.um\.edu\.mo/notice/\d+/',a['href'])
                and re.search('recruitment advertisement|招聘啟事|職位招聘',a.get_text(),re.I)))


def university_jobs(html, notice):
    article = BeautifulSoup(html,'html.parser').select_one('article')
    day = date.fromisoformat(article.select_one('a[href*="/notice/date/"]').get_text(strip=True))
    results = {}
    seen = 0
    for p in article.select('p'):
        text = ' '.join(p.stripped_strings)
        found = re.search(r'\(\s*Ref\.\s*No\.\s*:\s*([^)]+)\)',text,re.I)
        if not found:
            continue
        seen += 1
        title = re.sub(r'^\(\d+\)\s*','',text[:found.start()].strip())
        tags = topics(title)
        if not tags:
            continue
        link = p.select_one('a[href^="https://career.admo.um.edu.mo/"]')
        if not link:
            raise ValueError(f'澳大職位缺少連結 {notice} {title}')
        ref = found[1].strip()
        results['um-'+ref] = dict(org='澳門大學',desc=title,day=day.isoformat(),
            url=link['href'],notice=notice,ref=ref,topics=tags,dates=None,
            expired='status-expired' in article['class'])
    if not seen:
        raise ValueError(f'無法識別招聘編號 {notice}')
    return results


def update_university(jobs):
    r = requests.get(HRS,timeout=35)
    r.raise_for_status()
    for url in reversed(notice_links(r.content)):
        time.sleep(1)
        r = requests.get(url,timeout=35)
        r.raise_for_status()
        for key, value in university_jobs(r.content,url).items():
            if key not in jobs or value['day'] >= jobs[key]['day']:
                jobs[key] = value

