"""Offline pipeline: counts the CFTR/PAH/SMN1/DMD ClinVar library and builds cf_knowledge.json.
Input: a filtered variant_summary TSV (path arg 1) and data/raw/medlineplus/*.json (public domain, NLM)."""
import csv, json, re, sys, html
from collections import Counter
from pathlib import Path
src, release, accessed = sys.argv[1], sys.argv[2], sys.argv[3]
rows = {}
for r in csv.DictReader(open(src), delimiter="\t"):
    if r["Assembly"] == "GRCh38" and r["GeneSymbol"] in {"CFTR", "PAH", "SMN1", "DMD"}:
        rows.setdefault(r["VariationID"], r)
why = Counter()
usable = 0
for r in rows.values():
    if r["PositionVCF"] in ("", "-1") or r["ReferenceAlleleVCF"] in ("", "na") or r["AlternateAlleleVCF"] in ("", "na"):
        why["No GRCh38 VCF position or alleles (large or structural change)"] += 1
    elif r["Chromosome"] in ("", "na", "Un"):
        why["No chromosome"] += 1
    else:
        usable += 1
out = {"source": "ClinVar variant_summary.txt.gz", "release": release, "accessed": accessed, "assembly": "GRCh38",
       "records": len(rows), "usable": usable, "byGene": dict(Counter(r["GeneSymbol"] for r in rows.values())),
       "excluded": [{"reason": k, "count": v} for k, v in why.items()],
       "firstAccessions": {g: next(f"VCV{int(r['VariationID']):09d}" for r in rows.values() if r["GeneSymbol"] == g) for g in ["CFTR", "PAH", "SMN1", "DMD"]}}
Path("src/lib/genepath/library-count.json").write_text(json.dumps(out, indent=1))
items = []
for f, topic in [("cftr.json", "genetics"), ("cystic-fibrosis.json", "condition")]:
    d = json.load(open(f"data/raw/medlineplus/{f}"))
    url = d.get("ghr-page") or d.get("ghr_page")
    for t in d["text-list"]:
        for p in re.findall(r"<p>(.*?)</p>", t["text"]["html"], re.S):
            for s in re.split(r"(?<=\.)\s+", html.unescape(re.sub("<[^>]+>", "", p)).strip()):
                if len(s) > 30:
                    items.append({"id": f"mlp-{len(items)+1:02d}", "topic": topic, "stage": "all", "age_band": "all", "treatment_stage": "all",
                                  "text": s, "source_name": "MedlinePlus Genetics", "source_url": url, "source_year": d["published"][:4],
                                  "accessed": accessed, "licence": "Public domain (US NLM)", "status": "Verified"})
kp = Path("public/data/cf_knowledge.json")
old = [i for i in json.loads(kp.read_text()) if not i["id"].startswith("mlp-")]
for i in old: i.setdefault("stage", i.get("treatment_stage", "all"))
kp.write_text(json.dumps(items + old, indent=1))
print(out["records"], usable, len(items), len(old))
