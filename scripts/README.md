# GENEPATH public-record pipeline

Python 3.10+ with requests and beautifulsoup4. No private credentials or patient input.

1. Run `python3 scripts/collect_data.py` and `python3 scripts/qatar_sources.py` to refresh the public reference register.
2. Run `python3 scripts/build_public_profiles.py` to apply the declared first-qualifying ClinVar rule and generate result_A.json through result_D.json, timed agent traces and exact record claims.
3. Run `python3 scripts/check_public_profile.py public/downloads/profiles/result_A.json` for an independent single-file check. Repeat for B, C and D.
4. Run `PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s scripts -p 'test_public_profile.py'`.

The current website dynamically loads only the selected result file. Case changes clear the loaded record and constructed review state. Source classifications remain distinct from engine outcomes.

ClawBio is pinned to bc233d45ab09613663dc57f10ba341e20bbbea56; its MIT licence is retained. Full variant-annotation is not executed. The pinned classification engine treats a missing frequency as PM2; GENEPATH flags this unsupported evidence and withholds assessment rather than declaring an absence or frequency. Engine output is retained for inspection, not reshaped.

Earlier fictional-fixture scripts and raw snapshots remain historical reference only. They are not imported or served by the current public-record experience. Public-page access may encounter NCBI's browser check; source identities and fields are verified from opened official E-utilities responses.
