"""Adapter for existing pinned ClawBio parsers, not a duplicate research skill.

No live feeds, model calls or private input. Parses opened local public records
or labelled artificial fixtures, keeping research records separate from claims.
"""
import importlib.util
import json
from pathlib import Path
import sys
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from fetch_public_data import sha256
from public_data_sources import PUBMED_QUERY, TRIAL_QUERY

ROOT = Path(__file__).resolve().parents[1]
PIN = "bc233d45ab09613663dc57f10ba341e20bbbea56"

def load_module(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    if not spec or not spec.loader: raise ValueError("Parser module unavailable")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module

def digest(pubmed_path=None, trial_path=None, clawbio_root=None, synthetic=False):
    items, reused, unavailable = [], [], []
    if pubmed_path:
        parser = load_module("genepath_pubmed_parser", ROOT / "scripts/vendor/skills/pubmed-summariser/pubmed_api.py")
        tree = ET.parse(pubmed_path)
        articles = tree.findall(".//PubmedArticle")
        if articles:
            for article in articles:
                record = parser._parse_article(article)
                identifier = record.get("pmid")
                items.append(dict(source="PubMed", id=identifier, title=record.get("title", ""), publicationDate=record.get("pub_date", record.get("date", "")), url=f"https://pubmed.ncbi.nlm.nih.gov/{identifier}/", synthetic=synthetic))
            reused.append("pubmed-summariser: opened XML parsed with its existing parser; no AI summary")
        else:
            items.extend(dict(source="PubMed", id=node.text, title=None, url=f"https://pubmed.ncbi.nlm.nih.gov/{node.text}/", synthetic=synthetic) for node in tree.findall(".//IdList/Id"))
            unavailable.append("PubMed search output supplies IDs only; no headlines or abstracts invented. Full summariser not executed on these search IDs.")
    else: unavailable.append("No opened PubMed file supplied")
    if trial_path and clawbio_root:
        folder = Path(clawbio_root) / "skills/clinical-trial-finder"
        lock = json.loads((ROOT / "docs/clawbio_reuse_lock.json").read_text())
        for name, expected in lock["trialParserFiles"].items():
            if sha256(folder / name) != expected: raise ValueError("Trial parser does not match the inspected ClawBio pin")
        sys.path.insert(0, str(folder))
        parser = load_module("genepath_trial_parser", folder / "api.py")
        studies = json.loads(Path(trial_path).read_text()).get("studies", [])
        for study in studies:
            record = parser._normalise_trial(study)
            identifier = record["nct_id"]
            items.append(dict(source="ClinicalTrials.gov", id=identifier, title=record["title"], url=f"https://clinicaltrials.gov/study/{identifier}", synthetic=synthetic))
        reused.append("clinical-trial-finder: existing normaliser executed on the opened file, not live retrieval")
    else: unavailable.append("Trial parser or terms-cleared local trial file unavailable; no live records invented")
    return dict(skillReuse=reused, items=items, query={"pubmed": PUBMED_QUERY, "trials": TRIAL_QUERY}, dateOpened=datetime.now(timezone.utc).isoformat(), pin=PIN, unavailable=unavailable, boundary="Research list only. Artificial links are examples, not retrieved studies. No clinical claims or live feeds.")