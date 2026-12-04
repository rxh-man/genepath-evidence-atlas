"""Execute the pinned ClawBio PubMed summariser for four public gene queries."""
from pathlib import Path
import json
import subprocess
import time

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "scripts/vendor/skills/pubmed-summariser/pubmed_summariser.py"
QUERIES = {
    "CFTR": "CFTR[Title]",
    "PAH": "PAH[Title] AND phenylketonuria",
    "SMN1": "SMN1[Title]",
    "DMD": "DMD[Title] OR Duchenne[Title]",
}


def main():
    summary = []
    for gene, query in QUERIES.items():
        output = ROOT / f"data/raw/research/{gene}"
        output.mkdir(parents=True, exist_ok=True)
        started = time.perf_counter()
        process = subprocess.run([
            "python3", str(SCRIPT), "--query", query, "--max-results", "3",
            "--summary-method", "first-sentence", "--output", str(output),
        ], cwd=ROOT, capture_output=True, text=True, timeout=120, check=False)
        duration = round((time.perf_counter() - started) * 1000, 3)
        (output / "execution.log").write_text(process.stdout + "\n" + process.stderr)
        print(gene, "exit", process.returncode, "ms", duration, flush=True)
        summary.append({"gene": gene, "query": query, "exitCode": process.returncode, "durationMs": duration})
        if process.returncode:
            raise SystemExit(process.returncode)
    (ROOT / "data/raw/research/execution-summary.json").write_text(json.dumps(summary, indent=2) + "\n")


if __name__ == "__main__":
    main()
