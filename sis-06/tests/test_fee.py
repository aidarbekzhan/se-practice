import sys, os, unittest
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "code"))
from fee import late_fee

def ok(f): return {"status": "ok", "fee": f, "currency": "KZT"}
def err(c): return {"status": "error", "code": c}

class Cases(unittest.TestCase):
    def test_T1(self): self.assertEqual(late_fee({"item_type":"book","days_late":5}), ok(200))
    def test_T2(self): self.assertEqual(late_fee({"item_type":"laptop","days_late":3}), ok(1000))
    def test_T3(self): self.assertEqual(late_fee({"item_type":"book","days_late":1}), ok(0))
    def test_T4(self): self.assertEqual(late_fee({"item_type":"projector","days_late":30}), ok(6000))
    def test_T5(self): self.assertEqual(late_fee({"item_type":"scooter","days_late":2}), err("invalid_item_type"))
    def test_T6(self): self.assertEqual(late_fee({"item_type":"book","days_late":-1}), err("invalid_days"))
    def test_T7(self):
        i = {"item_type":"laptop","days_late":4}
        a, b = late_fee(i), late_fee(i)
        self.assertEqual(a, ok(1500)); self.assertEqual(a, b)
    def test_T8(self): self.assertEqual(late_fee({"item_type":"book"}), err("missing_input"))

class Regression(unittest.TestCase):
    def test_R1_unhashable_item_type(self):   # review finding F4
        self.assertEqual(late_fee({"item_type":["book"],"days_late":5}), err("invalid_item_type"))
    def test_R2_days_above_365(self):         # review finding F2
        self.assertEqual(late_fee({"item_type":"book","days_late":366}), err("invalid_days"))
        self.assertEqual(late_fee({"item_type":"book","days_late":365}), ok(2000))

if __name__ == "__main__": unittest.main()
