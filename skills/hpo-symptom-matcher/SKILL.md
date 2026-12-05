---
name: hpo-symptom-matcher
description: Count unique exact HPO identifiers shared between explicitly artificial phenotype and record-term lists, without a probability or semantic ranking.
license: MIT
metadata:
  version: 0.1.0
  os: [windows, linux, darwin]
---

# HPO symptom matcher

This skill does not diagnose.

## Inputs and workflow
Accept only JSON labelled `dataKind: SYNTHETIC` with `phenotypeTerms` and `recordTerms`, each a list of `HP:` followed by seven digits. No individual phenotype data is accepted.
Run `python skills/hpo-symptom-matcher/matcher.py --input INPUT.json --output OUTPUT` or `--demo`.

## Outputs and limits
`result.json` reports the unique exact-ID intersection and a count, never a probability. Missing lists yield Not established, not zero. This is not semantic matching, ontology-version validation, gene causality, clinical ranking or advice. HPO downloads remain unmodified and carry their own licence and release date.
Generate artificial fixtures with `python scripts/generate_skill_examples.py`.

## Tests
Run `python -m unittest discover -s skills/hpo-symptom-matcher/tests`. Standard-library tests are Windows/Linux compatible; execution claims require an actual platform run.