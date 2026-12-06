# GENEPATH targeted fixes and page checks

Checked on 6 December 2026 in the local preview, at 1389 × 1005 and on five pages at 390 × 844. Not published.

## Page-by-page results

Every listed page returned HTTP 200, had its own GENEPATH title and description/social metadata, displayed the exact research-prototype banner, and produced no browser runtime error. The common footer now says “Built with ClawBio skills. Each skill's licence is listed on /skills.”

| Page | Change or retained behavior checked | Remaining page error | Link returning an error |
| --- | --- | --- | --- |
| `/` | Same design, shared library selection sentence and exact prototype banner | None observed | None |
| `/upload` | All 101 stories remain visible; selected raw-field panel, raw JSON and comparison checked; incomplete input action disabled | None observed | None |
| `/samples` | Same selection sentence; 91 complete input links and 10 disabled input buttons; incomplete records still inspectable | None observed | None |
| `/story` | Three parent cards retained; plain three-step process; collapsed Learn about CF with two sourced introductory facts and CF-page link; change-over-time and clinic-question blocks retained | None observed | None |
| `/run` | Same selection sentence; existing seven-owl workflow retained and visually checked, including skill execution/cache/not-run distinctions | None observed | None |
| `/evidence` | Existing selected-record evidence retained; common banner/footer updated | None observed | None |
| `/evidence-data` | Same selection sentence; snapshot chart and CSV labels use 18,900+; existing raw-data links retained | None observed | CFF newborn-screening URL returned HTTP 403; Qatar Biobank connection failed |
| `/clinician` | Four-check release exercised using a complete selected public input; release read back on family page | None observed | None |
| `/family` | Three plain process steps instead of owl descriptions; public charts/report preview retained; repeated disease/medicine explanations removed; final report controls still require release | None observed | None |
| `/cf` | Six collapsed topics, two to four facts each, clickable sources, year field, access date, licence and last-checked line; no unsourced placeholders or decorative treatment stations | None observed | None |
| `/ask` | General CFTR question returns source-linked passages; dosing question still gets care-team refusal | None observed | None |
| `/pitch` | Existing content retained; common banner/footer updated | None observed | None |
| `/agents` | Existing recorded roles and handoffs retained; common banner/footer updated | None observed | None |
| `/about` | Existing limits retained; common banner/footer updated | None observed | None |
| `/downloads` | Same shared saved selection sentence; existing result downloads retained | None observed | None |
| `/skills` | Same selection sentence; licence links use each skill's own source, including GPL-3.0, Apache-2.0 and PROPRIETARY; removed blanket MIT catalogue wording | None observed | None |

## CF fact and question checks

- Six topics are collapsed on arrival. Opening all topics shows **20 facts and 20 source links**.
- The stored file now includes 12 additional exact passages checked against opened MedlinePlus pages. Exact-claim checks and source text hashes are recorded separately in `docs/cf-source-checks-2026-12-06.json`.
- Added coverage: gene versus variant; sweat chloride; what genetic testing identifies and cannot predict; variant-of-uncertain-significance explanation.
- The new HTML sources do not state their publication year. Their year field honestly reads **Not stated**; no reference publication year or access year was passed off as the page's year. Existing 2025 years were retained from saved MedlinePlus source metadata.
- Licence checked against MedlinePlus's official content-reuse page: Genetics summaries/handbook and medical-test information are public domain, with source acknowledgement.
- `/ask`: “What does the CFTR gene do?” returned two sourced passages whose chips both link to `https://medlineplus.gov/genetics/gene/cftr`, the same source shown on `/cf`.
- `/ask`: “What dose should he take?” returned “This needs your care team. Here is what to ask them.” No dosing answer or medicine choice was supplied.

## Source limitations, not invented replacements

- CFF newborn screening, sweat test, genetics basics and CFTR-modulator pages returned HTTP 403 when opened directly. No facts were accepted from those blocked responses.
- ECFS homepage opened, but its content did not verify the requested parent-facing testing, medicine-class or life-stage facts.
- CFTR2 homepage opened, but its usage terms were not established for reuse and no restricted variant data was imported.
- Newborn-screening limitations, medicine classes and all five life-stage question sets remain incomplete and are hidden rather than shown with placeholders. The bottom-of-page sentence explains that some topics await verified sources.
- Owl rows were removed from shared family/story learning as requested in Part C; names remain intact on the existing `/run` workflow rather than adding another owl list to `/story`.

## Verification totals

- 62 website tests passed across 10 test files.
- 475 distinct collected links checked: **220 internal links, zero internal link errors**; 255 external links, two inaccessible destinations as listed above.
- No horizontal overflow observed on `/cf`, `/family`, `/story`, `/upload` and `/samples` at phone width.
- Complete public input selected, raw JSON opened, four checks recorded, and the accession-bound released explanation read back through the family page.
- Existing owl workflow visually checked. Existing charts and public report preview remained visible; no PDF content redesign was requested or performed.
- Latest preview build log reports build OK.

Older offline-download tasks remain blocked by the platform-managed raw-data ignore file and unresolved GENCODE/ClinicalTrials.gov redistribution terms. They were not part of this site edit and are not claimed complete.