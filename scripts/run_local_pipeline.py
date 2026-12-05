"""Run the public/synthetic research skill pipeline entirely offline."""
import argparse
from datetime import datetime, timezone
from html import escape
import importlib.util
import json
from pathlib import Path
import sys
from time import perf_counter
from fetch_public_data import sha256
from public_news_digest import digest

ROOT = Path(__file__).resolve().parents[1]

def module(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    loaded = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(loaded)
    return loaded

def run(output, clawbio_root=None):
    output = Path(output)
    if output.exists() and any(output.iterdir()): raise ValueError("Choose an empty output folder")
    output.mkdir(parents=True, exist_ok=True)
    jobs = [("cftr-variant-decoder", "decoder", "decode"), ("hpo-symptom-matcher", "matcher", "match_terms"), ("medicine-fact-checker", "checker", "check_facts")]
    results, timing = {}, []
    for skill, filename, function in jobs:
        start = perf_counter()
        loaded = module(skill.replace("-", "_"), ROOT / "skills" / skill / (filename + ".py"))
        source = ROOT / "skills" / skill / "example_data/SYNTHETIC_input.json"
        data = json.loads(source.read_text())
        if data.get("dataKind") != "SYNTHETIC": raise ValueError("Pipeline accepts only generated artificial fixtures")
        results[skill] = getattr(loaded, function)(data)
        timing.append({"skill": skill, "durationMs": round((perf_counter() - start) * 1000, 3), "input": str(source.relative_to(ROOT)), "inputSha256": sha256(source)})
    # Reuse the existing pinned pure-Python classification engine without personal data.
    sys.path.insert(0, str(ROOT / "scripts/vendor/skills/clinical-variant-reporter"))
    from acmg_engine import VariantEvidence, classify_variant
    start = perf_counter()
    evidence = VariantEvidence(chrom="7", pos=100, ref="A", alt="G", gene="CFTR")
    engine = classify_variant(evidence)
    results["classificationEngine"] = {"skill": "clinical-variant-reporter", "mode": "pure-Python engine only; annotation CLI not executed", "engineOutcome": engine.classification, "criteria": engine.triggered_codes, "clinicalOutcome": "not assessed", "limitation": "Artificial coordinates and absent clinical evidence do not establish a biomedical finding. Missing frequency is not proof of absence."}
    timing.append({"skill": "clinical-variant-reporter engine", "durationMs": round((perf_counter() - start) * 1000, 3)})
    start = perf_counter()
    results["publicUpdates"] = digest(ROOT / "data/SYNTHETIC_pubmed.xml", ROOT / "data/SYNTHETIC_trials.json", clawbio_root, synthetic=True)
    timing.append({"skill": "ClawBio research parsers", "durationMs": round((perf_counter() - start) * 1000, 3)})
    result = {"dataKind": "SYNTHETIC", "header": "SYNTHETIC artificial research fixture. Not a real person or medical result.", "executedAt": datetime.now(timezone.utc).isoformat(), "networkCalls": 0, "usesAI": False, "results": results, "executionLog": timing}
    (output / "result.json").write_text(json.dumps(result, indent=2) + "\n")
    report = "# GENEPATH artificial research run\n\nSYNTHETIC input only. No patient data. Research prototype, not a medical device.\n\n"
    report += "## Results\n\n" + "\n\n".join(f"### {name}\n\n```json\n{json.dumps(value, indent=2)}\n```" for name, value in results.items())
    report += "\n\n## Boundaries\n\nNo clinical or treatment advice. Source access is not claim verification. All three medicine facts remain Not yet verified; Qatar access remains NOT VERIFIED. Artificial publication identifiers are not evidence of real studies. No model or network call was used.\n"
    (output / "report.md").write_text(report, encoding="utf-8")
    (output / "report.html").write_text('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>GENEPATH artificial research report</title></head><body><main><h1>GENEPATH artificial research report</h1><pre>' + escape(report) + '</pre></main></body></html>', encoding="utf-8")
    (output / "checksums.sha256").write_text("".join(sha256(output / name) + "  " + name + "\n" for name in ["report.html", "report.md", "result.json"]))
    print(output)
    return result

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--demo", action="store_true", required=True, help="Use generated SYNTHETIC fixtures only")
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--clawbio-root", type=Path)
    args = parser.parse_args()
    run(args.output, args.clawbio_root)