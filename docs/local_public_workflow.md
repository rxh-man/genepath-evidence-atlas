# Local public-reference workflow

The website is unchanged. This workflow runs in Python outside the web server. No patient files, institutional patient data, AI model calls or credentials are used.

## Before downloading

Add these repository ignore rules before another fetch:

```text
data/public/**
!data/public/MANIFEST.json
```

The Lovable platform rejected an agent edit to its managed ignore file. The requested change is therefore pending the user. Raw files were removed from the staging index before the final commit; do not use `git add .` until the rules are present. The downloader cannot guarantee exclusion from a tool that stages everything automatically.

## Download

```text
python scripts/install_local_skills.py
python scripts/fetch_public_data.py
python scripts/fetch_public_data.py --source ClinVar
python scripts/fetch_public_data.py --source ClinVar --refresh
```

Only the hard-coded source allowlist is used. Terms are opened first, with a local browser fallback for JavaScript-only terms. Missing permission, login/agreement requirements and unclear third-party rights cause a skip. Rate limits, retries, temporary partial files, upstream validators, range checks, checksums and atomic manifest replacement keep interrupted runs recoverable. No existing checksummed file is overwritten without `--refresh`, even if it is missing or corrupted. HPO files remain unchanged and retain release identifiers. gnomAD requests return only four gene-level frequency datasets, not a full genome or individual records. PubMed search output retains IDs and the fixed query, not full-text articles or abstracts.

CPIC files are API guideline metadata and allele-definition records, not a claim that the full published guideline or a medicine label was opened. PAH and DMD endpoints returned empty arrays, so no guideline is invented for those genes. GENCODE and live ClinicalTrials.gov records are withheld pending redistribution-term review. GWAS data is contextual only. CFTR2 and controlled-access sources are never requested.

## Reproduce the artificial run

```text
python scripts/generate_skill_examples.py
python scripts/run_local_pipeline.py --demo --output OUTPUT
python scripts/challenge.py OUTPUT
```

Outputs: `report.html`, `report.md`, `result.json`, `checksums.sha256`. The independent challenge checks file integrity, all three medicine boundaries, the artificial exact-ID count, the synonymous protein notation, no-AI/offline labels and raw-file git exclusion. It does not verify biomedical accuracy.

To additionally reuse the trial normaliser, provide an external unmodified source checkout at the pin listed in `docs/clawbio_reuse_lock.json`:

```text
python scripts/run_local_pipeline.py --demo --output OUTPUT --clawbio-root CLAWBIO_CHECKOUT
```

The adapter checks parser hashes, reads only the generated artificial trial fixture and executes the existing normaliser without copying code. The PubMed parser and pure-Python classification engine are already vendored at the same pin. Neither the full annotation CLI nor a fresh ClinPGx CLI call is executed by this workflow. No live feed is connected.

## Tests

```text
python -m unittest discover -s scripts
python -m unittest discover -s skills/cftr-variant-decoder/tests
python -m unittest discover -s skills/hpo-symptom-matcher/tests
python -m unittest discover -s skills/medicine-fact-checker/tests
bunx vitest run --maxWorkers=2
```

The Windows/Linux workflow is in `.github/workflows/local-research-tests.yml`. Linux tests passed locally; Windows CI has not been executed here. Three old checker tests now use a small explicit fixture instead of expecting a deleted legacy download.

ClawBio source code is unmodified. New skills are MIT; the standard HGVS parser has its own upstream licence. New skills are repository files, not activated personal/workspace skills. Contribution descriptions are drafts only; no upstream pull request or push was performed.
## Raw-file storage limitation

Raw downloads were verified, then moved to temporary sandbox storage to prevent automatic staging while the platform-managed ignore rules remain blocked. Only MANIFEST.json remains under data/public. Temporary storage is not a persistent deliverable; rerun the fetcher with --refresh after permanent exclusion is configured.
