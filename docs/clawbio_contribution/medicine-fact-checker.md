# Contribution draft: medicine-fact-checker

## What it does
Check three independent medicine statements against opened, hash-matched public source files with exact contextual source lines and dates.

## What it does not do
No narrative guideline/PDF interpretation, dosing or treatment advice. Each declaration must end in a matching boolean. Artificial fixtures never verify; Qatar access remains unverified.

## Licence
MIT, matching ClawBio. The licence is included in the skill folder. No upstream implementation is copied. Public data licences are separate and are not covered by MIT.

## Test results
7 local Python unittest tests passed on Linux on 2026-12-05. Standard-library paths and CLI arguments are designed for Linux and Windows. A Windows/Linux CI matrix has been added, but Windows execution has not happened in this sandbox. Do not report Windows tests as passed until that job runs.

## Draft pull request description
Title: Add medicine-fact-checker for local public-record and artificial research workflows

Add a bounded skill with SKILL.md, Python module, generated SYNTHETIC fixtures, tests and MIT licence. Keep no personal data, no clinical advice and no implicit verification. Documented limits distinguish it from existing ClawBio retrieval/annotation skills. The original pinned vendor tree remains unmodified. Research retrieval reuses pubmed-summariser and clinical-trial-finder rather than introducing a duplicate public-news skill.

Validation: `python -m unittest discover -s skills/medicine-fact-checker/tests`; `python scripts/run_local_pipeline.py --demo --output OUTPUT`; `python scripts/challenge.py OUTPUT`.

No pull request was opened. No upstream push was made. Written user approval is required before either action.
