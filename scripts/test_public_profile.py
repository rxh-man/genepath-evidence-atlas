import json,unittest
from pathlib import Path
from check_public_profile import check

class PublicProfileTests(unittest.TestCase):
 def setUp(self):self.profile=json.loads((Path(__file__).resolve().parents[1]/'public/downloads/profiles/result_A.json').read_text())
 def test_without_review_star_fails(self):
  self.profile['reviewStars']=0
  self.assertFalse(check(self.profile)['passed'])
 def test_no_assertion_criteria_fails(self):
  self.profile['reviewStatus']='no assertion criteria provided'
  self.assertFalse(check(self.profile)['passed'])
 def test_unverified_frequency_fails(self):
  self.profile['variants'][0]['frequency']=0.0
  self.assertFalse(check(self.profile)['passed'])
 def test_public_profile_passes(self):self.assertTrue(check(self.profile)['passed'])
if __name__=='__main__':unittest.main()
