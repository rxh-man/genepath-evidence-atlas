# GENEPATH open genomics workflow report

Run date: 2026-12-05. Website unchanged. Public-reference and artificial inputs only, no patient data, AI model calls or institutional datasets.

## Sources

| Source | Status | Files / notes |
| --- | --- | --- |
| ClinVar | downloaded | 2 files, actual sizes and SHA-256 checked |
| ClinGen | downloaded | 2 files, actual sizes and SHA-256 checked |
| Ensembl | downloaded | 4 files, actual sizes and SHA-256 checked |
| UniProt | downloaded | 4 files, actual sizes and SHA-256 checked |
| GENCODE | terms check needed | Official download page opened; explicit redistribution permission not established, GTF withheld. |
| PubMed | downloaded | 1 files, actual sizes and SHA-256 checked; fixed query search XML with accession IDs, no invented headlines or full-text copyright assumptions. |
| CFTR2 | terms check needed | Agreement required; no download attempted. |
| Controlled-access | terms check needed | dbGaP, UK Biobank and credentialed PhysioNet/MIMIC are excluded. No requests or credentials used. |
| gnomAD | downloaded | 4 files, actual sizes and SHA-256 checked |
| HPO | downloaded | 2 files, actual sizes and SHA-256 checked; ontology hp/releases/2026-09-01, annotation 2026-09-02. Stored unchanged. |
| CPIC | downloaded | 7 files, actual sizes and SHA-256 checked; CFTR pair, allele definitions and guideline metadata; PAH/DMD arrays are empty, not evidence of a guideline. Full publication and medicine labels are not retrieved. |
| GWAS-Catalog | downloaded | 1 files, actual sizes and SHA-256 checked; zipped associations export, context only. Initial obsolete URLs were skipped and retained in manifest. |
| ClinicalTrials.gov | terms check needed | Official terms opened and dated. International and third-party redistribution rights remain unresolved; live JSON download withheld. |

27 files downloaded, 781,794,014 bytes total. MANIFEST.json contains file URLs, access dates, full opened terms text, attribution, sizes and SHA-256. Individual file status is authoritative; the manifest retains failed attempts rather than erasing them.

## Skills built and reused

| Skill | Status | Execution |
| --- | --- | --- |
| cftr-variant-decoder | New MIT repository skill | 4 tests passed; --demo ran on generated artificial input |
| hpo-symptom-matcher | New MIT repository skill | 4 tests passed; unique exact-ID overlap is 1, never a probability |
| medicine-fact-checker | New MIT repository skill | 7 tests passed; three separate fields remain unverified on artificial input |
| clinical-variant-reporter | Reused pinned existing engine | Pure-Python engine executed; clinical outcome withheld |
| pubmed-summariser | Reused pinned existing parser | Parsed artificial XML locally, no AI summary or live retrieval |
| clinical-trial-finder | Reused existing parser from external pinned checkout | Hash-checked normaliser executed on artificial JSON; no code copied, no live request |
| clinpgx | Existing vendored retrieval retained | No new CLI execution. CPIC API fetches are GENEPATH downloads, not a ClawBio run |
| variant-annotation | Existing skill retained | Full CLI not executed; Windows not declared |

112 skills catalogued at the existing ClawBio pin before new skills were created. Existing vendor code is unmodified. The repository has scripts/vendor rather than vendor/ClawBio; the clearway/ folder named in the brief does not exist here. A full pinned archive was inspected separately. Catalogue coverage is the pin, not a current upstream count.

## Validation

- 38 website tests passed.
- 26 script tests passed, including old tests corrected to use explicit fixtures rather than a deleted legacy file.
- 15 new skill tests passed: total 79 repository tests.
- Independent challenge passed on report.html, report.md, result.json and checksums.sha256.
- Actual downloaded file hashes and sizes matched all 27 manifest entries.
- Linux execution passed. Windows/Linux CI matrix added, but Windows execution has not been performed here.
- New skill CLI --demo paths were run, and the offline pipeline executed end to end on generated SYNTHETIC fixtures with measured times. No private input or model calls were used.
- Three medicine facts are independent; exact source context, dates and checksums are required for verification. The checker supports bounded explicit boolean source lines, not narrative PDF guideline interpretation.

## Failures and pending work

- The platform refused editing its managed .gitignore. Raw data is explicitly removed from the commit index; only MANIFEST.json is included. Permanent data/public/** exclusion with the manifest exception remains blocked by the platform. Do not broadly stage downloads until ignore rules are set.
- GENCODE GTF and live ClinicalTrials.gov JSON are withheld pending redistribution-term review.
- CPIC guideline API metadata is available for CFTR; full original guideline/allele publication files and medicine labels still need separate source review. No PAH or DMD guideline was invented.
- Windows tests have not run; declared compatibility is not a measured Windows result.
- HGVS parser has a third-party ResourceWarning about its configuration file handle. Tests pass; vendored or third-party code was not altered.
- Contribution files contain MIT licence, limits, measured test results and draft pull request text. No upstream pull request or push was performed.

## Files

- Catalogue: docs/clawbio_skill_catalogue.md
- Terms table: docs/data_licences.md
- Workflow: docs/local_public_workflow.md
- Manifest: data/public/MANIFEST.json
- Contribution drafts: docs/clawbio_contribution/
- Downloadable artificial run: public/downloads/local-research-run/
- This report: docs/open_genomics_report.md and public/downloads/open-genomics-report.md

Public data downloads remain local to this checkout. They are not served by the app or copied into user-facing reports. Research output is not a real patient result or a clinical finding.

## Raw-file storage limitation

Raw downloads were verified, then moved to temporary sandbox storage to prevent automatic staging while the platform-managed ignore rules remain blocked. Only MANIFEST.json remains under data/public. Temporary storage is not a persistent deliverable; rerun the fetcher with --refresh after permanent exclusion is configured.
