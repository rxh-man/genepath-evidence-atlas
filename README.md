<p align="center">
  <img src="docs/assets/genepath-logo.svg" width="160" alt="GENEPATH logo">
</p>

# GENEPATH

GENEPATH is a research prototype. It turns a public genetic record into a plain-language story for families, with a clinician review before any family view appears.

Built for the Agents for Precision Health hackathon, Sidra Medicine, Doha, 5 and 6 December 2026. Track: rare and paediatric disease.

Live demo: https://genepath-rho.vercel.app/
Repository: https://github.com/rxh-man/genepath-evidence-atlas

> Research prototype. Not a medical device, not a diagnosis, and not a clinical result. No patient data is used, requested or stored.

---

## Why it exists

A genetic result often arrives as a list of letters and codes. Families then search online and find answers that conflict or do not fit. GENEPATH explains what a public record says, shows where the evidence stops, and leaves the questions for the care team.

## How it works

```mermaid
flowchart LR
    Read -->|letters| Find -->|gene and position| Check -->|public records| Review -->|four checks| Family
```

1. Read a public ClinVar record, with its accession number.
2. Find the gene and its position on the chromosome (GRCh38).
3. Check the change against public records and record what each source says.
4. Review the gaps and sources with a clinician.
5. Show the family a plain-language explanation, questions for the care team, and a report preview.

<p align="center">
  <img src="docs/assets/pipeline-overview.svg" width="720" alt="GENEPATH pipeline from public record to family view">
</p>

## Pages

| Page | What you see |
|---|---|
| /story | The family story in five steps, the three parent cards and a glossary. |
| /upload | Choose a public-record input: a simulated file or any of the 101 evidence stories. |
| /samples | The public sample library, with the selection rule stated once. |
| /run | The agent walkthrough, showing what each step did and did not conclude. |
| /agents | Each agent's input, output and decision, including what it declined to decide. |
| /evidence | The evidence report for one record, with its sources. |
| /evidence-data | The source register, the full public data file and the dataset counts. |
| /clinician | Source statement, agent outcome and the four clinician checks. |
| /family | The family view, locked until the four checks are complete. |
| /cf | Cystic fibrosis knowledge hub: short, sourced facts by topic. |
| /ask | Question box for general CF questions, with source chips. It refuses personal dosing questions. |
| /second-opinion | Planned concept page for a clinician-reviewed second opinion. Not built as a service. |
| /business | Planned concept page on how a service could work, with its risks and steps. |
| /pitch | The project summary for the event. |
| /about | The hospital path, data boundaries and what the app does not do. |
| /skills | The ClawBio skills used, with each licence as its source states it. |
| /sources | The source register: what was opened, when, and what is still not verified. |
| /downloads | Result files and reports for the selected record. |

## Dataset

<p align="center">
  <img src="docs/assets/dataset-by-gene.svg" width="640" alt="Bar chart of ClinVar records by gene: CFTR 6291, PAH 1731, SMN1 172, DMD 10706">
</p>

| Gene | ClinVar records |
|---|---|
| CFTR | 6,291 |
| PAH | 1,731 |
| SMN1 | 172 |
| DMD | 10,706 |
| Total | 18,900 |

- 18,900+ public ClinVar records for four genes, GRCh38 snapshot, release 2026-11-30.
- 101 evidence stories can be selected. 91 can be built as simulated inputs. 10 cannot, because the public record lacks a chromosome, position, reference allele or alternate allele. Each unbuildable item shows which fields are missing.
- 18,583 rows have usable position and allele fields and are the working base for simulated inputs.

Selection rule: state the rule the saved pipeline applies, once, in one sentence.

## Verification labels

Every fact in the app carries one of these labels:

- **Verified:** the source page was opened, with a date.
- **Not yet verified:** the source is known but was not opened, or its wording was not checked.
- **NOT VERIFIED:** the fetch was refused or failed, so nothing was taken from that page.
- **Withheld:** the engine or agent did not reach a conclusion, and the reason is shown.

<p align="center">
  <img src="docs/assets/verification-labels.svg" width="560" alt="Four verification labels: Verified, Not yet verified, NOT VERIFIED, Withheld">
</p>

## Data sources and terms

| Source | Use in GENEPATH | Terms status |
|---|---|---|
| ClinVar (NCBI) | Core public records, accession numbers, classifications, review status | Freely accessible public archive. Record statements are kept as source statements. |
| Ensembl | Gene identifiers and coordinates | Verified in the Ensembl disclaimer. Third-party constraints may apply. |
| PubMed (NCBI) | Gene-level literature searches | Abstract copyright sits with publishers or authors. Store identifiers and links, not abstract text. |
| HPO | Symptom terms | Licence page returned 404. Not verified. Public coverage withheld. |
| ClinPGx | Recorded CFTR query cache | Original terms not yet verified. Do not reuse its data until verified. |
| gnomAD | Population frequencies | Terms could not be read. Robots file disallows collection. Withheld. |
| CFTR2 | Variant summaries | Web summaries only. Record-level data needs an access agreement and is not included. |
| MedlinePlus Genetics | Plain-language CF facts | Public domain (US NLM). |
| Cystic Fibrosis Foundation | CF facts and services | Terms not verified. Facts shown only where the page was opened. |

The full source register is on /sources.

## ClawBio skills

GENEPATH uses ClawBio skills as named analysis steps. ClawBio is MIT-licensed. Each skill's licence is listed on /skills.

- **clinical-variant-reporter** (ACMG/AMP classification, MIT): executed for the selected record. Its output shows the criteria it could not meet.
- **pubmed-summariser** (MIT): gene-level searches only. These are not variant-matched papers.
- **clinpgx** (MIT): recorded CFTR query cache, read only. Not a new run.
- **variant-annotation** (MIT): does not run on Windows yet. Its command was not executed. GENEPATH parses the saved record's fields instead.

ClawBio: https://clawbio.ai

<p align="center">
  <img src="docs/assets/clawbio-logo.svg" width="140" alt="ClawBio logo, used with permission to be confirmed">
</p>

## Agents

GENEPATH uses AI agents that follow fixed, rule-based steps. Each agent has one job, a named input and output, and a written list of what it declines to decide.

| Agent | Job |
|---|---|
| Mariam | Builds the case from the chosen sample. |
| Nour | Reads the variant and its position. |
| Layla | Applies the evidence rules and shows what was withheld. |
| Omar | Looks up medicine facts. Each fact is a separate row. |
| Huda | Gathers gene-level literature and labels it as not variant-matched. |
| Yusuf | Checks the wording against the rules. |
| Zain | Writes the family explanation after release. |

No agent uses machine learning in this prototype. The agents do not learn from data.

## Languages

The family story is available in English, Hindi, Arabic, French and Russian.

- Each language shows a review badge. Until a qualified reviewer approves a translation, it is marked as a machine draft, not reviewed.
- Accession numbers, gene names, dates and counts are not translated.
- Arabic uses right-to-left layout.

## Clinician review

Before the family view opens, a clinician completes four checks:

1. Classification checked.
2. Three medicine facts checked.
3. Family wording checked for forbidden terms.
4. Ready for family sharing.

In this prototype the checks are a demonstration. Ticking them does not approve any real case.

<p align="center">
  <img src="docs/assets/review-gate.svg" width="560" alt="Review gate: record, four checks, family view">
</p>

## What is not included

- No patient data, genotypes, symptoms or family records.
- No login, chat history, cookies or stored uploads. Files chosen in the browser are not sent to a server.
- No diagnosis, dosing, treatment advice or risk estimate.
- No ancestry percentages. ClinVar records do not include ancestry.
- No machine learning model.
- No second-opinion or hospital service. These are planned concepts, marked "Planned, not built".

## Limitations

- Research prototype. Not a medical device and not a clinical result.
- Accuracy of the matching has not been measured on held-out data.
- A public classification is a source statement, not a conclusion about any person.
- Reference data is mostly from European-ancestry populations, and ClinVar has no ancestry field. This affects who the matching works for.
- Some sources could not be read during the build. See /sources.
- Judging criteria were not supplied.
- The Ollie mascot is placeholder artwork.

## Roadmap

Planned, not built:

- Newborn genome sequencing as an input, through a certified laboratory.
- Carrier testing reports, linked to newborn results only with each person's consent.
- Phenotype matching using HPO terms, validated on held-out cases before any accuracy is claimed.
- A clinician second-opinion workflow, released only after consent, data hosting inside Qatar, clinician sign-off and regulatory approval.

## Run locally

Requirements: Node.js and npm.

```bash
npm i
npm run dev
```

Then open the local address shown in the terminal.

## Testing

Test results will be added here after the final run, with the number of tests and the number passed.

## Project structure

| Folder or file | Contents |
|---|---|
| src | The web application |
| scripts | Data build and checking scripts |
| skills | ClawBio skill wrappers |
| data | Public record data and dataset summaries |
| public | Static files, including the CF knowledge file and downloads |
| docs | Notes, the verification register and the image assets in docs/assets |
| roadmap.md | The planned work |
| AGENTS.md | The rules the agents follow |

## Licence

The GENEPATH code licence will be added once the choice is confirmed (MIT or Apache-2.0). ClawBio skills keep their own licences, listed on /skills. A NOTICE file will credit ClawBio.

## Team

Rahman Ali and Sharique.

## Acknowledgements

Thank you to Sidra Medicine for hosting the Agents for Precision Health hackathon, and to ClawBio for the skills used in the analysis steps.
npm run dev.
