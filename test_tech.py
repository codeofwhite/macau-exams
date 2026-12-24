import unittest
from tech import topics, university_jobs, gazette_topics, notice_links

class TechnologyTests(unittest.TestCase):
    def test_focus(self):
        for term in ['AI engineer','人工智能','智慧交通','智能感知','robotics','電子證據','software engineer','資訊科技','Smart City','Business Intelligence']:
            self.assertTrue(topics(term),term)
        self.assertEqual(topics('Administrative Assistant for Financial Affairs'),[])
        self.assertEqual(gazette_topics('警員',['以電腦遞交報名資料','考試使用電子設備']),[])
        self.assertIn('計算機與軟件',gazette_topics('高級技術員',['具備軟件工程學士學位']))

    def test_notice(self):
        html = """<article class="status-expired"><a href="/notice/date/2026/12/01">2026-12-01</a>
        <p>(1) AI engineer (Ref. No.: UM/1) <a href="https://career.admo.um.edu.mo/a/">Details</a></p>
        <p>(2) Clerk (Ref. No.: UM/2)</p></article>"""
        jobs=university_jobs(html,'https://e-bulletin.um.edu.mo/notice/123/')
        self.assertEqual(list(jobs),['um-UM/1'])
        self.assertTrue(jobs['um-UM/1']['expired'])
        self.assertEqual(jobs['um-UM/1']['desc'],'AI engineer')
        with self.assertRaises(ValueError):
            notice_links('<html></html>')
