import sys
from pathlib import Path
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from matrix import rounds


class Order(unittest.TestCase):
    def test_rotates(self):
        plan=list(rounds(['a','b','c'],3))
        self.assertEqual(plan,[
            ('a',1),('b',1),('c',1),
            ('b',2),('c',2),('a',2),
            ('c',3),('a',3),('b',3),
        ])
