# 澳門公職開考提醒

[網站](https://codeofwhite.github.io/macau-exams/) · [RSS](https://codeofwhite.github.io/macau-exams/feed.xml) · [更新記錄](https://github.com/codeofwhite/macau-exams/actions)

GitHub Actions 每天澳門時間 09:17 排程檢查[特區公報入職開考](https://www.bo.dsaj.gov.mo/cn/news/list/b/?d=11)，實際開始時間可能延後。以公告連結編號去重，讀取列表首頁近 120 天的新增或摘要有變的項目，保留已收錄記錄。首次資料從 2026 年 10 月起。RSS 提供最近 50 條。第 36 屆保安學員名額取自[政府新聞](https://www.gov.mo/zh-hant/news/1287841/)。

僅識別公報內明列的中文報考日期區間，不推算工作日。日期待核不代表仍可報名。截止日按日顯示，當日須核對具體時間。排除部分更正、名單和分配等後續公告，不監控原文單獨修改或部門自發招聘。非官方服務。

使用 Python 3.12，執行 `pip install -r requirements.txt`、`python -m unittest`、`python crawl.py`。用 `python -m http.server 8000 --directory site` 預覽。採集失敗不發佈，超過 36 小時頁面標示延遲，可從 Actions 手動執行 Daily Gazette。
