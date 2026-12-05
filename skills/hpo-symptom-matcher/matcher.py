"""Exact HPO-ID overlap count. No semantic expansion or probability."""
import re
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from common import cli

def terms(values):
    if not isinstance(values, list) or any(not isinstance(value, str) or not re.fullmatch(r"HP:\d{7}", value) for value in values):
        raise ValueError("HPO terms must be an explicit list of HP: followed by seven digits")
    return set(values)

def match_terms(data):
    if data.get("dataKind") != "SYNTHETIC": raise ValueError("Phenotype input must be SYNTHETIC; no personal phenotype input is accepted")
    if "phenotypeTerms" not in data or "recordTerms" not in data:
        return dict(skill="hpo-symptom-matcher", matchedCount=None, matchedTerms=[], status="Not established", reason="Missing terms are not a zero-match finding")
    matched = sorted(terms(data["phenotypeTerms"]) & terms(data["recordTerms"]))
    return dict(skill="hpo-symptom-matcher", matchedCount=len(matched), matchedTerms=matched, status="Computed exact-ID count", formula="Number of unique HPO IDs present in both supplied lists", boundary="A count, never a probability. IDs are not asserted to be current ontology terms without a dated ontology check.")

if __name__ == "__main__": cli(__file__, match_terms)