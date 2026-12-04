# GENEPATH reproducible demo

Python 3.10+ with `requests` and `beautifulsoup4` is required. No private credentials, patient data or runtime backend.

1. `python3 scripts/collect_data.py` snapshots public sources and usage terms.
2. `python3 scripts/enrich_sources.py` supplements source verification and fetches annual PubMed query counts. This step fetches the official HPO association download and the screening reference directly.
3. `python3 scripts/vendor/skills/clinpgx/clinpgx.py --gene CFTR --drug ivacaftor --output data/raw/clinpgx-run` executes the actual pinned ClawBio query.
4. `python3 scripts/build_results.py` reads the fixed fictional VCF, runs the real ClawBio classification engine and read-count self-audit, withholds unsupported conclusions, generates the independent check and updates site JSON/downloads.
5. `python3 scripts/check_results.py public/downloads/result.json` checks the results independently.
6. `python3 -m unittest discover -s scripts -p 'test_*.py'` tests the checker.

ClawBio source is unmodified and pinned to `bc233d45ab09613663dc57f10ba341e20bbbea56`, MIT licence retained under `scripts/vendor/LICENSE`. Imported Python programs run offline in the build sandbox, never in the deployed Worker. The full annotation CLI is not executed. The frontend contains no API calls or automatic data collection.

Public content is only the processed snapshot. Raw third-party pages and program outputs are retained in `data/raw` for review, not served as website pages. Unverified usage terms withhold biomedical assertions. Publication charts use query counts, not copied paper content.

## Recorded agents and claim verification

After the base snapshot, run `python3 scripts/qatar_sources.py`, `python3 scripts/build_results.py`, `python3 scripts/run_agents.py`, then `python3 scripts/verify_claims.py`. The timed orchestrator records ten roles, file handoffs, deterministic decision traces and an explicitly pending human review. The skill console replays this recorded file only. `verified-claims.json` is an exact-claim registry; source access alone never marks a claim verified.
