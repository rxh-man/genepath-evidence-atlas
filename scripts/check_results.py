"""Independent checker: reads only result.json, never the generating code."""
import json,sys
from pathlib import Path

def check(result):
    flags=[];sources={s['id'] for s in result['sources']}
    for v in result['variants']:
        for claim in v['claims']:
            if claim['kind']=='public' and (not claim.get('sourceIds') or not all(s in sources for s in claim['sourceIds'])):
                flags.append({'variant':v['id'],'reason':'Claim has no resolvable source','claim':claim['text']})
        if v['phase']!='unknown':flags.append({'variant':v['id'],'reason':'Phase is unsupported by this file'})
        if v['medicine']['qatar']!='NOT VERIFIED':flags.append({'variant':v['id'],'reason':'Qatar access has no verification'})
        if len(v['medicine']['facts'])!=3:flags.append({'variant':v['id'],'reason':'Three separate medicine facts are required'})
    return {'checker':'GENEPATH independent source checker','input':'result.json only','passed':not flags,'flags':flags,'scope':'Checks source references, separate medicine facts and phase assertions. It does not validate biomedical accuracy or database identity.'}
if __name__=='__main__':
    path=Path(sys.argv[1]);result=json.loads(path.read_text());audit=check(result);print(json.dumps(audit,indent=2));sys.exit(0 if audit['passed'] else 1)
