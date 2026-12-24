# 澳門公職開考提醒

[網站](https://codeofwhite.github.io/macau-exams/) · [RSS](https://codeofwhite.github.io/macau-exams/feed.xml) · [更新記錄](https://github.com/codeofwhite/macau-exams/actions)

GitHub Actions 每天澳門時間 09:17 排程檢查[特區公報入職開考](https://www.bo.dsaj.gov.mo/cn/news/list/b/?d=11)，實際開始時間可能延後。以公告連結編號去重，讀取列表首頁近 120 天的新增或摘要有變的項目，保留已收錄記錄。首次資料從 2026 年 10 月起。RSS 提供最近 50 條。第 36 屆保安學員名額取自[政府新聞](https://www.gov.mo/zh-hant/news/1287841/)。

僅識別公報內明列的中文報考日期區間，不推算工作日。日期待核不代表仍可報名。截止日按日顯示，當日須核對具體時間。排除部分更正、名單和分配等後續公告，不監控原文單獨修改或部門自發招聘。非官方服務。

使用 Python 3.12，執行 `pip install -r requirements.txt`、`python -m unittest`、`python crawl.py`。用 `python -m http.server 8000 --directory site` 預覽。採集失敗不發佈，超過 36 小時頁面標示延遲，可從 Actions 手動執行 Daily Gazette。

## 薪酬、考核與歷年資料

新公告會從公報分段識別第一職階及受訓薪俸點、公告名額與考核關鍵字。每點按 94 澳門元換算，依據見網站換算連結。薪俸表如有調整，須另核對適用年份和換算值。月薪不含額外津貼。無固定月薪者排序置後。

site/profiles.js 按公告編號人工核對報考條件、考核權重、歷屆統計和來源，新增公告不套用舊屆條件。交件數除以公告名額只反映競爭規模。准考、應考、合格、錄取及就職為不同階段。年鑑僅採用彙總數字。

## AI 與資訊科技

首頁預設顯示科技職位，可按方向及政府開考／澳大招聘篩選。[科技 RSS](https://codeofwhite.github.io/macau-exams/tech.xml) 只收錄符合方向的項目。全部分類仍可瀏覽其他公職。

每日讀取公報入職開考摘要及新公告中的學歷、專業及部分職務段落，並從[澳大人力資源處公告首頁](https://e-bulletin.um.edu.mo/notice/department/admo-hrs/)讀取 Recruitment Advertisement，按職位編號去重。澳大職位只按標題篩選，獨立於公職開考。校內公告到期不代表申請截止。舊資料供參考，不保證收齊所有招聘。技術標籤不代表已符合報考資格。方向詞表位於 tech.py。
