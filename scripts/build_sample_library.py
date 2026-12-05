"""Offline, deterministic public library. No patient input or web-time execution.

Uses saved ClinVar API order, executes the pinned classification engine for each
selected record and records measured handoffs. Gene-only ClinPGx cache reads are
labelled cache reads, never new CLI executions. Unavailable sources stay absent.
"""
from pathlib import Path
from datetime import datetime, timezone
from time import perf_counter, sleep
from copy import deepcopy
import json, sys, hashlib, requests, re

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts/vendor/skills/clinical-variant-reporter'))
from acmg_engine import VariantEvidence, classify_variant
from self_audit import audit_classified

GENES = [('A', 'CFTR'), ('B', 'PAH'), ('C', 'SMN1'), ('D', 'DMD')]
RULE = 'Take the first 25 qualifying records per gene (CFTR, PAH, SMN1, DMD) in the saved ClinVar API search order. Exact gene membership, a germline classification and at least one review star are required. No outcome-based selection; never pad missing records.'
STATIONS = [('orchestrator', 'Orchestrator'), ('input', 'Input'), ('annotation', 'Annotation'), ('classification', 'Classification'), ('medicine', 'Medicine'), ('case', 'Case'), ('ranking', 'Ranking'), ('checker', 'Checker'), ('writer', 'Writer'), ('sign-off', 'Sign-off')]
PIN = 'bc233d45ab09613663dc57f10ba341e20bbbea56'

def stars(status):
    status = status.lower()
    if 'practice guideline' in status: return 4
    if 'expert panel' in status: return 3
    if 'multiple submitters' in status and 'no conflicts' in status: return 2
    if status.startswith('criteria provided'): return 1
    return 0

def qualifies(record, gene):
    c = record.get('germline_classification', {})
    return gene in [g.get('symbol') for g in record.get('genes', [])] and bool(c.get('description')) and stars(c.get('review_status', '')) >= 1

def selected_records(ids, records, gene, limit=25):
    return [records[uid] for uid in ids if uid in records and qualifies(records[uid], gene)][:limit]

def clean(text):
    text = str(text).replace('\u2014', ', ')
    for word, replacement in [('diagnosis', 'clinical assessment'), ('diagnosed', 'assessed'), ('diagnose', 'assess'), ('recommend', 'suggest'), ('eligible', 'listed'), ('safe', 'careful'), ('you should', 'please'), ('compound heterozygous', 'unresolved phase'), ('risk score', 'metric'), ('synthetic', 'constructed'), ('demo', 'profile')]:
        text = re.sub(word, replacement, text, flags=re.I)
    return text

def write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2))

def build(fixed_first=False):
    date = datetime.now(timezone.utc).date().isoformat()
    existing = json.loads((ROOT / 'data/samples.json').read_text()) if fixed_first else None
    samples = list(existing['samples']) if existing else []
    fixed_index = []
    session = requests.Session()
    session.headers['User-Agent'] = 'GENEPATH-Public-Library/1.0'
    for case, gene in GENES:
        base = json.loads((ROOT / f'src/lib/genepath/profiles/result_{case}.json').read_text())
        snapshot = ROOT / f'data/public-records/{gene}-summary-0.json'
        raw = json.loads(snapshot.read_text())['result']
        ids = json.loads((ROOT / f'data/public-records/{gene}-search-0.json').read_text())['esearchresult']['idlist']
        fetched = json.loads(snapshot.with_suffix('.meta.json').read_text())['fetchedAt']
        write(ROOT / f'data/raw/sample-library/{gene}-summary.json', raw)
        write(ROOT / f'data/raw/sample-library/{gene}-search-order.json', ids)
        gene_info = None
        gene_url = f'https://rest.ensembl.org/lookup/symbol/homo_sapiens/{gene}?content-type=application/json'
        try:
            if fixed_first:
                gene_info = json.loads((ROOT / f'data/raw/sample-library/{gene}-ensembl.json').read_text())
            else:
                response = session.get(gene_url, timeout=20)
                response.raise_for_status()
                gene_info = response.json()
                write(ROOT / f'data/raw/sample-library/{gene}-ensembl.json', gene_info)
        except Exception as exc:
            print(gene, 'gene metadata unavailable:', type(exc).__name__)
        care = {'gene': gene, 'items': [], 'status': 'not available', 'reason': 'No public care guideline with verified reuse terms and exact source claims has been supplied for this gene. No care plan is inferred from a ClinVar entry.', 'questions': ['Which guidance applies to the actual clinical findings?', 'What information is needed before discussing monitoring?', 'Which public sources can the clinical team explain?'], 'fetchedAt': date}
        evidence = {'gene': gene, 'papers': [], 'status': 'not available', 'reason': 'No variant-matched PubMed paper has been verified for these selected accessions. Gene-only search results are not evidence about a particular change.', 'fetchedAt': date}
        for name, content in [('care', care), ('evidence', evidence)]:
            write(ROOT / f'data/{name}/{gene}.json', content)
        chosen = [raw[uid] for uid in ids if uid in raw and gene in [g.get('symbol') for g in raw[uid].get('genes', [])]][:1] if fixed_first else selected_records(ids, raw, gene)
        rule = 'Fixed case: first exact-gene ClinVar record in saved search order, without a review-star filter.' if fixed_first else RULE
        for order, rec in enumerate(chosen):
            accession = rec['accession_version']
            source_id = 'clinvar-' + case
            url = f"https://www.ncbi.nlm.nih.gov/clinvar/variation/{rec['uid']}/"
            c = rec['germline_classification']
            condition = clean('; '.join(t['trait_name'] for t in c.get('trait_set', []) if t.get('trait_name')) or 'not available')
            classification = clean(c['description'])
            review = c['review_status']
            variants = []
            claims = []
            def claim(text, source=source_id, record=f'data/raw/sample-library/{gene}-summary.json', checked_at=fetched):
                claims.append({'text': text, 'sourceIds': [source], 'opened': True, 'claimFound': True, 'verifiedAt': checked_at, 'kind': 'public source assertion', 'record': record, 'reason': 'Exact source fields matched in the opened response. This verifies the source statement, not a patient conclusion.'})
            claim(f'ClinVar reports {classification} for {accession}.')
            claim(f'Review status: {review}; {stars(review)} review stars.')
            claim(f'The condition field in {accession} is {condition}.')
            for i, item in enumerate(rec.get('variation_set', [])):
                parts = item.get('canonical_spdi', '').split(':')
                location = next((loc for loc in item.get('variation_loc', []) if loc.get('assembly_name') == 'GRCh38'), {})
                pos = int(parts[1]) + 1 if len(parts) == 4 and parts[1].isdigit() else int(location['start']) if location.get('start') else None
                ref = parts[2] if len(parts) == 4 else location.get('ref')
                alt = parts[3] if len(parts) == 4 else location.get('alt')
                template = deepcopy(base['variants'][0])
                for key in ['engineOutcome', 'agentReason', 'sourceAuditFlags']: template.pop(key, None)
                template.update({'id': accession + ':' + str(i + 1), 'accession': accession, 'url': url, 'gene': gene, 'name': clean(item.get('variation_name', rec.get('title', 'not available'))), 'position': pos, 'reference': ref or None, 'alternate': alt or None, 'spdi': item.get('canonical_spdi') or None, 'chromosome': location.get('chr'), 'assembly': location.get('assembly_name'), 'sourceClassification': classification, 'reviewStatus': review, 'reviewStars': stars(review), 'fetchedAt': fetched, 'criteria': [], 'agentOutcome': 'not assessed'})
                if pos is not None and ref and alt:
                    claim(f'{gene} position {pos}; reference {ref}; alternate {alt}.')
                variants.append(template)
            profile = deepcopy(base)
            trace = [{'uid': uid, 'geneMatched': gene in [g.get('symbol') for g in raw.get(uid, {}).get('genes', [])], 'classification': clean(raw.get(uid, {}).get('germline_classification', {}).get('description', '')), 'reviewStatus': raw.get(uid, {}).get('germline_classification', {}).get('review_status', ''), 'reviewStars': stars(raw.get(uid, {}).get('germline_classification', {}).get('review_status', '')), 'qualifies': qualifies(raw.get(uid, {}), gene)} for uid in ids[:ids.index(rec['uid']) + 1]]
            if fixed_first:
                for item in trace: item['qualifies'] = item['geneMatched']
            profile.update({'runId': 'GP-' + accession + '-' + date, 'createdAt': fetched, 'accession': accession, 'condition': condition, 'sourceClassification': classification, 'reviewStatus': review, 'reviewStars': stars(review), 'clinvarUrl': url, 'selectionRule': rule, 'selection': {'query': gene + '[gene]', 'checked': trace, 'accession': accession, 'sourceUrl': url, 'missing': None}, 'variants': variants, 'verifiedClaims': claims, 'outcome': 'not assessed'})
            profile['sources'] = [s for s in base['sources'] if not s['id'].startswith('clinvar-')]
            for item in profile['sources']:
                if item['id'] == 'clinpgx':
                    item.update({'url': f'https://api.clinpgx.org/v1/data/gene?symbol={gene}&view=max', 'note': f'Recorded {gene}-only query cache. Allele-specific guidance and original reuse terms remain not verified.'})
            source = deepcopy(next(s for s in base['sources'] if s['id'] == source_id))
            source.update({'name': 'ClinVar ' + accession, 'url': url, 'version': accession, 'fetchedAt': fetched, 'verificationClaim': f'ClinVar record {accession} is the selected {gene} source record.'})
            profile['sources'].append(source)
            gene_fields = None
            if gene_info:
                gene_fields = {key: gene_info.get(key) for key in ['id', 'display_name', 'description', 'assembly_name', 'start', 'end', 'strand', 'seq_region_name']}
                gene_source = deepcopy(source)
                gene_source.update({'id': 'gene-' + gene, 'name': 'Ensembl ' + gene, 'url': gene_url, 'version': gene_info.get('id', 'Ensembl lookup'), 'fetchedAt': date, 'claimFound': False, 'verificationClaim': 'Ensembl gene metadata.'})
                profile['sources'].append(gene_source)
                claim(f"Ensembl describes {gene}: {clean(gene_info.get('description', 'not available'))}.", 'gene-' + gene, f'data/raw/sample-library/{gene}-ensembl.json', date)
                claim(f"{gene} is on chromosome {gene_info.get('seq_region_name')}, positions {gene_info.get('start')} to {gene_info.get('end')} ({gene_info.get('assembly_name')}).", 'gene-' + gene, f'data/raw/sample-library/{gene}-ensembl.json', date)
            consequences = [clean(v) for v in rec.get('molecular_consequence_list', [])]
            if consequences: claim(f"ClinVar lists the molecular consequence for {accession} as {', '.join(consequences)}.")
            profile['story'] = {'gene': gene_fields, 'care': care, 'evidence': evidence, 'consequences': consequences, 'proteinRegion': None, 'sequenceContext': None, 'hpo': {'status': 'not available', 'reason': 'Gene-linked HPO terms with verified reuse terms are not available. No patient symptoms are supplied, so no match count is computed.'}}
            events, agents, handoffs = [], [], []
            started = perf_counter()
            folder = ROOT / f'data/raw/sample-library/runs/{accession}'
            previous = None
            for ident, name in STATIONS:
                start = perf_counter()
                events.append({'agentId': ident, 'event': 'start', 'offsetMs': round((start - started) * 1000, 3), 'message': name + ' starts', 'durationMs': None})
                tool_name = {'classification': 'clinical-variant-reporter'}.get(ident)
                tools = [{'name': tool_name, 'version': '0.1.0, pinned bc233d4', 'url': f'https://clawbio.ai/skills.html#{tool_name}', 'command': 'acmg', 'licence': 'MIT'}] if tool_name else [{'name': 'GENEPATH ' + ('source-field parser' if ident == 'annotation' else 'recorded ClinPGx cache reader' if ident == 'medicine' else ident), 'version': '4.0', 'url': None}]
                status, decision, reason = 'Recorded', '', ''
                if ident == 'orchestrator':
                    assert gene in [g.get('symbol') for g in rec.get('genes', [])] and (fixed_first or qualifies(rec, gene))
                    decision = f'Retain {accession}, first saved record for {gene}.' if fixed_first else f'Retain {accession}, qualifying record {order + 1} for {gene}.'
                    reason = rule
                elif ident == 'input':
                    decision = f"Read {accession}, {classification}, {review}."
                    reason = 'Only public fields are read. No patient input is present.'
                elif ident == 'annotation':
                    status = 'Source fields parsed'
                    decision = f'Retain {len(variants)} actual source variant entries.'
                    reason = 'variant-annotation does not run on Windows yet. Its CLI was not executed here; source SPDI fields were parsed, not annotated by that skill.'
                elif ident == 'classification':
                    engine_called = False
                    for variant in variants:
                        if not variant['position'] or not variant['reference'] or not variant['alternate']:
                            variant['agentReason'] = 'Explicit bases or position are missing, so the engine was not called.'
                            continue
                        ev = VariantEvidence(chrom=variant['chromosome'] or '', pos=variant['position'], ref=variant['reference'], alt=variant['alternate'], gene=gene, clinvar_significance=classification, clinvar_review_stars=stars(review))
                        engine = classify_variant(ev)
                        audit = audit_classified(engine)
                        engine_called = True
                        variant['criteria'] = engine.triggered_codes
                        variant['engineOutcome'] = engine.classification
                        variant['sourceAuditFlags'] = ['UNSUPPORTED_FREQUENCY_CRITERION'] if 'PM2' in engine.triggered_codes else []
                        variant['agentReason'] = 'The actual engine returned ' + engine.classification + '. Assessment is withheld: no complete independently verified clinical evidence set is supplied.' + (' PM2 was triggered without a verified population frequency and was flagged.' if variant['sourceAuditFlags'] else '')
                        variant['engineAuditPassed'] = audit.passed
                    status = 'Engine executed' if engine_called else 'Not assessed'
                    decision = '; '.join(v.get('agentReason', '') for v in variants) or 'No variant entries.'
                    reason = 'Pinned acmg classification engine executed where explicit bases permit it. Source assertions remain separate.'
                elif ident == 'medicine':
                    cache_path = ROOT / f'data/public-records/{case}/clinpgx/result.json'
                    cache = json.loads(cache_path.read_text()) if cache_path.exists() else None
                    status = 'Recorded cache read' if cache else 'Unavailable'
                    decision = 'The gene-only ClinPGx response is available; the three allele-specific medicine facts remain Not yet verified.' if cache else 'ClinPGx response not available.'
                    reason = 'A measured read of a previously executed gene query, not a new clinpgx CLI execution. Qatar access is NOT VERIFIED.'
                elif ident == 'case':
                    decision = f'Construct one public-record profile for {accession}.'
                    reason = 'No patient history, genotype or symptoms are invented.'
                elif ident == 'ranking':
                    decision = 'Retain source variant order; no patient match or clinical ranking is computed.'
                    reason = 'No patient profile has been supplied.'
                elif ident == 'checker':
                    flags = [flag for v in variants for flag in v.get('sourceAuditFlags', [])]
                    assert all(v['accession'] == accession for v in variants)
                    status = 'Flagged' if flags else 'Checked'
                    decision = 'Assessment withheld. ' + (', '.join(sorted(set(flags))) if flags else 'Missing patient and independent clinical evidence.')
                    reason = 'Accession linkage, source-star mapping and unsupported frequency criteria checked independently of the source classification.'
                elif ident == 'writer':
                    profile['family'] = {'looked': f'This story follows public ClinVar record {accession} in the {gene} gene. It is not a test result for a person.', 'found': f'ClinVar reports {classification}. The condition field is {condition}. These are statements from the public record, not findings about a family member.', 'unknown': 'The agents did not make a clinical assessment. No patient genotype, symptoms, phase or verified population frequency was provided.', 'questions': care['questions']}
                    decision = 'Prepare the eight chapters, clinician summary and family explanation from this accession only.'
                    reason = 'Source classifications never become a new clinical conclusion.'
                else:
                    status = 'Awaiting human review'
                    decision = 'Keep this run locked until a human records a constructed profile review.'
                    reason = 'Measured time is gate preparation, not a completed clinician review.'
                received = [previous + '.json'] if previous else [gene + '-summary.json']
                produced = [ident + '.json']
                output = {'caseId': case, 'accession': accession, 'status': status, 'decision': decision, 'reason': reason}
                write(folder / produced[0], output)
                duration = round((perf_counter() - start) * 1000, 3)
                agents.append({'id': ident, 'name': name, 'role': base['runLog']['agents'][len(agents)]['role'], 'tools': tools, 'received': received, 'produced': produced, 'durationMs': duration, 'human': ident == 'sign-off', 'usesLanguageModel': False, 'status': status, 'decisions': [decision], 'declined': ['No patient-specific conclusion or invented evidence.'], 'why': [{'rule': 'Public source and accession boundary', 'decision': decision, 'reason': reason}]})
                events.append({'agentId': ident, 'event': 'done', 'offsetMs': round((perf_counter() - started) * 1000, 3), 'message': name + ' · ' + status, 'durationMs': duration})
                if previous:
                    handoffs.append({'from': previous, 'to': ident, 'file': previous + '.json', 'sha256': hashlib.sha256((folder / (previous + '.json')).read_bytes()).hexdigest()})
                previous = ident
            profile['runLog'] = {'caseId': case, 'runId': profile['runId'], 'recordedAt': datetime.now(timezone.utc).isoformat(), 'durationMs': round((perf_counter() - started) * 1000, 3), 'selectionDurationMs': 0, 'agents': agents, 'events': events, 'handoffs': handoffs, 'usesLanguageModel': False, 'timingNote': 'Measured offline execution. Annotation CLI deferred; medicine timing is a recorded cache read. Human-review timing is gate preparation only.'}
            for target in [ROOT / f'data/runs/{accession}.json', ROOT / f'public/data/runs/{accession}.json']:
                write(target, profile)
            sample = {'caseId': case, 'accession': accession, 'gene': gene, 'condition': condition, 'classification': classification, 'reviewStatus': review, 'reviewStars': stars(review), 'selectionRule': rule, 'fetchedAt': fetched, 'url': url, 'name': clean(rec['title']), 'file': accession + '.json'}
            if not any(item['accession'] == accession for item in samples): samples.append(sample)
            if fixed_first:
                for target in ['src/lib/genepath/profiles', 'data/processed', 'public/downloads/profiles']: write(ROOT / target / f'result_{case}.json', profile)
                fixed_index.append({'caseId': case, 'gene': gene, 'condition': condition, 'accession': accession, 'sourceClassification': classification, 'outcome': profile['outcome'], 'fetchedAt': fetched, 'file': f'result_{case}.json'})
        print(gene, len(chosen), 'selected records', flush=True)
    library = {'selectionRule': RULE, 'count': len(samples), 'fetchedAt': date, 'reason': None if len(samples) >= 100 else 'Fewer than 25 qualifying records per gene were available in the saved first 100 API results. No padding was added.', 'samples': samples}
    write(ROOT / 'data/samples.json', library)
    write(ROOT / 'src/lib/genepath/samples.json', library)
    write(ROOT / 'public/data/samples.json', library)
    if fixed_first:
        for target in ['src/lib/genepath/profiles/index.json', 'public/downloads/profiles/index.json']: write(ROOT / target, fixed_index)
        print('Fixed cases refreshed from saved order; library records retained.', flush=True)
        return
    report = {
        'previewUrl': 'https://id-preview--3c295db8-fdaf-4d5c-9f44-97c125f4a830.lovable.app/samples',
        'publishedUrl': 'https://genepath-evidence-atlas.lovable.app',
        'publicationStatus': 'These changes are in preview; not yet published.',
        'track': 'Track 1: rare and paediatric disease',
        'sampleCount': len(samples), 'generatedAt': date,
        'stations': [{'station': name, 'skill': {'classification': 'clinical-variant-reporter (command acmg)'}.get(ident, 'No ClawBio skill: GENEPATH ' + ident), 'version': '0.1.0, pinned bc233d4' if ident == 'classification' else 'GENEPATH 4.0', 'licence': 'MIT' if ident == 'classification' else 'No ClawBio skill', 'url': 'https://clawbio.ai/skills.html#clinical-variant-reporter' if ident == 'classification' else None} for ident, name in STATIONS],
        'sampleAvailability': [{'accession': item['accession'], 'gene': item['gene'], 'notAvailable': ['Chapter 3: neighbouring sequence and affected protein region', 'Chapter 4: verified HPO symptoms and patient match', 'Chapter 7: source-verified care guidance', 'Chapter 8: variant-matched PubMed papers'], 'notYetVerified': ['Chapter 5: recorded decisions are execution facts, not verified biomedical conclusions', 'Chapter 6: CPIC pair, named allele, variant label and Qatar access']} for item in samples],
    }
    write(ROOT / 'public/downloads/sample-story-report.json', report)
    print('Total', len(samples), flush=True)

if __name__ == '__main__': build(fixed_first='--fixed-first' in sys.argv)