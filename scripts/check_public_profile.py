"""Independent public-profile invariants. Reads only one selected result file."""
import json,sys
from pathlib import Path

def check(profile):
 flags=[]
 if profile.get('accession') and profile.get('reviewStars',0)<1:flags.append('Selected record lacks a review star.')
 if profile.get('reviewStatus','').startswith('no assertion criteria'):flags.append('No assertion criteria cannot qualify as a review star.')
 for v in profile.get('variants',[]):
  if v.get('frequency') is not None:flags.append('Unverified frequency must not be inferred.')
  if v.get('classification') is not None:flags.append('Source assertion must stay separate from an independent clinical conclusion.')
  if len(v['medicine']['facts'])!=3:flags.append('Three separate medicine facts are required.')
  if v['medicine']['qatar']!='NOT VERIFIED':flags.append('Qatar access has no verification.')
  if v.get('matchedTerms'):flags.append('No patient symptom terms were supplied.')
 return {'passed':not flags,'flags':flags,'scope':'Independent public-record source and missing-data checks. Not a biomedical accuracy assessment.'}
if __name__=='__main__':
 result=check(json.loads(Path(sys.argv[1]).read_text()));print(json.dumps(result));sys.exit(0 if result['passed'] else 1)
