# GENEPATH challenge report

Synthetic demo data. Research prototype, not a medical device.

## Executed
Six fictional VCF rows processed using the pinned ClawBio ACMG engine and self-audit. GENEPATH withheld unsupported classifications. Independent checker passed. Three report views consume the same result.json.

## Limits
- Invented alleles have no verified ClinVar identity or gnomAD frequencies.
- No exhaustive CFTR database collection or live hospital connection.
- F508del and G551D CPIC allele coverage remains not verified.
- HPO ontology and official associations were fetched, but reuse terms remain unverified; symptom matches use a fictional mapping.
- The full variant-annotation skill and full acmg annotation CLI were not run.
- No live approval: a fictional clinician unlocks this session only.

## Public reference register
- ClawBio catalogue | 2026-12-04 | MIT, verified in repository LICENSE | https://clawbio.ai/skills.html | Catalogue is reference metadata. Unknown means not executed in this demo. Purposes paraphrased for site wording rules.
- Ensembl | 2026-12-04 | Project-generated data unrestricted, verified in Ensembl disclaimer; third-party constraints may apply | https://rest.ensembl.org/lookup/symbol/homo_sapiens/CFTR?content-type=application/json | Data fetched; no exhaustive CFTR collection claimed.
- ClinVar / NCBI | 2026-12-04 | Public metadata; NCBI policy | https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=clinvar&term=CFTR%5Bgene%5D&retmode=json&retmax=20 | Data fetched; no exhaustive CFTR collection claimed.
- Human Phenotype Ontology | 2026-12-04 | Not verified; terms could not be read | https://raw.githubusercontent.com/obophenotype/human-phenotype-ontology/master/hp.obo | Ontology version read from raw header. Licence page returned 404; ontology text and public gene matches withheld.
- HPO gene associations | 2026-12-04 | Not verified; terms could not be read | https://github.com/obophenotype/human-phenotype-ontology/releases/latest/download/genes_to_phenotype.txt | Original association URL returned 404. Official release download succeeded, but licence verification remains incomplete; public coverage withheld.
- ClinPGx | 2026-12-04 | CC BY-SA 4.0 stated by ClawBio; original terms NOT VERIFIED | https://api.clinpgx.org/v1/data/gene?symbol=CFTR&view=max | Actual CFTR and ivacaftor API queries executed. Original usage policy is JavaScript-only. Biomedical guidance is withheld.
- CPIC ivacaftor guideline | 2026-12-04 | Not verified; biomedical claims withheld | https://cpicpgx.org/guidelines/guideline-for-ivacaftor-and-cftr/ | Guideline redirects to a JavaScript-only ClinPGx page. G551D and F508del coverage not verified.
- gnomAD | 2026-12-04 | Not verified; terms could not be read | https://gnomad.broadinstitute.org/about | robots.txt disallows collection Biomedical figures and allele assertions withheld until terms and content can be verified.
- PubMed / NCBI | 2026-12-04 | Public metadata; paper text not reused | https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=CFTR&retmode=json&retmax=12&sort=pub_date | Data fetched; no exhaustive CFTR collection claimed.
- ECFS Patient Registry | 2026-12-04 | Not verified; registry figures withheld | https://www.ecfs.eu/projects/ecfs-patient-registry/annual-reports | Data fetched; no exhaustive CFTR collection claimed. Biomedical figures and allele assertions withheld until terms and content can be verified.
- CFTR2 | 2026-12-04 | Not verified; variant data withheld | https://cftr2.org/ | Data fetched; no exhaustive CFTR collection claimed. Biomedical figures and allele assertions withheld until terms and content can be verified.
- ClinicalTrials.gov | 2026-12-04 | Not verified from fetched page; study metadata withheld from public display | https://clinicaltrials.gov/api/v2/studies?query.cond=cystic%20fibrosis&pageSize=10&format=json | Data fetched; no exhaustive CFTR collection claimed.
- Cystic Fibrosis Foundation screening reference | 2026-12-04 | Not verified; blocked response, content withheld | https://www.cff.org/intro-cf/newborn-screening-cf | Direct request returned HTTP 403. No screening rate or outcome claim is asserted.

## Fields not displayed
- Full unactivated ACMG criteria details and raw ClinPGx payloads remain in raw files, not in the public report.
- Input SHA-256 is included in downloads, not the main report.

## Event
Agents for Precision Health, Sidra Medicine, Doha, 5 and 6 December 2026. Track 1: rare and paediatric disease. Quiz, event rules and judging criteria were not supplied; no content invented.

## Pages
/
/pitch
/run
/evidence
/clinician
/family
/cases
/evidence-data
/skills
/about
/downloads

## Publication summaries
Annual F508del and G551D query counts were fetched from PubMed E-utilities on 2026-12-04. These are query-match counts, not clinical conclusions. Exact queries are shown with the chart.
