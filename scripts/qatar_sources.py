"""Check institution URLs and retain source-level verification separately from claims."""
from pathlib import Path
from datetime import datetime,timezone
from urllib.parse import urlparse
from urllib.robotparser import RobotFileParser
import json,requests,concurrent.futures,re
from bs4 import BeautifulSoup
ROOT=Path(__file__).resolve().parents[1];RAW=ROOT/'data/raw';DATE=datetime.now(timezone.utc).date().isoformat()
items=[('sidra','Sidra Medical and Research Center','https://www.sidra.org/',['Sidra']),('hamad','Hamad Medical Corporation','https://www.hamad.qa/EN/Pages/default.aspx',['Hamad']),('moph','Qatar Ministry of Public Health','https://www.moph.gov.qa/english/Pages/default.aspx',['Ministry','Public Health']),('qna','Qatar News Agency','https://www.qna.org.qa/en',['Qatar News Agency','QNA']),('biobank','Qatar Biobank','https://www.qatarbiobank.org.qa/',['Qatar Biobank']),('qf','Qatar Foundation','https://www.qf.org.qa/',['Qatar Foundation'])]
def fetch(item):
 ident,name,url,markers=item
 meta={'id':ident,'name':name,'url':url,'fetchedAt':DATE,'version':'Institution homepage snapshot','license':'Not yet verified; homepage text not republished','licenseUrl':url,'status':'unavailable','note':'No medical or event claim verified from this source.','region':'Qatar','priority':items.index(item),'opened':False,'claimFound':False,'verifiedAt':None,'verificationClaim':'This opened page identifies '+('Sidra Medicine' if ident=='sidra' else 'Ministry of Public Health' if ident=='moph' else name)+'.'}
 try:
  session=requests.Session();session.headers['User-Agent']='GENEPATH-Public-Reference-Checker/1.0'
  o=urlparse(url);robot=session.get(o.scheme+'://'+o.netloc+'/robots.txt',timeout=15);(RAW/(ident+'-robots.txt')).write_bytes(robot.content)
  if robot.status_code==200:
   rp=RobotFileParser();rp.parse(robot.text.splitlines())
   if not rp.can_fetch(session.headers['User-Agent'],url):meta['note']='robots.txt disallows collection; no claim verified.';return meta
  elif robot.status_code not in [404,410]:meta['note']='Could not verify robots policy (HTTP '+str(robot.status_code)+'); no page content collected.';return meta
  response=session.get(url,timeout=25);(RAW/(ident+'-homepage.txt')).write_bytes(response.content);meta['httpStatus']=response.status_code
  if response.status_code==200:
   text=BeautifulSoup(response.text,'html.parser').get_text(' ',strip=True)
   blocked=bool(re.search(r'access denied|request rejected|just a moment|enable javascript',text,re.I))
   meta['opened']=not blocked;meta['claimFound']=not blocked and any(m.lower() in text.lower() for m in markers)
   meta['status']='fetched';meta['verifiedAt']=DATE if meta['claimFound'] else None
   meta['note']='Institution identity found in opened homepage. This verifies only the page identity, not CFTR, hackathon or medical claims.' if meta['claimFound'] else 'Response received, but institution identity could not be verified in readable content.'
  else:meta['note']='Source returned HTTP '+str(response.status_code)+'. No claim verified.'
 except requests.RequestException as e:meta['note']='Source could not be reached: '+str(e)[:160]
 finally:(RAW/(ident+'-homepage.meta.json')).write_text(json.dumps(meta,indent=2))
 return meta
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:qatar=list(pool.map(fetch,items))
# Papers require a Qatar author affiliation in source metadata, not just a Qatar keyword.
query='CFTR AND Qatar[Affiliation]';endpoint='https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi'
try:
 response=requests.get(endpoint,params={'db':'pubmed','term':query,'retmode':'json','retmax':10},timeout=25);(RAW/'qatar-pubmed-search.txt').write_bytes(response.content)
 record={'id':'qatar-papers','name':'Qatar-authored CFTR papers / PubMed','url':response.url,'fetchedAt':DATE,'version':'E-utilities response snapshot','license':'NCBI public metadata policy; article text not reused','licenseUrl':'https://www.ncbi.nlm.nih.gov/home/about/policies/','status':'fetched' if response.status_code==200 else 'unavailable','note':'Query: '+query+'. Author affiliations need record-level review; no paper authorship claim yet verified.','region':'Qatar','priority':6,'opened':response.status_code==200,'claimFound':False,'verifiedAt':None,'verificationClaim':'These paper records have verified Qatar author affiliations.'}
 qatar.append(record);(RAW/'qatar-pubmed-search.meta.json').write_text(json.dumps(record,indent=2))
except requests.RequestException:pass
sources=json.loads((ROOT/'data/processed/sources.json').read_text());sources=[s for s in sources if s.get('region')!='Qatar'];sources=qatar+sources
for s in sources:
 s.setdefault('region','International');s.setdefault('priority',100);s.setdefault('opened',False);s.setdefault('claimFound',False);s.setdefault('verifiedAt',None);s.setdefault('verificationClaim','No claim-level verification recorded.')
(ROOT/'data/processed/sources.json').write_text(json.dumps(sources,indent=2))
print(json.dumps([{k:s[k] for k in ['name','status','opened','claimFound','note']} for s in qatar],indent=2))
