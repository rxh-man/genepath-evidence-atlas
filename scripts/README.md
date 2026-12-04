# GENEPATH public-record pipeline

Python 3.10+ with requests and beautifulsoup4. No private credentials or patient input.

1. Run `python3 scripts/collect_data.py` and `python3 scripts/qatar_sources.py` to refresh the public reference register.
2. Run `python3 scripts/build_public_profiles.py` to apply the declared first-qualifying ClinVar rule and generate result_A.json through result_D.json, timed agent traces and exact record claims.
3. Run `python3 scripts/check_public_profile.py public/downloads/profiles/result_A.json` for an independent single-file check. Repeat for B, C and D.
4. Run `PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s scripts -p 'test_public_profile.py'`.

The current website dynamically loads only the selected accession's run file. Sample changes clear the loaded record and constructed review state. Source classifications remain distinct from engine outcomes.

5. Run `PYTHONDONTWRITEBYTECODE=1 python3 scripts/build_sample_library.py` to select the first 25 qualifying records per gene from the saved API order and produce `data/samples.json`, accession-keyed `data/runs/`, and gene-keyed care/evidence files. The frontend serves processed copies in `public/data/`; raw snapshots and measured handoff files stay under `data/raw/sample-library/`.
6. Run `PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s scripts -p 'test_sample_library.py'` and the GENEPATH Vitest tests.

Each sample executes the pinned classification engine where explicit source bases permit it. Medicine timings represent reads of the previously executed gene-only ClinPGx query, not new CLI runs. Care guidance, variant-matched papers and HPO symptoms remain unavailable until source/usage verification is supplied. The site displays these absences rather than generating biomedical assertions. All eight chapters are accession-bound.

7. Run `PYTHONDONTWRITEBYTECODE=1 python3 scripts/run_research.py` to execute pubmed-summariser 0.2.0 for the four declared gene-level queries. Abstract-opening mode uses no AI model, and query results are not variant-matched evidence.
8. Run `PYTHONDONTWRITEBYTECODE=1 python3 scripts/build_input_addendum.py` to correct skill identity, attach exact bibliographic claims and build the 100-record matching library plus the complete-field simulated-input set. The browser input checker and score rules are in `src/lib/genepath/input-matching.ts`.

ClawBio is pinned to bc233d45ab09613663dc57f10ba341e20bbbea56; its MIT licence is retained. variant-annotation does not run on Windows yet and is not executed. The pinned classification engine treats a missing frequency as PM2; GENEPATH flags this unsupported evidence and withholds assessment rather than declaring an absence or frequency. Engine output is retained for inspection, not reshaped.

Earlier fictional-fixture scripts and raw snapshots remain historical reference only. They are not imported or served by the current public-record experience. Public-page access may encounter NCBI's browser check; source identities and fields are verified from opened official E-utilities responses.
