import copy,json,unittest
from pathlib import Path
from check_results import check

class IndependentCheckTests(unittest.TestCase):
    def setUp(self):
        self.result={'sources':[{'id':'fixture'}], 'variants':[{'id':'SYNTHETIC:1','claims':[{'kind':'public','text':'Source-bound fixture','sourceIds':['fixture']}], 'phase':'unknown','medicine':{'qatar':'NOT VERIFIED','facts':[{}, {}, {}]}}]}
    def test_public_claim_without_source_fails(self):
        self.result['variants'][0]['claims'].append({'kind':'public','text':'Unattributed assertion','sourceIds':[]})
        self.assertFalse(check(self.result)['passed'])
    def test_unknown_source_fails(self):
        self.result['variants'][0]['claims'].append({'kind':'public','text':'Unknown reference','sourceIds':['not-a-source']})
        self.assertFalse(check(self.result)['passed'])
    def test_supported_result_passes(self):
        self.assertTrue(check(self.result)['passed'])

if __name__=='__main__':unittest.main()