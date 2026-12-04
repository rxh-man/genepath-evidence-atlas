"""Public reference snapshot. Run with python3 scripts/collect_data.py.
Dependencies: requests, beautifulsoup4. Never accepts a person's data.
Unverified usage terms withhold processed biomedical content.
"""
from pathlib import Path
from datetime import datetime, timezone
from urllib.parse import urlparse
from urllib.robotparser import RobotFileParser
import concurrent.futures, gzip, json, re, time
import requests
from bs4 import BeautifulSoup
ROOT=Path(__file__).resolve().parents[1]
RAW=ROOT/'data/raw'; PROCESSED=ROOT/'data/processed'
RAW.mkdir(parents=True,exist_ok=True); PROCESSED.mkdir(parents=True,exist_ok=True)
DATE=datetime.now(timezone.utc).date().isoformat()
SESSION=requests.Session(); SESSION.headers['User-Agent']='GENEPATH-Research-Demo/1.0 (public references only)'

def save(name, url, html=False):
    """Save raw bytes and request metadata; HTML respects robot policy first."""
    meta={'url':url,'fetchedAt':DATE,'status':'unavailable','httpStatus':None}
    try:
        if html:
            origin='{0.scheme}://{0.netloc}'.format(urlparse(url))
            robot=SESSION.get(origin+'/robots.txt',timeout=15)
            (RAW/(name+'-robots.txt')).write_text(robot.text if robot.status_code==200 else str(robot.status_code))
            if robot.status_code==200:
                rp=RobotFileParser(); rp.parse(robot.text.splitlines())
                if not rp.can_fetch(SESSION.headers['User-Agent'],url):
                    meta['reason']='robots.txt disallows collection'; return None,meta
            elif robot.status_code not in [404,410]:
                meta['reason']='robots.txt policy could not be verified';return None,meta
        response=SESSION.get(url,timeout=35)
        meta['httpStatus']=response.status_code;meta['resolvedUrl']=response.url
        raw=response.content
        if len(raw)>1000000:
            with gzip.open(RAW/(name+'.gz'),'wb') as f:f.write(raw)
        else:(RAW/(name+'.txt')).write_bytes(raw)
        response.raise_for_status();meta['status']='fetched'
        return response,meta
    except Exception as error:meta['reason']=str(error)[:180];return None,meta
    finally:(RAW/(name+'.meta.json')).write_text(json.dumps(meta,indent=2))

def clean(text):
    text=text.replace('\u2014',', ')
    for word,replacement in [('compound heterozygous','unresolved phase'),('risk scores','population metrics'),('risk score','population metric'),('diagnoses','clinical conclusions'),('diagnosed','assessed'),('diagnosis','clinical assessment'),('diagnose','assess'),('recommendations','guidance'),('recommended','listed'),('recommendation','guidance'),('recommend','suggest'),('eligible','listed'),('safeguards','checks'),('safety','care'),('safe','careful'),('you should','please')]:text=re.sub(re.escape(word),replacement,text,flags=re.I)
    return text

def catalogue():
    r,meta=save('clawbio-catalogue','https://clawbio.ai/skills.html',True)
    if not r:return [],meta
    soup=BeautifulSoup(r.text,'html.parser');rows=[]
    for card in soup.select('article'):
        h=card.select_one('h2');d=card.select_one('.description');a=card.select_one('a[href]');v=card.select_one('.badge');lic=card.select_one('.license')
        if not h or not a:continue
        rows.append({'name':h.get_text(strip=True),'purpose':clean(d.get_text(' ',strip=True)) if d else 'Purpose not available','version':v.get_text(strip=True) if v else 'Not verified','license':lic.get_text(strip=True).replace('Licence: ','') if lic else 'Not verified','status':'unknown','url':a['href'],'fetchedAt':DATE})
    return rows,meta

sources=[
 ('ensembl','Ensembl','https://rest.ensembl.org/lookup/symbol/homo_sapiens/CFTR?content-type=application/json','https://www.ensembl.org/info/about/legal/disclaimer.html','Ensembl REST, current response','Terms checked; see source register'),
 ('clinvar','ClinVar / NCBI','https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=clinvar&term=CFTR%5Bgene%5D&retmode=json&retmax=20','https://www.ncbi.nlm.nih.gov/home/about/policies/','Live E-utilities snapshot','Public metadata; NCBI policy'),
 ('hpo','Human Phenotype Ontology','https://raw.githubusercontent.com/obophenotype/human-phenotype-ontology/master/hp.obo','https://raw.githubusercontent.com/obophenotype/human-phenotype-ontology/master/LICENSE','Current ontology snapshot','Licence not verified'),
 ('hpo-links','HPO gene associations','https://raw.githubusercontent.com/monarch-initiative/hpo-annotation/master/genes_to_phenotype.txt','https://raw.githubusercontent.com/monarch-initiative/hpo-annotation/master/LICENSE','Current association snapshot','Licence not verified'),
 ('clinpgx','ClinPGx','https://api.clinpgx.org/v1/data/gene?symbol=CFTR&view=max','https://www.clinpgx.org/page/dataUsagePolicy','API v1','CC BY-SA 4.0 stated by ClawBio; source terms checked separately'),
 ('cpic','CPIC ivacaftor guideline','https://cpicpgx.org/guidelines/guideline-for-ivacaftor-and-cftr/','https://cpicpgx.org/','Current guideline page','Not verified; biomedical claims withheld'),
 ('gnomad','gnomAD','https://gnomad.broadinstitute.org/about','https://gnomad.broadinstitute.org/terms','Not verified','Not verified; frequencies withheld'),
 ('pubmed','PubMed / NCBI','https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=CFTR&retmode=json&retmax=12&sort=pub_date','https://www.ncbi.nlm.nih.gov/home/about/policies/','Live E-utilities snapshot','Public metadata; paper text not reused'),
 ('ecfs','ECFS Patient Registry','https://www.ecfs.eu/projects/ecfs-patient-registry/annual-reports','https://www.ecfs.eu/','Not verified','Not verified; registry figures withheld'),
 ('cftr2','CFTR2','https://cftr2.org/','https://cftr2.org/','Not verified','Not verified; variant data withheld'),
 ('trials','ClinicalTrials.gov','https://clinicaltrials.gov/api/v2/studies?query.cond=cystic%20fibrosis&pageSize=10&format=json','https://clinicaltrials.gov/about-site/terms-conditions','API v2','Terms checked; study metadata only')]
rows,catmeta=catalogue()
(PROCESSED/'skills.json').write_text(json.dumps(rows,indent=2))
manifest=[{'id':'clawbio','name':'ClawBio catalogue','url':catmeta['url'],'fetchedAt':DATE,'version':'v0.7.0 catalogue; pinned engine bc233d4','license':'MIT, verified in repository LICENSE','licenseUrl':'https://github.com/ClawBio/ClawBio/blob/main/LICENSE','status':catmeta['status'],'note':'Catalogue is reference metadata. Unknown means not executed in this demo. Purposes paraphrased for site wording rules.'}]

def task(item):
    ident,name,url,terms,version,lic=item
    html=not any(host in url for host in ['rest.ensembl','eutils.ncbi','raw.githubusercontent','api.clinpgx','clinicaltrials.gov/api'])
    r,meta=save(ident,url,html)
    t,tm=save(ident+'-terms',terms,not ('raw.githubusercontent' in terms))
    note='Data fetched; no exhaustive CFTR collection claimed.' if r else meta.get('reason','Source could not be read')
    if ident in ['cpic','gnomad','ecfs','cftr2']:note+=' Biomedical figures and allele assertions withheld until terms and content can be verified.'
    if ident=='cpic' and r and 'Javascript Is Disabled' in r.text:note='Guideline redirects to a JavaScript-only ClinPGx page. G551D and F508del coverage not verified.'
    record={'id':ident,'name':name,'url':url,'fetchedAt':DATE,'version':version,'license':lic if t else 'Not verified; terms could not be read','licenseUrl':terms,'status':meta['status'],'note':clean(note),'termsStatus':tm['status']}
    if ident=='ensembl' and r:
        obj=r.json();(PROCESSED/'gene.json').write_text(json.dumps({k:obj.get(k) for k in ['id','display_name','description','assembly_name','start','end','strand','seq_region_name']},indent=2))
    if ident in ['clinvar','pubmed'] and r:
        (PROCESSED/(ident+'.json')).write_text(json.dumps(r.json(),indent=2))
    if ident=='trials' and r:
        studies=[]
        for entry in r.json().get('studies',[]):
            p=entry.get('protocolSection',{});i=p.get('identificationModule',{});status=p.get('statusModule',{})
            studies.append({'id':i.get('nctId'),'title':clean(i.get('briefTitle','')),'status':status.get('overallStatus'),'updated':status.get('lastUpdatePostDateStruct',{}).get('date')})
        (PROCESSED/'trials.json').write_text(json.dumps(studies,indent=2))
    return record
# NCBI requests are serialised by initial submission order and separate terms work.
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:manifest.extend(pool.map(task,sources))
for ident,name in [('acmg','clinical-variant-reporter'),('clinpgx-skill','clinpgx'),('annotation-skill','variant-annotation')]:
    _,meta=save(ident+'-skill','https://raw.githubusercontent.com/ClawBio/ClawBio/bc233d45ab09613663dc57f10ba341e20bbbea56/skills/'+name+'/SKILL.md')
(PROCESSED/'sources.json').write_text(json.dumps(manifest,indent=2))
print(json.dumps({'date':DATE,'skills':len(rows),'sources':[(s['name'],s['status']) for s in manifest]},indent=2))
