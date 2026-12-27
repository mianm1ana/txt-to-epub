import sys
from pathlib import Path
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from matrix import rounds


class Order(unittest.TestCase):
    def test_rotates(self):
        plan=list(rounds(['a','b','c'],3))
        self.assertEqual([arm for arm,_ in plan[::3]],['a','b','c'])
        for arm in ('a','b','c'):
            self.assertEqual([n for p,n in plan if p==arm],[1,2,3])
