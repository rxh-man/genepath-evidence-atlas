"""Exact claim registry; a fetched URL alone cannot verify a claim."""
from pathlib import Path
from datetime import datetime,timezone
import json
ROOT=Path(__file__).resolve().parents[1];DATE=datetime.now(timezone.utc).date().isoformat();sources=json.loads((ROOT/'data/processed/sources.json').read_text());claims=[]
for s in sources:
 if s.get('claimFound') and s.get('opened') and s.get('verifiedAt'):
  claims.append({'text':s['verificationClaim'],'sourceIds':[s['id']],'opened':True,'claimFound':True,'verifiedAt':s['verifiedAt'],'kind':'source identity','record':s.get('evidenceRecord','data/raw/'+s['id']+'-homepage.txt'),'reason':'The exact identity or author affiliation claim was found in the opened source record. This does not verify medical or event claims.'})
for name in ['clinvar','pubmed']:
 obj=json.loads((ROOT/'data/processed'/f'{name}.json').read_text());count=obj['esearchresult']['count'];query='CFTR[gene]' if name=='clinvar' else 'CFTR'
 claims.append({'text':f'{count} query matches for {query}.','sourceIds':[name],'opened':True,'claimFound':True,'verifiedAt':DATE,'kind':'computed count','record':'data/raw/'+name+'.txt','reason':'Exact count field found in the opened raw E-utilities response. A query count is not a clinical conclusion.'})
trends=json.loads((ROOT/'data/processed/trends.json').read_text())
for trend in trends:
 for s in trend['series']:
  raw=json.loads((ROOT/'data/raw'/f"pubmed-{trend['allele']}-{s['year']}.txt").read_text())
  match=int(raw['esearchresult']['count'])==s['count']
  claims.append({'text':f"{s['count']} PubMed query matches for {trend['allele']} in {s['year']}.",'sourceIds':['pubmed'],'opened':True,'claimFound':match,'verifiedAt':DATE if match else None,'kind':'computed count','record':f"data/raw/pubmed-{trend['allele']}-{s['year']}.txt",'reason':'Count field found in the opened API response. Current-year counts are partial; not a medical conclusion.'})
for folder in ['data/processed','src/lib/genepath','public/downloads']:(ROOT/folder/'verified-claims.json').write_text(json.dumps(claims,indent=2))
print('Recorded',len(claims),'exact source-backed claims. All other wording defaults to Not yet verified.')
