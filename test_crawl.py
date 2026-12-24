import unittest
from crawl import period, detail, listings

class TestGazette(unittest.TestCase):
    def test_dates(self):
        self.assertEqual(period('報考期限為八個工作日（即二零二六年十二月三日至十五日）'),['2026-12-03','2026-12-15'])
        self.assertEqual(period('報考期限為八個工作日（即二零二六年十二月二十八日至二零二七年一月七日）'),['2026-12-28','2027-01-07'])
        self.assertIsNone(period('報考期限為八個工作日。'))
    def test_scope(self):
        self.assertIsNone(detail('<a name="a"></a><a name="b"></a><p>報考期限為（即二零二六年五月一日至三日）</p>','a')['dates'])
        with self.assertRaises(ValueError):
            listings('<html></html>')

    def test_salary_and_places(self):
        job = detail('<a name="a"></a><p>合共名額為二百七十名。</p>'
                     '<p>第一職階警員薪俸點為260點。</p><p>學員薪俸表之220點。</p>'
                     '<a name="b"></a><p>第一職階薪俸點為440點。</p>', 'a')
        self.assertEqual((job['points'], job['training'], job['seats']), (260, 220, 270))

    def test_no_fixed_pay(self):
        self.assertIsNone(detail('<a name="a"></a><p>按原職階定薪</p>', 'a')['points'])
