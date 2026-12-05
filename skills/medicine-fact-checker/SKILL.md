---
name: medicine-fact-checker
description: Independently check the CPIC pair, guideline allele and medicine-label variant against opened, checksummed local public source files; missing exact claims remain unverified.
license: MIT
metadata:
  version: 0.1.0
  os: [windows, linux, darwin]
---

# Medicine fact checker

This skill does not diagnose.

## Inputs and workflow
Accept JSON marked `PUBLIC_RECORD` or `SYNTHETIC`, with gene, allele, medicine and optional `facts` requests keyed by `cpicPairCovered`, `guidelineNamesAllele`, `drugLabelListsVariant`.
Each request identifies a relative manifest-listed file, exact complete source line ending in `: true` or `: false`, source year and the matching boolean value. This bounded declarative-line format does not interpret narrative guidelines or PDF labels. ClinPGx retrieval is reused separately; its response never establishes these checks by itself.
Run `python skills/medicine-fact-checker/checker.py --input INPUT.json --output OUTPUT` or `--demo`.

## Outputs and limits
The three fields in `result.json` have independent value, source, year, date opened and status. Verification requires an actual opened file, matching SHA-256 against MANIFEST.json, dated source terms, the full exact claim line and explicit gene/medicine context; allele checks additionally require allele context. Opening alone cannot yield Verified. Artificial fixtures never yield Verified. An exact wording match is not proof of biomedical accuracy; caller-supplied truth values need independent source review. Qatar access is always NOT VERIFIED. No dosing, care decision or treatment advice is generated.
Source paths cannot escape `data/public`. Files with missing terms or corrupted hashes stay unverified.

## Tests
Run `python -m unittest discover -s skills/medicine-fact-checker/tests`. Cross-platform code is tested locally; actual Windows execution is not implied.