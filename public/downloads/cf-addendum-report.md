# GENEPATH CF addendum

- `/`, `/samples`, `/run`: shared selection wording. Fixed DMD now follows the first saved ClinVar record, VCV005043371.1, preserving its zero review stars. The previous record remains in the 101-record library.
- `/agents`: Case A decoder using the stored name NM_000492.4(CFTR):c.3318T>C (p.Ile1106=), accession VCV005039830.1, accessed 2026-12-04.
- `/evidence`: three separately unverified CF medicine rows, source and year-pending labels, and an unverified Qatar-access row.
- `/cf-checklist`: ten questions across four groups, three choice filters, temporary question selection, copy and print actions, source-pending sweat-test and newborn-screening explanations, and a disconnected public-updates panel.
- `/clinician`, `/family`: four checks required before release, a dated simulated-review header, and accession-bound release that resets on selection changes.
- `/upload`: explicitly accepts public-record or simulated files only, never a real person's genetic result.
- Shared navigation and footer link to the CF checklist; original colours and routes are preserved.

## Unavailable or pending

- Neither qualifying F508del nor G551D appears in the saved CFTR search output. No second CF record was invented. Case A2 is a provisional label awaiting the user's choice.
- Original medicine files, allele lists, medicine labels, source years, Qatar access and public feeds have not been verified or connected.
- The served library is a processed subset of saved search output, not every ClinVar record or every saved search hit.
- The protein notation describes an unchanged letter; it does not by itself explain or establish ClinVar's classification.
- Review is simulated and temporary, not a real clinician approval.
- Website changes are in preview, not published.

## Checks

38 website tests and five offline library tests passed. Desktop and phone checks covered locked and released family views, all four review checks, selection reset, CF source rows, question filters and copy confirmation. No runtime errors or phone horizontal overflow were observed. Print uses the browser's print action; physical printing was not tested.