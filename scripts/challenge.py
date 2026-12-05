"""Independent output challenge: no imports from the generating skills."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess

def check(folder):
    folder = Path(folder)
    flags = []
    for name in ["report.html", "report.md", "result.json", "checksums.sha256"]:
        if not (folder / name).is_file(): flags.append("Missing output: " + name)
    if flags: return {"passed": False, "flags": flags}
    listed = set()
    for line in (folder / "checksums.sha256").read_text().splitlines():
        digest, name = line.split("  ", 1)
        path = (folder / name).resolve()
        if not path.is_relative_to(folder.resolve()) or not path.is_file(): flags.append("Invalid checksum path")
        elif hashlib.sha256(path.read_bytes()).hexdigest() != digest: flags.append("Checksum mismatch: " + name)
        listed.add(name)
    if listed != {"report.html", "report.md", "result.json"}: flags.append("Checksum list is incomplete or unexpected")
    result = json.loads((folder / "result.json").read_text())
    if result.get("dataKind") != "SYNTHETIC": flags.append("Input is not explicitly artificial")
    if result.get("networkCalls") != 0 or result.get("usesAI") is not False: flags.append("Offline/no-AI boundary missing")
    facts = result["results"]["medicine-fact-checker"]["facts"]
    if set(facts) != {"cpicPairCovered", "guidelineNamesAllele", "drugLabelListsVariant"}: flags.append("Three medicine facts required")
    if any(row.get("status") != "Not yet verified" or row.get("value") is not None for row in facts.values()): flags.append("Artificial medicine claim improperly verified")
    if result["results"]["medicine-fact-checker"].get("qatarAccess") != "NOT VERIFIED": flags.append("Qatar access must stay unverified")
    if result["results"]["hpo-symptom-matcher"].get("matchedCount") != 1: flags.append("Artificial HPO intersection must be one unique ID")
    if result["results"]["cftr-variant-decoder"].get("proteinEffect") != "identity": flags.append("Stored synonymous notation was changed")
    if result["results"]["classificationEngine"].get("clinicalOutcome") != "not assessed": flags.append("Artificial engine output became a clinical finding")
    root = Path(__file__).resolve().parents[1]
    tracked = subprocess.run(["git", "ls-files", "data/public"], cwd=root, capture_output=True, text=True, check=True).stdout.splitlines()
    if any(name != "data/public/MANIFEST.json" for name in tracked): flags.append("Raw public data is tracked by git")
    return {"passed": not flags, "flags": flags, "scope": "File integrity, artificial-data boundaries and independent output invariants, not biomedical correctness"}

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    result = check(parser.parse_args().output)
    print(json.dumps(result, indent=2))
    raise SystemExit(0 if result["passed"] else 1)