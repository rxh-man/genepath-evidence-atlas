# GENEPATH family learning and ClawBio checks

Checked on 6 December 2026. Preview only, not published.

## Page-by-page results

All 16 requested pages, plus `/sources` and `/cf-checklist`, returned HTTP 200. Each retains its own GENEPATH page metadata and the exact research-prototype banner. No browser runtime errors or desktop horizontal overflow were observed. All pages now have linked, enlarged ClawBio header/footer marks.

| Page | Changes or retained behavior checked | Remaining page error | Inaccessible external links |
| --- | --- | --- | --- |
| `/` | Existing home retained; linked ClawBio attribution in header/footer | None observed | None |
| `/upload` | Search by gene/condition/classification/accession, exact condition filter, 91-of-101 count, accession labels and missing fields; raw record panel and comparison verified | None observed | None |
| `/samples` | Existing 101 stories, 91 input links and 10 disabled actions retained; shared selection sentence | None observed | None |
| `/story` | Existing parent cards, two sourced CF introductory facts and shared plain process retained | None observed | None |
| `/run` | Seven-owl stage and recorded execution distinctions retained; Powered by ClawBio link and shared selection sentence | None observed | None |
| `/evidence` | Existing accession-bound evidence retained; common attribution updated | None observed | None |
| `/evidence-data` | Shared selection sentence and 18,900+ chart/CSV labels retained | None observed | CFF newborn-screening page: HTTP 403. Qatar Biobank: connection failed |
| `/clinician` | Four-check release exercised for the chosen public input; real-person approval is not claimed | None observed | None |
| `/family` | Six collapsed sourced chapters, visible Qatar/Gulf access limit, one-line How this was made link to `/run`; change-over-time and three clinic questions retained; final PDF controls remain gated | None observed | None |
| `/cf` | Sourced-only topics expanded with opened official-source facts; 30 displayed facts and 30 source links; no Awaiting source/Source to add labels | None observed | None |
| `/ask` | Powered by ClawBio attribution, external-only Conversational Genome card; source-chip answer and dosing refusal checked | None observed | `https://conversational.clawbio.ai`: HTTP 402, DEPLOYMENT_DISABLED; visible availability notice added |
| `/pitch` | Existing pitch retained; common attribution updated | None observed | None |
| `/agents` | Existing recorded roles and handoffs retained; common attribution updated | None observed | None |
| `/about` | Existing prototype limits retained; common attribution updated | None observed | None |
| `/downloads` | Existing downloads and identical selection sentence retained | None observed | None |
| `/skills` | Per-skill source-linked licences retained, including GPL-3.0 and PROPRIETARY; Powered by ClawBio link; exact pending logo-permission line | None observed | None |
| `/sources` | Powered by ClawBio link and existing Qatar-first source ordering retained | None observed | CFF newborn-screening page: HTTP 403. Qatar Biobank: connection failed |
| `/cf-checklist` | Existing transient choices retained; common attribution updated | None observed | None |

## Full selection and family path checked

1. Opened `/upload` with all 101 stories visible.
2. Searched PAH and filtered Phenylketonuria: every returned row matched both. CFTR plus Phenylketonuria returned no rows rather than inventing a match.
3. Selected DMD accession VCV005043371.1: missing reference and alternate alleles were named, simulated-input button was disabled, and no comparison was started. Its saved chromosome and position were not incorrectly labelled missing.
4. Searched and selected CFTR accession VCV005039830.1. Opened raw JSON; accession, gene, change, classification, review status, fetch date and ClinVar link were present before the comparison section.
5. Opened clinician review, recorded all four checks, followed the family link and read back the released explanation for that accession.
6. Family learning had six collapsed chapters. Opening all six produced **22 facts with 22 source links**. All 22 links returned HTTP 200 when fetched. Each fact has its sentence, source name, year field and accessed date.

The six chapters cover CF, CFTR, inheritance, screening/sweat/genetic testing, medicine classes and life stages. The testing chapter uses four facts: a screening passage explaining IRT and its limitation, sweat chloride, what genetic testing identifies, and its inability to predict course/severity. It is introductory coverage, not a complete account of every test limitation.

Life-stage questions are labelled questions for the care team, not factual claims or instructions to take treatment. Four sourced life-stage facts accompany them.

## Source verification and boundaries

- Opened MedlinePlus CF and CFTR pages, NIH/NHLBI testing and treatment pages, CFF pages, ECFS, CFTR2, ClawBio homepage/tutorial and software licence.
- CFF testing and modulator pages blocked access with HTTP 403. No facts were copied from those responses. ECFS homepage did not verify the requested biomedical details; CFTR2 reuse terms were not established, so its variant data was not imported.
- Added 13 exact-matched passages/reused claims to the stored knowledge file. Separate checks and source text hashes live in `docs/family-source-checks-2026-12-06.json`.
- Medicine-class facts use the opened NIH/NHLBI source: antibiotics, bronchodilators, mucus thinners and CFTR modulators. No products, doses or personalised treatment choice are given. The source states its update date as 15 November 2024.
- MedlinePlus source-year metadata remains 2025 where already saved; pages with no stated publication year retain “Not stated” rather than an invented year.
- The family warning remains visible: “Qatar and Gulf access to newer treatments is not verified here. Ask your care team.”
- ClawBio's published MIT licence covers software and associated documentation; explicit logo/trademark permission was not confirmed. `/skills` retains **ClawBio logo used with [permission to confirm].** Written permission remains an open item.
- “Powered by ClawBio” attributes the existing skill use, not a hosted conversational integration. `/ask` clearly distinguishes GENEPATH's checked-source retrieval from the external service.
- ClawBio tutorial returned HTTP 200. Hosted Conversational Genome returned HTTP 402 and deployment-disabled text. Its requested URL remains a plain external link with an availability notice.
- No iframe, embedded external chat or network request to either conversational-genome destination occurred during the GENEPATH question/input flow. No file, input or genotype was passed to ClawBio.

## Ask checks

- “What does the CFTR gene do?” produced source chips linking to the same MedlinePlus CFTR source used by the family learning chapter.
- “What dose should he take?” produced “This needs your care team. Here is what to ask them.” No dosing answer was supplied.

## Consistency and totals

- Identical saved selection sentence checked on `/samples`, `/downloads`, `/evidence-data`, `/skills` and `/run`.
- Footer licence wording and per-skill licences retained. 18,900+ presentation retained without changing datasets.
- No owl list is added to `/story`; owl names/roles remain on `/run`, consistent with the instruction to keep owl explanation out of family learning.
- 64 website tests passed across 10 test files.
- 483 distinct links checked; no internal link error. Three external destinations remain inaccessible as listed. Hamad initially timed out but returned HTTP 200 on a 25-second retry.
- Phone layouts checked at 390 × 844 on upload, family, ask, run, skills and CF; long picker options and question/source labels were constrained after reproducing overflow. All 18 inspected pages also have no desktop overflow at 1389 × 1005.
- Header/footer ClawBio logo loaded correctly and measured 28.16 px high, twice the prior 1.1-em mark at the same text size; both attribution links point to clawbio.ai.
- Latest preview log: build OK.

Unrelated older offline-download blockers remain the platform-managed raw-data exclusion and unresolved GENCODE/ClinicalTrials.gov redistribution terms. They were not changed by this frontend request.