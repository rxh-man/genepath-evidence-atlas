"""Generate clearly labelled artificial fixtures, never a real person's data."""
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]

def generate():
    inputs = {
        "cftr-variant-decoder": {"gene": "CFTR", "name": "NM_000492.4(CFTR):c.3318T>C (p.Ile1106=)"},
        "hpo-symptom-matcher": {"phenotypeTerms": ["HP:0000001", "HP:0000002", "HP:0000002"], "recordTerms": ["HP:0000002", "HP:0000003"]},
        "medicine-fact-checker": {"gene": "CFTR", "allele": "SYNTHETIC_ALLELE", "medicine": "SYNTHETIC_MEDICINE", "facts": {}},
    }
    for name, data in inputs.items():
        folder = ROOT / "skills" / name / "example_data"
        folder.mkdir(parents=True, exist_ok=True)
        (folder / "SYNTHETIC_input.json").write_text(json.dumps({"dataKind": "SYNTHETIC", "header": "SYNTHETIC artificial fixture. Not a person or a clinical finding.", **data}, indent=2) + "\n")
    (ROOT / "data/SYNTHETIC_pubmed.xml").write_text('<?xml version="1.0"?><PubmedArticleSet><!-- SYNTHETIC artificial fixture, not a retrieved publication --><PubmedArticle><MedlineCitation><PMID>00000000</PMID><Article><ArticleTitle>SYNTHETIC research record</ArticleTitle><Journal><Title>SYNTHETIC journal</Title><JournalIssue><PubDate><Year>2026</Year></PubDate></JournalIssue></Journal><Abstract><AbstractText>SYNTHETIC abstract, not evidence.</AbstractText></Abstract></Article></MedlineCitation></PubmedArticle></PubmedArticleSet>\n')
    (ROOT / "data/SYNTHETIC_trials.json").write_text(json.dumps({"dataKind": "SYNTHETIC", "header": "SYNTHETIC artificial trial fixture, not a real study", "studies": [{"protocolSection": {"identificationModule": {"nctId": "NCT00000000", "briefTitle": "SYNTHETIC trial record"}, "statusModule": {"overallStatus": "UNKNOWN"}, "conditionsModule": {"conditions": ["SYNTHETIC condition"]}}}]}, indent=2) + "\n")

if __name__ == "__main__": generate()