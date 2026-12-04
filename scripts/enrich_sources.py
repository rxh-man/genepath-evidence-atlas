"""Supplement the fixed source snapshot; no invented biomedical values."""
from pathlib import Path
from datetime import datetime,timezone
from urllib.robotparser import RobotFileParser
from urllib.parse import urlparse
import requests,json,gzip,time
from bs4 import BeautifulSoup
ROOT=Path(__file__).resolve().parents[1];RAW=ROOT/'data/raw';DATE=datetime.now(timezone.utc).date().isoformat();sources=json.loads((ROOT/'data/processed/sources.json').read_text());session=requests.Session();session.headers['User-Agent']='GENEPATH-Research-Demo/1.0'
for s in sources:
 if s['id']=='ensembl':s['license']='Project-generated data unrestricted, verified in Ensembl disclaimer; third-party constraints may apply'
 if s['id']=='clinpgx':s['license']='CC BY-SA 4.0 stated by ClawBio; original terms NOT VERIFIED';s['note']='Actual CFTR and ivacaftor API queries executed. Original usage policy is JavaScript-only. Biomedical guidance is withheld.'
 if s['id']=='hpo':s['version']='hp/releases/2026-09-01';s['licenseUrl']='https://hpo.jax.org/app/license';s['note']='Ontology version read from raw header. Licence page returned 404; ontology text and public gene matches withheld.'
 if s['id']=='trials':s['license']='Not verified from fetched page; study metadata withheld from public display'
 if s['id']=='hpo-links':
  s['url']='https://github.com/obophenotype/human-phenotype-ontology/releases/latest/download/genes_to_phenotype.txt'
  # The official download was fetched separately; save its raw content and provenance.
  response=session.get(s['url'],timeout=35)
  if response.status_code==200:
   with gzip.open(RAW/'hpo-links-official.gz','wb') as f:f.write(response.content)
   s['status']='fetched';s['note']='Original association URL returned 404. Official release download succeeded, but licence verification remains incomplete; public coverage withheld.';s['version']='Latest official release download, exact release not verified'
  (RAW/'hpo-links-official.meta.json').write_text(json.dumps({'url':s['url'],'fetchedAt':DATE,'status':s['status'],'license':s['license'],'version':s['version']},indent=2))
# Newborn-screening facts are withheld because the requested reference could not be read.
url='https://www.cff.org/intro-cf/newborn-screening-cf'
sources.append({'id':'cff-screening','name':'Cystic Fibrosis Foundation screening reference','url':url,'fetchedAt':DATE,'version':'Not verified','license':'Not verified; blocked response, content withheld','licenseUrl':'https://www.cff.org/terms-use','status':'unavailable','note':'Direct request returned HTTP 403. No screening rate or outcome claim is asserted.'})
screening=session.get(url,timeout=25)
(RAW/'cff-screening.txt').write_bytes(screening.content)
(RAW/'cff-screening.meta.json').write_text(json.dumps({'url':url,'fetchedAt':DATE,'status':'unavailable','httpStatus':screening.status_code},indent=2))
# Annual query counts, not paper text or biomedical conclusions. Stay below NCBI limits.
trends=[]
for allele in ['F508del','G551D']:
 series=[]
 for year in range(2021,2027):
  query=f'CFTR AND {allele} AND {year}[Date - Publication]'
  endpoint='https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi'
  r=session.get(endpoint,params={'db':'pubmed','term':query,'retmode':'json','retmax':0},timeout=25)
  (RAW/f'pubmed-{allele}-{year}.txt').write_bytes(r.content)
  (RAW/f'pubmed-{allele}-{year}.meta.json').write_text(json.dumps({'url':r.url,'query':query,'fetchedAt':DATE,'status':r.status_code,'version':'E-utilities response snapshot'},indent=2))
  count=int(r.json()['esearchresult']['count']) if r.status_code==200 and 'esearchresult' in r.json() else None
  series.append({'year':year,'count':count,'query':query,'url':r.url});time.sleep(.4)
 trends.append({'allele':allele,'series':series,'source':'PubMed E-utilities','fetchedAt':DATE,'license':'NCBI public metadata policy; paper text not copied','note':'Counts of query matches. Current-year count is partial. Query variants are not attached to the fictional sample.'})
(ROOT/'data/processed/trends.json').write_text(json.dumps(trends,indent=2));(ROOT/'src/lib/genepath/trends.json').write_text(json.dumps(trends,indent=2))
(ROOT/'data/processed/sources.json').write_text(json.dumps(sources,indent=2))
print('Supplemented source status and fetched annual PubMed query counts.')
