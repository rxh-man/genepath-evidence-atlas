"""Record the deterministic file-based demo with measured execution timings.
No language model, chat, patient input or automatic clinical approval.
"""
from pathlib import Path
from datetime import datetime,timezone
from time import perf_counter
from types import SimpleNamespace
import hashlib,json,subprocess,sys,shutil
ROOT=Path(__file__).resolve().parents[1];RUN=ROOT/'data/processed/run';RUN.mkdir(parents=True,exist_ok=True)
sys.path.insert(0,str(ROOT/'scripts/vendor/skills/clinical-variant-reporter'))
from acmg_engine import VariantEvidence,classify_variant
from self_audit import audit_classified,HET_MIN_ALT_FRACTION,MIN_ALT_READS
started=datetime.now(timezone.utc).isoformat();origin=perf_counter();agents=[];events=[];handoffs=[];received_hashes={}
def read(name):return json.loads((RUN/name).read_text())
def write(name,obj): (RUN/name).write_text(json.dumps(obj,indent=2))
def stage(ident,name,role,tools,received,produced,fn,human=False):
 start=perf_counter();timestamp=datetime.now(timezone.utc).isoformat()
 for file in received:
  candidate=RUN/file
  if candidate.exists():received_hashes[(ident,file)]=hashlib.sha256(candidate.read_bytes()).hexdigest()
 events.append({'agentId':ident,'event':'start','at':timestamp,'offsetMs':round((start-origin)*1000,3),'message':name+' starts','tool':None,'durationMs':None})
 for tool in tools:events.append({'agentId':ident,'event':'tool','at':timestamp,'offsetMs':round((perf_counter()-origin)*1000,3),'message':'Loading '+tool['name']+' · '+tool['version'],'tool':tool,'durationMs':None})
 result=fn();duration=round((perf_counter()-start)*1000,3)
 agent={'id':ident,'name':name,'role':role,'human':human,'usesLanguageModel':False,'tools':tools,'received':received,'produced':produced,'startedAt':timestamp,'durationMs':duration,**result}
 agents.append(agent);events.append({'agentId':ident,'event':'done','at':datetime.now(timezone.utc).isoformat(),'offsetMs':round((perf_counter()-origin)*1000,3),'message':name+' · '+result['status'],'tool':None,'durationMs':duration})
 return agent
own=lambda name:{'name':name,'version':'GENEPATH 1.0','url':None}
skill=lambda name:{'name':name,'version':'0.1.0 · pinned bc233d4','url':'https://github.com/ClawBio/ClawBio/blob/bc233d45ab09613663dc57f10ba341e20bbbea56/skills/'+name+'/SKILL.md'}
def outcome(status,decisions,declined,why):return {'status':status,'decisions':decisions,'declined':declined,'why':why}
def trace(rule,decision,reason):return {'rule':rule,'decision':decision,'reason':reason}
def orchestrate():
 plan={'runId':'GP-DEMO-001','input':'demo.vcf','sequence':['input','annotation','classification','medicine','case','ranking','checker','writer','sign-off'],'languageModel':False,'mode':'fixed rules, file handoffs'};write('plan.json',plan)
 return outcome('Recorded',['Dispatch the fixed fictional CFTR run.'],['No free-form chat or model decisions.'],[trace('Fixed pipeline order','Dispatch nine downstream roles','The run is reproducible from files and fixed tools.')])
stage('orchestrator','Orchestrator','Dispatch the fixed pipeline and track shared files.',[own('File-based dispatcher')],['demo.vcf'],['plan.json'],orchestrate)
def input_step():
 rows=[]
 for line in (ROOT/'data/demo.vcf').read_text().splitlines():
  if line.startswith('#'):continue
  cols=line.split('\t');gt,ad=cols[9].split(':');rows.append({'chrom':cols[0],'position':int(cols[1]),'id':cols[2],'ref':cols[3],'alt':cols[4],'genotype':gt,'reads':[int(v) for v in ad.split(',')],'fictional':True})
 write('input.json',{'sample':'SYNTHETIC_DEMO','fictional':True,'rows':rows,'sha256':hashlib.sha256((ROOT/'data/demo.vcf').read_bytes()).hexdigest()})
 return outcome('Processed',[f'Parsed {len(rows)} fictional rows.'],['No unlabelled or personal input accepted by this fixed demo.'],[trace('VCF parser, fixed synthetic fixture',f'{len(rows)} rows retained','Every row belongs to the explicitly fictional input.')])
stage('input','Input','Parse the fixed fictional VCF and read counts.',[own('Synthetic VCF parser')],['plan.json','demo.vcf'],['input.json'],input_step)
def annotate():
 data=read('input.json');rows=[{'id':r['id'],'identity':'Not yet verified','publicAnnotation':None} for r in data['rows']];write('annotation.json',{'rows':rows,'skillExecuted':False,'snapshot':'sources.json'})
 return outcome('Not run',['Retain identity gaps on every invented allele.'],['No public variant annotation assigned to invented calls.','Windows support not assessed in this run.'],[trace('Identity prerequisite','Withhold annotation','The fixed alleles are invented; a public identity has not been established.')])
stage('annotation','Annotation','Keep public identity and annotation provenance separate from invented calls.',[skill('variant-annotation'),own('Identity prerequisite checker')],['input.json','sources.json'],['annotation.json'],annotate)
def classification():
 rows=read('input.json')['rows'];outputs=[];why=[]
 for row in rows:
  ev=VariantEvidence(chrom=row['chrom'],pos=row['position'],ref=row['ref'],alt=row['alt'],gene='CFTR');classified=classify_variant(ev);record=SimpleNamespace(sample={'GT':row['genotype'],'AD':','.join(map(str,row['reads']))},genotype=row['genotype']);audit=audit_classified(classified,record=record)
  total=sum(row['reads']);alt=row['reads'][1];codes=[v.code for v in audit.violations]
  outputs.append({'id':row['id'],'status':'undecided' if not audit.passed else 'not assessed','classification':None,'engineResult':classified.classification,'auditCodes':codes,'activatedCriteria':classified.triggered_codes})
  reason=f'Fictional alternate reads {alt} of {total}; minimum alternate reads {MIN_ALT_READS}, heterozygous fraction floor {HET_MIN_ALT_FRACTION:.0%}, from pinned ClawBio self-audit.' if codes else 'No public identity or activated evidence criterion is available.'
  why.append(trace('ClawBio ACMG engine + self-audit / '+row['id'],'Classification withheld'+(' / '+', '.join(codes) if codes else ''),reason))
 write('classification.json',{'rows':outputs,'source':'ClawBio bc233d4','inputFictional':True})
 return outcome('Engine executed',[f'Checked {len(outputs)} fictional calls with the actual ClawBio engine.'],['No classification asserted from unverified allele identity.'],why)
stage('classification','Classification','Apply the actual ACMG engine and read-count self-audit.',[skill('clinical-variant-reporter')],['input.json','annotation.json'],['classification.json'],classification)
def medicine():
 start=perf_counter();command=[sys.executable,str(ROOT/'scripts/vendor/skills/clinpgx/clinpgx.py'),'--gene','CFTR','--drug','ivacaftor','--output',str(ROOT/'data/raw/clinpgx-run')]
 proc=subprocess.run(command,capture_output=True,text=True,timeout=120);(ROOT/'data/raw/clinpgx-run-console.txt').write_text(proc.stdout+proc.stderr)
 if proc.returncode==0:
  data=json.loads((ROOT/'data/raw/clinpgx-run/result.json').read_text());write('medicine.json',{'executed':True,'summary':data['summary'],'alleleFacts':'Not yet verified','qatar':'NOT VERIFIED'})
 else:write('medicine.json',{'executed':False,'summary':None,'alleleFacts':'Not yet verified','qatar':'NOT VERIFIED'})
 return outcome('Executed' if proc.returncode==0 else 'Unavailable',['Public CFTR gene and ivacaftor query attempted.'],['No invented allele matched to a guideline or label.','No Qatar medicine access assertion.'],[trace('Actual ClawBio clinpgx CLI','Retain raw response; withhold allele conclusions','Source usage terms and exact allele lists remain unverified.')])
stage('medicine','Medicine','Query public medicine references without inferring access or allele guidance.',[skill('clinpgx')],['classification.json'],['medicine.json'],medicine)
def case_step():
 base=json.loads((ROOT/'data/processed/result.json').read_text());cases=base['cases'];edges=[]
 for i,a in enumerate(cases):
  for b in cases[i+1:]:
   variant=sorted(set(a['variantIds'])&set(b['variantIds']));symptom=sorted(set(a['termIds'])&set(b['termIds']))
   if variant or symptom:edges.append({'from':a['id'],'to':b['id'],'sharedVariants':variant,'sharedTerms':symptom})
 write('cases.json',{'cases':cases,'edges':edges,'fictional':True})
 return outcome('Computed',[f'Linked {len(cases)} fictional cases with {len(edges)} shared-file edges.'],['Similarity does not establish a clinical cause or outcome.'],[trace('Intersection of invented call IDs and symptom IDs','Retain shared-term and shared-call links','Only the fictional library was read.')])
stage('case','Case','Match shared calls and symptoms in the fictional library.',[own('Fictional case intersection checker')],['classification.json','medicine.json'],['cases.json'],case_step)
def ranking():
 base=json.loads((ROOT/'data/processed/result.json').read_text());priorities={'undecided':0,'not assessed':1,'uncertain':2,'classified':3};rows=sorted(base['variants'],key=lambda v:(priorities[v['status']],-v['matchCount'],v['id']));write('ranking.json',{'ids':[v['id'] for v in rows],'rows':rows});base['variants']=rows;(ROOT/'data/processed/result.json').write_text(json.dumps(base,indent=2));write('result.json',base);why=[trace('Gap group, then matched-term count',v['id']+' ranked '+str(i+1),v['rankedBecause']+' Not ranked higher because: '+v['notHigherBecause']) for i,v in enumerate(rows)]
 return outcome('Computed',['Order gaps before fictional symptom counts.'],['Matched symptom terms are not probabilities or clinical conclusions.'],why)
stage('ranking','Ranking','Order unresolved gaps first, then fictional symptom matches.',[own('Gap-first ranking rule')],['classification.json','cases.json'],['ranking.json','result.json'],ranking)
def checker():
 proc=subprocess.run([sys.executable,str(ROOT/'scripts/check_results.py'),str(ROOT/'data/processed/result.json')],capture_output=True,text=True,timeout=20);audit=json.loads(proc.stdout);write('checker.json',audit)
 return outcome('Passed' if audit['passed'] else 'Flagged',['Checked only the structured result file.'],['Does not verify medical accuracy or source entailment.'],[trace('Independent source, phase and medicine invariants','Passed' if audit['passed'] else 'Flagged',f"{len(audit['flags'])} source-reference flags, computed from result.json. Claim-level verification remains separate.")])
stage('checker','Checker','Check the result file independently before report output.',[own('Independent result checker')],['result.json'],['checker.json'],checker)
def writer():
 proc=subprocess.run([sys.executable,str(ROOT/'scripts/build_results.py')],capture_output=True,text=True,timeout=30)
 if proc.returncode:raise RuntimeError('Result generation failed: '+proc.stderr)
 data=json.loads((ROOT/'data/processed/result.json').read_text());write('family.json',data['family']);write('reports.json',{'runId':data['runId'],'views':['clinician','family','evidence'],'readingGrade':data['readingGrade'],'familyLocked':True})
 return outcome('Produced',['Generate three views from a shared result file.'],['No language model writes or decides this report.','No family release before fictional human review.'],[trace('Deterministic report templates','Emit checked views and short family story','The same sourced result drives each view. Reading grade is a computed approximation.')])
stage('writer','Writer','Render fixed plain-language templates from the checked result.',[own('Deterministic report writer')],['ranking.json','checker.json','result.json'],['result.json','family.json','reports.json'],writer)
def signoff():
 write('signoff.json',{'status':'Pending','human':True,'clinician':'Dr Noor, fictional clinician','approved':False,'familyLocked':True,'scope':'Session-only demo. No real clinical approval.'})
 return outcome('Awaiting human review',['Keep the family view locked in the recorded run.'],['No agent can perform the human sign-off.','No approval wait time is invented.'],[trace('Human-only, named, run-bound approval','Await fictional clinical review','Recorded duration measures creation of the pending state, not a completed review.')])
stage('sign-off','Sign-off','A human clinician reviews before sharing. This is not an agent.',[own('Session-only fictional approval gate')],['result.json','reports.json'],['signoff.json'],signoff,True)
# Every edge names a file that actually exists at the end of this run.
for a,b,file in [('orchestrator','input','plan.json'),('input','annotation','input.json'),('input','classification','input.json'),('annotation','classification','annotation.json'),('classification','medicine','classification.json'),('classification','case','classification.json'),('medicine','case','medicine.json'),('case','ranking','cases.json'),('ranking','checker','result.json'),('checker','writer','checker.json'),('ranking','writer','ranking.json'),('writer','sign-off','reports.json')]:
 p=(ROOT/'data/processed/result.json') if file=='result.json' else RUN/file
 handoffs.append({'from':a,'to':b,'file':file,'sha256':received_hashes.get((b,file),hashlib.sha256(p.read_bytes()).hexdigest()),'at':next(agent['startedAt'] for agent in agents if agent['id']==b)})
log={'schemaVersion':'1.0','runId':'GP-DEMO-001','recordedAt':started,'completedAt':datetime.now(timezone.utc).isoformat(),'durationMs':round((perf_counter()-origin)*1000,3),'usesLanguageModel':False,'mode':'Fixed rules and file handoffs, no agent chat','agents':agents,'events':events,'handoffs':handoffs,'timingNote':'Measured wall-clock durations. Medicine may use the ClawBio public-reference cache. Pending sign-off duration is gate preparation, not review time.'}
for folder in ['data/processed','src/lib/genepath','public/downloads']:(ROOT/folder/'run-log.json').write_text(json.dumps(log,indent=2))
print('Recorded',len(agents),'roles and',len(handoffs),'file handoffs in',log['durationMs'],'ms')
