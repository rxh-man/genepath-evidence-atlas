import json, unittest
from pathlib import Path
from build_sample_library import selected_records, stars

ROOT = Path(__file__).resolve().parents[1]

class LibraryRules(unittest.TestCase):
    def test_missing_criteria_is_not_a_star(self):
        self.assertEqual(stars('no assertion criteria provided'), 0)

    def test_fixed_cases_use_first_saved_record_even_without_review_stars(self):
        for case, gene in [('A', 'CFTR'), ('B', 'PAH'), ('C', 'SMN1'), ('D', 'DMD')]:
            ids = json.loads((ROOT / f'data/raw/sample-library/{gene}-search-order.json').read_text())
            records = json.loads((ROOT / f'data/raw/sample-library/{gene}-summary.json').read_text())
            first = next(records[uid] for uid in ids if gene in [g.get('symbol') for g in records[uid].get('genes', [])])
            profile = json.loads((ROOT / f'src/lib/genepath/profiles/result_{case}.json').read_text())
            self.assertEqual(profile['accession'], first['accession_version'])
        self.assertEqual(profile['accession'], 'VCV005043371.1')
        self.assertEqual(profile['reviewStars'], 0)

    def test_api_order_and_exact_membership(self):
        def row(gene, status='criteria provided, single submitter', classification='Pathogenic'):
            return {'genes': [{'symbol': gene}], 'germline_classification': {'description': classification, 'review_status': status}}
        rows = {'1': row('CFTR-AS2'), '2': row('CFTR', 'no assertion criteria provided'), '3': row('CFTR', classification='Likely benign'), '4': row('CFTR')}
        self.assertEqual(selected_records(['1', '2', '3', '4'], rows, 'CFTR', 1), [rows['3']])

    def test_library_count_and_run_identity(self):
        data = json.loads((ROOT / 'data/samples.json').read_text())
        self.assertEqual(data['count'], len(data['samples']))
        self.assertGreaterEqual(data['count'], 100)
        for sample in data['samples']:
            run = json.loads((ROOT / 'data/runs' / sample['file']).read_text())
            self.assertEqual(run['accession'], sample['accession'])
            self.assertTrue(all(v['accession'] == sample['accession'] for v in run['variants']))
            self.assertEqual([a['id'] for a in run['runLog']['agents']], ['orchestrator', 'input', 'annotation', 'classification', 'medicine', 'case', 'ranking', 'checker', 'writer', 'sign-off'])
            self.assertEqual(run['runLog']['agents'][-1]['status'], 'Awaiting human review')

    def test_unavailable_guidance_never_invents_items(self):
        for gene in ['CFTR', 'PAH', 'SMN1', 'DMD']:
            care = json.loads((ROOT / f'data/care/{gene}.json').read_text())
            self.assertEqual(care['status'], 'not available')
            self.assertEqual(care['items'], [])

if __name__ == '__main__': unittest.main()