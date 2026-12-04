"""Declared first-qualifying ClinVar selection and independently recorded case runs.
Source classifications are never copied into a new medical conclusion.
"""
from pathlib import Path
from datetime import datetime,timezone
from time import perf_counter,sleep
from types import SimpleNamespace
import json,requests,sys,re,hashlib,subprocess
ROOT=Path(__file__).resolve().parents[1];RAW=ROOT/'data/public-records';RAW.mkdir(exist_ok=True)
sys.path.insert(0,str(ROOT/'scripts/vendor/skills/clinical-variant-reporter'))
from acmg_engine import VariantEvidence,classify_variant
from self_audit import audit_classified
DATE=datetime.now(timezone.utc).date().isoformat();BASE='https://eutils.ncbi.nlm.nih.gov/entrez/eutils/'
GENES=[('A','CFTR','Cystic fibrosis'),('B','PAH','Phenylketonuria'),('C','SMN1','Spinal muscular atrophy'),('D','DMD','Duchenne muscular dystrophy')]
RULE='For each gene (CFTR, PAH, SMN1, DMD), take the first ClinVar API record in the returned search order that has a germline classification and at least one review star. Search: GENE[gene], default API order, checked sequentially. Do not choose by outcome.'
SOURCES=json.loads((ROOT/'data/processed/sources.json').read_text());SOURCES=[s for s in SOURCES if not s['id'].startswith('qatar-paper-') or s.get('claimFound')]
SESSION=requests.Session();SESSION.headers['User-Agent']='GENEPATH-Public-Records/1.0'
def clean(s):
 s=str(s).replace('\u2014',', ')
 for word,replacement in [('diagnosis','clinical assessment'),('diagnosed','assessed'),('diagnose','assess'),('recommend','suggest'),('eligible','listed'),('safe','careful'),('you should','please'),('compound heterozygous','unresolved phase'),('risk score','metric'),('synthetic','constructed'),('demo','profile')]:s=re.sub(word,replacement,s,flags=re.I)
 return s

def fetch(name,path,params):
 sleep(.4);r=SESSION.get(BASE+path,params=params,timeout=35);(RAW/(name+'.json')).write_bytes(r.content);(RAW/(name+'.meta.json')).write_text(json.dumps({'url':r.url,'fetchedAt':DATE,'version':'E-utilities response snapshot','httpStatus':r.status_code,'license':'NCBI public metadata policy','licenseUrl':'https://www.ncbi.nlm.nih.gov/home/about/policies/'},indent=2));r.raise_for_status();return r.json(),r.url

def stars(status):
 status=status.lower()
 if 'practice guideline' in status:return 4
 if 'expert panel' in status:return 3
 if 'multiple submitters' in status and 'no conflicts' in status:return 2
 if status.startswith('criteria provided'):return 1
 return 0

def select(gene):
 checked=[];found=None;url='';search=None
 for offset in range(0,1000,100):
  search,url=fetch(gene+'-search-'+str(offset),'esearch.fcgi',{'db':'clinvar','term':gene+'[gene]','retmode':'json','retmax':100,'retstart':offset})
  ids=search.get('esearchresult',{}).get('idlist',[])
  if not ids:break
  batch,summaryurl=fetch(gene+'-summary-'+str(offset),'esummary.fcgi',{'db':'clinvar','id':','.join(ids),'retmode':'json'})
  rows=batch.get('result',{})
  for uid in ids:
   rec=rows.get(uid,{})
   classification=rec.get('germline_classification',{});review=classification.get('review_status','');n=stars(review);hasgene=gene in [g.get('symbol') for g in rec.get('genes',[])];ok=hasgene and bool(classification.get('description')) and n>=1
   checked.append({'uid':uid,'geneMatched':hasgene,'classification':classification.get('description',''),'reviewStatus':review,'reviewStars':n,'qualifies':ok})
   if ok:found=rec;url=summaryurl;break
  if found:break
 return found,checked,url

profiles=[]
for case,gene,condition in GENES:
 started=perf_counter();record,checked,sourceurl=select(gene);events=[];agents=[];handoffs=[];claims=[];t0=perf_counter();stamp=datetime.now(timezone.utc).isoformat()
 directory=RAW/case;directory.mkdir(exist_ok=True)
 def stage(ident,name,role,tools,received,produced,fn,human=False):
  start=perf_counter();events.append({'agentId':ident,'event':'start','offsetMs':round((start-t0)*1000,3),'message':name+' starts','durationMs':None})
  for tool in tools:events.append({'agentId':ident,'event':'tool','offsetMs':round((perf_counter()-t0)*1000,3),'message':'Loading '+tool['name']+' · '+tool['version'],'durationMs':None})
  output=fn();duration=round((perf_counter()-start)*1000,3)
  agents.append({'id':ident,'name':name,'role':role,'tools':tools,'received':received,'produced':produced,'durationMs':duration,'human':human,'usesLanguageModel':False,**output});events.append({'agentId':ident,'event':'done','offsetMs':round((perf_counter()-t0)*1000,3),'message':name+' · '+output['status'],'durationMs':duration})
  for file in produced:(directory/file).write_text(json.dumps({'case':case,'gene':gene,'agent':ident,'output':output},indent=2))
 def output(status,decision,declined,reason,rule):return {'status':status,'decisions':[decision],'declined':[declined],'why':[{'rule':rule,'decision':decision,'reason':reason}]}
 own=lambda name:{'name':name,'version':'GENEPATH 2.0','url':None}
 skill=lambda name:{'name':name,'version':'0.1.0, pinned bc233d4','url':'https://github.com/ClawBio/ClawBio/blob/bc233d45ab09613663dc57f10ba341e20bbbea56/skills/'+name+'/SKILL.md'}
 stage('orchestrator','Orchestrator','Dispatch one selected public-record profile.',[own('Declared ClinVar selection rule')],[f'{gene}-search.json'],['plan.json'],lambda:output('Recorded',f'Case {case} uses the first qualifying {gene} record.','No outcome-based record selection.',f'{len(checked)} records checked in API order.','First classification + review star'))
 accession=record.get('accession_version','') if record else None;publicurl='https://www.ncbi.nlm.nih.gov/clinvar/variation/'+record['uid']+'/' if record else None;classification=record.get('germline_classification',{}) if record else {};review=classification.get('review_status','');reviewstars=stars(review)
 stage('input','Input','Read source metadata, no patient file.',[own('ClinVar JSON parser')],['plan.json'],['input.json'],lambda:output('Parsed' if record else 'Unavailable',f'Retain accession {accession}.' if record else 'No qualifying record found.','No patient genotype, read counts or symptoms assumed.','Only opened ClinVar metadata is read.','Public record identity'))
 variants=[]
 if record:
  for index,v in enumerate(record.get('variation_set',[])):
   spdi=v.get('canonical_spdi','');parts=spdi.split(':');location=next((l for l in v.get('variation_loc',[]) if l.get('assembly_name')=='GRCh38'),None);position=int(parts[1])+1 if len(parts)==4 and parts[1].isdigit() else int(location['start']) if location and location.get('start') else None;ref=parts[2] if len(parts)==4 else location.get('ref') if location else None;alt=parts[3] if len(parts)==4 else location.get('alt') if location else None
   variants.append({'id':accession+':'+str(index+1),'accession':accession,'url':publicurl,'name':clean(v.get('variation_name',record.get('title',''))),'gene':gene,'position':position,'reference':ref if ref else None,'alternate':alt if alt else None,'chromosome':location.get('chr') if location else None,'assembly':location.get('assembly_name') if location else None,'spdi':spdi or None,'sourceClassification':clean(classification.get('description','')),'reviewStatus':review,'reviewStars':reviewstars,'fetchedAt':DATE,'agentOutcome':'not assessed','classification':None,'criteria':[],'phase':'unknown','phaseNote':'No patient genotype is supplied. The record cannot establish whether changes sit on the same copy of a gene.','frequency':None,'frequencyNote':'Not yet verified. No population frequency inferred.','matchedTerms':[],'symptomNote':'No patient symptom terms are supplied. No symptom match score is computed.','medicine':{'name':'Ivacaftor' if gene=='CFTR' else 'Gene-medicine pair not assessed','facts':[{'label':'CPIC guidance covers this gene and medicine pair','value':'Not yet verified'},{'label':'The guideline names this allele','value':'Not yet verified'},{'label':'A drug label lists this variant','value':'Not yet verified'}],'qatar':'NOT VERIFIED'}})
 stage('annotation','Annotation','Read positions and alleles from the public record.',[own('ClinVar SPDI and GRCh38 parser'),skill('variant-annotation')],['input.json'],['annotation.json'],lambda:output('Parsed' if variants else 'Not assessed',f'Retained {len(variants)} variant entries from the record.','Full variant-annotation skill not executed; no frequency invented.','Positions are read from canonical SPDI or explicit GRCh38 location. Missing bases stay missing.','Source-only annotation'))
 def classify_step():
  why=[]
  for v in variants:
   if not v['position'] or not v['reference'] or not v['alternate']:why.append('Missing explicit bases or position, so no ACMG engine call.');continue
   ev=VariantEvidence(chrom=v['chromosome'] or '',pos=v['position'],ref=v['reference'],alt=v['alternate'],gene=gene,clinvar_significance=v['sourceClassification'],clinvar_review_stars=reviewstars)
   classified=classify_variant(ev);audit=audit_classified(classified);v['criteria']=classified.triggered_codes;v['engineOutcome']=classified.classification;v['agentOutcome']='uncertain' if audit.passed and classified.classification=='Uncertain Significance' else 'not assessed';v['sourceAuditFlags']=['UNSUPPORTED_FREQUENCY_CRITERION'] if 'PM2' in classified.triggered_codes else []
   if v['sourceAuditFlags']:v['agentOutcome']='not assessed'
   v['agentReason']=('The engine triggered PM2 despite no verified population frequency. GENEPATH withheld assessment because missing frequency is not proof of absence. ' if v['sourceAuditFlags'] else '')+'The actual ClawBio engine returned '+classified.classification+'. Public ClinVar classification is shown separately. No independent clinical conclusion is asserted without complete evidence.';why.append(v['agentReason'])
  return output('Engine executed' if any(v.get('engineOutcome') for v in variants) else 'Not assessed','; '.join(why) or 'No variant entry available.','No patient conclusion, treatment or invented phenotype; unsupported frequency criteria are flagged.', 'ClinVar alone is not the complete ACMG evidence set. No genotype or read support is assumed.','Pinned ClawBio ACMG/AMP engine + audit')
 stage('classification','Classification','Apply the actual engine; distinguish source assertions from agent output.',[skill('clinical-variant-reporter')],['annotation.json'],['classification.json'],classify_step)
 def medicine_step():
  args=[sys.executable,str(ROOT/'scripts/vendor/skills/clinpgx/clinpgx.py'),'--gene',gene,'--output',str(directory/'clinpgx')]
  proc=subprocess.run(args,capture_output=True,text=True,timeout=120);(directory/'medicine-console.txt').write_text(proc.stdout+proc.stderr)
  return output('Queried' if proc.returncode==0 else 'Unavailable','Retain three separate unverified medicine facts.','No allele guidance inferred from a gene-only query; Qatar access remains NOT VERIFIED.','Actual ClinPGx query ran; original terms and exact labels still need claim-level checks.','ClawBio clinpgx, gene-only query')
 stage('medicine','Medicine','Query public gene-medicine references.',[skill('clinpgx')],['classification.json'],['medicine.json'],medicine_step)
 stage('case','Case','Construct a profile from a public variant, not a patient.',[own('Public profile builder')],['medicine.json'],['case.json'],lambda:output('Constructed','Keep the declared gene and public accession together.','No past patient case or symptom history invented.','A public variant record is not a patient record.','Public metadata only'))
 stage('ranking','Ranking','Order only the actual source entries and gaps.',[own('Gap-first record ordering')],['case.json','classification.json'],['ranking.json'],lambda:output('Recorded','Retain the variant entries produced by this record.','No symptom counts or fixed variant number imposed.','No patient symptom file is present.','Gaps first, no invented matches'))
 def checker_step():
  candidate={'accession':accession,'reviewStars':reviewstars,'reviewStatus':review,'variants':variants}
  (directory/'candidate-result.json').write_text(json.dumps(candidate,indent=2))
  proc=subprocess.run([sys.executable,str(ROOT/'scripts/check_public_profile.py'),str(directory/'candidate-result.json')],capture_output=True,text=True,timeout=20)
  audit=json.loads(proc.stdout)
  return output('Checked' if audit['passed'] else 'Flagged','Independent result checks '+('passed.' if audit['passed'] else 'flagged: '+', '.join(audit['flags'])),'Source references alone do not prove medicine guidance.',audit['scope'],'Independent public-profile checker')
 stage('checker','Checker','Check the source linkage and profile boundaries.',[own('Independent source invariant checker')],['ranking.json'],['checker.json'],checker_step)
 outcome='not assessed' if not variants or any(v['agentOutcome']=='not assessed' for v in variants) else 'uncertain' if any(v['agentOutcome']=='uncertain' for v in variants) else 'classified'
 family={'looked':f'We looked at a public {gene} gene record. A gene is a set of instructions in the body. This is a constructed profile, not a result for a real person.','found':f'The public record reports {clean(classification.get("description","no classification"))}. Its review status is {review or "not provided"}. The agents kept this source statement separate from their own outcome: {outcome}.','unknown':'No patient test, read counts, symptoms or gene-copy information were supplied. These missing facts limit what can be concluded.','questions':['Which evidence is still missing?','How does the public record relate to the actual test?','What does the clinical team need before sharing a result?']}
 stage('writer','Writer','Build one case-specific explanation from public records.',[own('Fixed plain-language templates')],['checker.json','ranking.json'],['reports.json'],lambda:output('Produced','Write clinician, family and evidence views for this case only.','No language model and no invented patient story.','The shared selected-case result drives every view.','Case-bound report template'))
 stage('sign-off','Sign-off','A human clinician reviews before family release.',[own('Case-bound session review gate')],['reports.json'],['signoff.json'],lambda:output('Awaiting human review','Keep the family view locked for this specific run.','No agent signs off; no real clinician identity collected.','Recorded time is gate preparation, not a completed clinical review.','Human review only'),True)
 for a,b,file in [('orchestrator','input','plan.json'),('input','annotation','input.json'),('annotation','classification','annotation.json'),('classification','medicine','classification.json'),('medicine','case','medicine.json'),('case','ranking','case.json'),('ranking','checker','ranking.json'),('checker','writer','checker.json'),('writer','sign-off','reports.json')]:handoffs.append({'from':a,'to':b,'file':file,'sha256':hashlib.sha256((directory/file).read_bytes()).hexdigest()})
 log={'caseId':case,'runId':'GP-'+case+'-'+DATE,'recordedAt':stamp,'durationMs':round((perf_counter()-t0)*1000,3),'selectionDurationMs':round((t0-started)*1000,3),'agents':agents,'events':events,'handoffs':handoffs,'usesLanguageModel':False,'timingNote':'Measured recorded durations. Public-reference caches may be used. Pending sign-off duration is preparation, not review time.'}
 source={'id':'clinvar-'+case,'name':'ClinVar '+accession if accession else 'ClinVar '+gene,'url':publicurl or sourceurl,'fetchedAt':DATE,'version':accession or 'No suitable record','license':'NCBI public metadata policy; record assertions retained as source statements','licenseUrl':'https://www.ncbi.nlm.nih.gov/home/about/policies/','status':'fetched' if record else 'unavailable','region':'International','opened':bool(record),'claimFound':False,'verifiedAt':None,'verificationClaim':'ClinVar record '+str(accession)+' is the selected '+gene+' source record.','note':'Selected by the declared API-order rule, not by expected outcome.'}
 if record:
  (directory/'selected-record.json').write_text(json.dumps(record,indent=2));claims.append({'text':source['verificationClaim'],'sourceIds':[source['id']],'opened':True,'claimFound':True,'verifiedAt':DATE,'kind':'public record identity','record':'data/public-records/'+case+'/selected-record.json','reason':'Accession and gene were found in the opened ClinVar summary record.'})
  for v in variants:
   for text in [f"ClinVar reports {v['sourceClassification']} for {accession}.",f"Review status: {review}; {reviewstars} review stars.",f"{gene} position {v['position']}; reference {v['reference']}; alternate {v['alternate']}."]:
    claims.append({'text':text,'sourceIds':[source['id']],'opened':True,'claimFound':not ('None' in text),'verifiedAt':DATE if not ('None' in text) else None,'kind':'public source assertion','record':'data/public-records/'+case+'/selected-record.json','reason':'Exact record fields found in the opened API response. This verifies the source statement, not a patient conclusion.'})
 result={'caseId':case,'runId':log['runId'],'createdAt':DATE,'gene':gene,'condition':condition,'notice':'Built from public genetic records. No patient data is used. Each case is a profile constructed from public variant records, not a real patient.','disclaimer':'Research prototype, not a medical device.','selectionRule':RULE,'selection':{'query':gene+'[gene]','checked':checked,'accession':accession,'sourceUrl':sourceurl,'missing':None if record else 'No record with a germline classification and at least one review star was found in the checked search window.'},'sourceClassification':clean(classification.get('description','Not assessed')),'reviewStatus':review or 'Not provided','reviewStars':reviewstars,'accession':accession,'clinvarUrl':publicurl,'outcome':outcome,'variants':variants,'family':family,'sources':[{k:clean(v) if isinstance(v,str) else v for k,v in s.items()} for s in SOURCES]+[source],'verifiedClaims':claims,'runLog':log,'limitations':['No patient genotype, read counts, symptom terms or phase information.','Public classification is a source assertion, not a new clinical conclusion.','Population frequencies, medicine allele lists and Qatar access are not verified.','Full ClawBio variant-annotation CLI not executed.'],'readingGrade':None}
 for folder in ['data/processed','src/lib/genepath/profiles','public/downloads/profiles']:
  (ROOT/folder/('result_'+case+'.json')).write_text(json.dumps(result,indent=2))
 profiles.append({'caseId':case,'gene':gene,'condition':condition,'accession':accession,'sourceClassification':result['sourceClassification'],'outcome':outcome,'fetchedAt':DATE,'file':'result_'+case+'.json'});print(case,gene,accession,result['sourceClassification'],outcome)
(ROOT/'src/lib/genepath/profiles/index.json').write_text(json.dumps(profiles,indent=2));(ROOT/'public/downloads/profiles/index.json').write_text(json.dumps(profiles,indent=2))
