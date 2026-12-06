"""Build compact input missing-field labels from saved public runs and matching fields."""
import json
from pathlib import Path

stories = json.loads(Path("src/lib/genepath/samples.json").read_text())["samples"]
candidates = {row["accession"]: row for row in json.loads(Path("src/lib/genepath/input-library.json").read_text())["candidates"]}
missing = {}
for sample in stories:
    accession = sample["accession"]
    run = json.loads(Path(f"public/data/runs/{accession}.json").read_text())
    variant = candidates.get(accession) or next((row for row in run["variants"] if row.get("assembly") == "GRCh38"), {})
    fields = [label for key, label in [("chromosome", "chromosome"), ("position", "position"), ("reference", "reference allele"), ("alternate", "alternate allele")] if variant.get(key) in (None, "")]
    if fields:
        missing[accession] = fields
Path("src/lib/genepath/story-missing-fields.json").write_text(json.dumps(missing, indent=2) + "\n")