# Genome comparison and open-data checks

Date: 2026-12-06. Preview only; not published.

## Implemented

- `/upload` parses every supplied VCF row (up to 1,000 rows and 2 MB), retains sample names/genotypes and lazily loads all 18,900 saved GRCh38 CFTR/PAH/SMN1/DMD ClinVar summary records.
- Exact matching requires declared GRCh38, chromosome, position, reference and alternate alleles. Coordinate-only or different-assembly records are not exact matches.
- The sequence explanation describes only VCF notation and the exact ClinVar source name/classification. It does not infer an effect in a person.
- The Fable-style loading scan restarts for each processed input. It is labelled as an illustrative animation. Actual execution is deterministic local retrieval; no Fable model, ML classification or live scraping is claimed.
- CSV export contains every exact match and every unmatched input row.
- The downloadable constructed three-sample VCF exercises two carrier-report columns and one newborn-report column. Cross-linking compares exact input rows and allele counts only; relationships, phase, copy number and clinical conclusions are not inferred.
- `/evidence-data` includes the field-completeness audit, phenotype research, HPO release/term summaries, reference-genome limits, carrier-link limits and Fable status.

## Downloaded and processed sources

| Source | Release/date | Saved output | Limit |
| --- | --- | --- | --- |
| ClinVar variant summary | 2026-11-30; accessed 2026-12-05 | Existing processed 18,900-row CSV plus `public/data/clinvar_lookup.json` | Four genes only; complete all-gene XML is not bundled |
| HPO genes_to_phenotype | v2026-09-01; published 2026-09-03; accessed 2026-12-06 | Raw 20,821,704-byte file in temporary local storage; ORPHA-only four-gene public summary | OMIM-derived rows withheld; disease terms are not patient observations or variant-specific evidence |
| Parikh et al., phenotyping methods | 2021; CC BY 4.0; accessed 2026-12-06 | Opened source snapshot in temporary local storage | Study-specific 11/12 and 9/12 results are not GENEPATH performance |
| HPO annotation guide | Accessed 2026-12-06 | Opened source snapshot in temporary local storage | Empty, NOT and not yet assessed remain separate |
| NHGRI human reference explanation | Accessed 2026-12-06 | Opened source snapshot in temporary local storage | Reference is not one person's sequence |
| GRCh38.p14 assembly report | Accessed 2026-12-06 | Raw 79,172-byte report in temporary local storage | Full reference FASTA is linked externally, not bundled |

`public/data/open-data-manifest.json` records URLs, dates, statuses, raw-file sizes and SHA-256 hashes. Raw snapshots are not served or committed. No Kaggle dataset was used because no account-free, redistribution-cleared Kaggle source was established. No real-person WGS file was downloaded.

## Ancestry and nationality

The processed ClinVar CSV has no ancestry, population-origin or nationality field. The audit reports percentages as Not available, not zero. No claim of freedom from ancestry bias is made. The full ClinVar XML can contain optional ethnicity/geographic-origin elements, but no XML completeness audit was performed and geographic origin is not nationality.

## Verification

- 71 Vitest tests passed across 11 files, including seven full-comparison tests.
- Chromium desktop: constructed two-row VCF produced two exact record matches; exported CSV had a header plus two result rows with VCV000007105 and VCV000007106.
- Chromium desktop: `/evidence-data` loaded the research panel; manifest and HPO summary returned HTTP 200.
- Chromium phone at 390×844: the same comparison completed; document width equalled viewport width (390 px).
- No browser runtime errors were observed in either flow.
- Build/typecheck entries after the edits report `build OK`; `git diff --check` passed.

## Not performed

- No real Fable genomics model was identified or executed. Model weights, provider and licence remain unverified.
- No complete whole-genome VCF, FASTQ or aligned-read analysis was performed.
- No live online scraping occurs during sample processing; the app uses its saved, versioned snapshot.
- No every-gene ClinVar or every-rare-disease comparison is claimed.
