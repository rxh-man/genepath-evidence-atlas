"""Three exact-claim source checks; file access alone cannot verify a fact."""
from datetime import datetime, timezone
import hashlib
import json
import re
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from common import cli

FIELDS = ("cpicPairCovered", "guidelineNamesAllele", "drugLabelListsVariant")

def check_facts(data, source_root=None):
    root = Path(source_root or Path(__file__).resolve().parents[2] / "data/public").resolve()
    manifest_path = root / "MANIFEST.json"
    manifest = json.loads(manifest_path.read_text()) if manifest_path.exists() else {"files": []}
    facts = {}
    for field in FIELDS:
        request = data.get("facts", {}).get(field, {})
        fact = dict(value=None, status="Not yet verified", source=request.get("source", "Source to add"), year=request.get("year"), dateOpened=None, claimFound=False, sha256=None)
        relative = request.get("file")
        record = next((row for row in manifest.get("files", []) if row.get("path") == relative and row.get("status") == "downloaded"), None)
        if relative and record:
            path = (root / relative).resolve()
            if path.is_relative_to(root) and path.is_file():
                raw = path.read_bytes()
                digest = hashlib.sha256(raw).hexdigest()
                fact.update(dateOpened=datetime.now(timezone.utc).isoformat(), sha256=digest)
                statement = request.get("exactClaim", "")
                # Match a complete source line with all explicit context, not an incidental word.
                context = [data.get("gene"), data.get("medicine")]
                if field != "cpicPairCovered": context.append(data.get("allele"))
                declared = re.search(r":\s*(true|false)\s*$", statement, re.I)
                matched = bool(statement and statement in raw.decode("utf-8", errors="replace").splitlines() and all(value and value in statement for value in context) and declared and (declared.group(1).lower() == "true") is request.get("value"))
                if digest == record.get("sha256") and matched and isinstance(request.get("value"), bool) and data.get("dataKind") == "PUBLIC_RECORD" and request.get("year") and record.get("termsDateAccessed"):
                    fact.update(value=request["value"], status="Verified", claimFound=True, source=record["source"], sourceUrl=record["url"], exactClaim=statement)
        facts[field] = fact
    return dict(skill="medicine-fact-checker", facts=facts, qatarAccess="NOT VERIFIED", boundary="Each fact is independent. Verification records exact source wording, not a care decision. Synthetic fixtures cannot produce Verified.")

if __name__ == "__main__": cli(__file__, check_facts)