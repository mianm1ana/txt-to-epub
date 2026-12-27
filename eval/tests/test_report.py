from pathlib import Path
import sys
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from report import compare, stats


class Report(unittest.TestCase):
    def setUp(self):
        self.row=dict(profile='a',config='old',engine='same',model='model',pi='pi',
                      provider='provider',thinking='low',case='same',id='one',split='dev',
                      rep=1,passed=False,completed=True,incidents=['tool.run'],trace=['run','run'],
                      seconds=12,usage=dict(input=1,output=1,cacheRead=0))
        self.other=dict(self.row,profile='b',config='new',passed=True,incidents=[])

    def test_reject_changed_inputs(self):
        for k in ('case','model','pi','engine','provider','thinking','split'):
            with self.subTest(key=k),self.assertRaises(ValueError):
                compare([self.row,{**self.other,k:'changed'}],['a','b'],'all')

    def test_disallow_unmatched_or_duplicate_records(self):
        for extra in (self.row,dict(self.row,rep=2)):
            with self.assertRaises(ValueError):
                compare([self.row,self.other,extra],['a','b'],'dev')

    def test_no_holdout_in_development(self):
        arms=compare([self.row,self.other,dict(self.row,id='extra',split='holdout')],['a','b'],'dev')
        self.assertEqual(stats(arms[0])['pass'],0)
        self.assertEqual(stats(arms[0])['completed'],1)
        self.assertEqual(stats(arms[0])['incidents'],1)
        self.assertEqual(stats(arms[1])['pass'],1)
