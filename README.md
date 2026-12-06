# GENEPATH

GENEPATH is a research prototype. It turns a public genetic record into a plain-language story for families, with a clinician review before any family view appears.

Built for the Agents for Precision Health hackathon, Sidra Medicine, Doha, 5 and 6 December 2026. Track: rare and paediatric disease (confirm the official track name against the event brief).

## What it does
1. Reads a public record from ClinVar, with its accession number.
2. Finds the gene and position.
3. Compares the change with public records and records what the sources say.
4. A clinician reviews the gaps and the sources.
5. The family view shows a plain-language explanation, questions for the care team and a report.

## Data
- Public records only. No patient data is used, requested or created.
- ClinVar (NCBI): freely accessible public archive.
- Ensembl, PubMed, HPO: listed as sources; their terms are checked per file.
- ClinPGx: original terms not yet verified. Do not reuse its data until verified.
- gnomAD: terms check needed. Its site could not be read by the build.
- CFTR2: web summaries only. Record-level data needs an access agreement and is not included.

## ClawBio skills
- clinical-variant-reporter (ACMG, MIT): executed for the sample.
- clinpgx (MIT): recorded cache read, not a new run.
- variant-annotation (MIT): does not run on Windows yet, not executed.
- pubmed-summariser (MIT): gene-level searches only, not variant-matched.
- ClawBio: https://github.com/ClawBio/ClawBio

## Limitations
- Research prototype. Not a medical device and not a clinical result.
- Accuracy of the matching has not been measured on held-out data.
- A public classification is a source statement, not a conclusion about a person.
- Judging criteria were not supplied.
- The Ollie mascot is placeholder artwork.

## Run locally
npm i
npm run dev
