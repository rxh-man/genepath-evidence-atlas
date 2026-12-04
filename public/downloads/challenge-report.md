# GENEPATH public-record challenge report

Built from public genetic records. No patient data is used. Each case is a profile constructed from public variant records, not a real patient.

Research prototype, not a medical device.

## Declared selection
For CFTR, PAH, SMN1 and DMD, take the first ClinVar API record in returned order with a germline classification and at least one review star. Do not select by outcome. Raw search order, excluded entries and selected summary are retained.

## Four public records
- Case A: CFTR | VCV005039830.1 | fetched 2026-12-04 | ClinVar source: Likely benign | agent outcome: not assessed | https://www.ncbi.nlm.nih.gov/clinvar/variation/5039830/
- Case B: PAH | VCV005042834.1 | fetched 2026-12-04 | ClinVar source: Pathogenic | agent outcome: not assessed | https://www.ncbi.nlm.nih.gov/clinvar/variation/5042834/
- Case C: SMN1 | VCV005038473.1 | fetched 2026-12-04 | ClinVar source: Likely pathogenic | agent outcome: not assessed | https://www.ncbi.nlm.nih.gov/clinvar/variation/5038473/
- Case D: DMD | VCV005043104.1 | fetched 2026-12-04 | ClinVar source: Pathogenic | agent outcome: not assessed | https://www.ncbi.nlm.nih.gov/clinvar/variation/5043104/

## What ran
Actual ClawBio classification engine and gene-only ClinPGx queries. All ten roles retain measured logs, decisions, declined decisions and file handoffs. Classification is withheld when the engine triggers a frequency criterion without verified population data. A human-only constructed review gates each family view.

## Limits
No patient genotype, read support, symptom terms or phase information. No frequency inferred. Medicine allele lists, source reuse terms and Qatar medicine access remain unverified. Full variant-annotation CLI not executed. The four outcomes are preserved as produced, not made different for storytelling. The ClinVar HTML pages returned browser-check screens; official API records were opened and verified instead. No blanket newborn-screening coverage or survival claim is asserted.

## Pages
/ /run /agents /evidence /clinician /family /cases /sources /evidence-data /skills /pitch /about /downloads

## Source register, Qatar first
- Sidra Medical and Research Center | 2026-12-04 | Institution homepage snapshot | Not yet verified; homepage text not republished | https://www.sidra.org/ | Institution identity found in opened homepage. This verifies only the page identity, not CFTR, hackathon or medical claims.
- Hamad Medical Corporation | 2026-12-04 | Institution homepage snapshot | Not yet verified; homepage text not republished | https://www.hamad.qa/EN/Pages/default.aspx | Institution identity found in opened homepage. This verifies only the page identity, not CFTR, hackathon or medical claims.
- Qatar Ministry of Public Health | 2026-12-04 | Institution homepage snapshot | Not yet verified; homepage text not republished | https://www.moph.gov.qa/english/Pages/default.aspx | Institution identity found in opened homepage. This verifies only the page identity, not CFTR, hackathon or medical claims.
- Qatar News Agency | 2026-12-04 | Institution homepage snapshot | Not yet verified; homepage text not republished | https://www.qna.org.qa/en | Institution identity found in opened homepage. This verifies only the page identity, not CFTR, hackathon or medical claims.
- Qatar Biobank | 2026-12-04 | Institution homepage snapshot | Not yet verified; homepage text not republished | https://www.qatarbiobank.org.qa/ | Source could not be reached: HTTPSConnectionPool(host='www.qatarbiobank.org.qa', port=443): Max retries exceeded with url: /robots.txt (Caused by NameResolutionError("HTTPSConnection(host='
- Qatar Foundation | 2026-12-04 | Institution homepage snapshot | Not yet verified; homepage text not republished | https://www.qf.org.qa/ | Institution identity found in opened homepage. This verifies only the page identity, not CFTR, hackathon or medical claims.
- Qatar-authored CFTR papers / PubMed | 2026-12-04 | E-utilities response snapshot | NCBI public metadata policy; article text not reused | https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=CFTR+AND+Qatar%5BAffiliation%5D&retmode=json&retmax=10 | Qatar author affiliations were found in ten opened PubMed XML records. This verifies affiliation metadata only, not medical claims.
- Qatar-authored paper / PMID 32300549 | 2026-12-04 | Opened PubMed XML metadata, 2026-12-04 | NCBI public metadata policy; article text not reused | https://pubmed.ncbi.nlm.nih.gov/32300549/ | Qatar affiliation found in public metadata. Paper conclusions are not asserted.
- Qatar-authored paper / PMID 32674984 | 2026-12-04 | Opened PubMed XML metadata, 2026-12-04 | NCBI public metadata policy; article text not reused | https://pubmed.ncbi.nlm.nih.gov/32674984/ | Qatar affiliation found in public metadata. Paper conclusions are not asserted.
- Qatar-authored paper / PMID 34377682 | 2026-12-04 | Opened PubMed XML metadata, 2026-12-04 | NCBI public metadata policy; article text not reused | https://pubmed.ncbi.nlm.nih.gov/34377682/ | Qatar affiliation found in public metadata. Paper conclusions are not asserted.
- Qatar-authored paper / PMID 35944004 | 2026-12-04 | Opened PubMed XML metadata, 2026-12-04 | NCBI public metadata policy; article text not reused | https://pubmed.ncbi.nlm.nih.gov/35944004/ | Qatar affiliation found in public metadata. Paper conclusions are not asserted.
- Qatar-authored paper / PMID 36983631 | 2026-12-04 | Opened PubMed XML metadata, 2026-12-04 | NCBI public metadata policy; article text not reused | https://pubmed.ncbi.nlm.nih.gov/36983631/ | Qatar affiliation found in public metadata. Paper conclusions are not asserted.
- Qatar-authored paper / PMID 38089672 | 2026-12-04 | Opened PubMed XML metadata, 2026-12-04 | NCBI public metadata policy; article text not reused | https://pubmed.ncbi.nlm.nih.gov/38089672/ | Qatar affiliation found in public metadata. Paper conclusions are not asserted.
- Qatar-authored paper / PMID 40102290 | 2026-12-04 | Opened PubMed XML metadata, 2026-12-04 | NCBI public metadata policy; article text not reused | https://pubmed.ncbi.nlm.nih.gov/40102290/ | Qatar affiliation found in public metadata. Paper conclusions are not asserted.
- Qatar-authored paper / PMID 40733537 | 2026-12-04 | Opened PubMed XML metadata, 2026-12-04 | NCBI public metadata policy; article text not reused | https://pubmed.ncbi.nlm.nih.gov/40733537/ | Qatar affiliation found in public metadata. Paper conclusions are not asserted.
- Qatar-authored paper / PMID 42724044 | 2026-12-04 | Opened PubMed XML metadata, 2026-12-04 | NCBI public metadata policy; article text not reused | https://pubmed.ncbi.nlm.nih.gov/42724044/ | Qatar affiliation found in public metadata. Paper conclusions are not asserted.
- Qatar-authored paper / PMID 42884638 | 2026-12-04 | Opened PubMed XML metadata, 2026-12-04 | NCBI public metadata policy; article text not reused | https://pubmed.ncbi.nlm.nih.gov/42884638/ | Qatar affiliation found in public metadata. Paper conclusions are not asserted.
- ClawBio catalogue | 2026-12-04 | v0.7.0 catalogue; pinned engine bc233d4 | MIT, verified in repository LICENSE | https://clawbio.ai/skills.html | Catalogue is reference metadata. Unknown means not executed in this profile. Purposes paraphrased for site wording rules.
- Ensembl | 2026-12-04 | Ensembl REST, current response | Project-generated data unrestricted, verified in Ensembl disclaimer; third-party constraints may apply | https://rest.ensembl.org/lookup/symbol/homo_sapiens/CFTR?content-type=application/json | Data fetched; no exhaustive CFTR collection claimed.
- ClinVar / NCBI | 2026-12-04 | Live E-utilities snapshot | Public metadata; NCBI policy | https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=clinvar&term=CFTR%5Bgene%5D&retmode=json&retmax=20 | Data fetched; no exhaustive CFTR collection claimed.
- Human Phenotype Ontology | 2026-12-04 | hp/releases/2026-09-01 | Not verified; terms could not be read | https://raw.githubusercontent.com/obophenotype/human-phenotype-ontology/master/hp.obo | Ontology version read from raw header. Licence page returned 404; ontology text and public gene matches withheld.
- HPO gene associations | 2026-12-04 | Latest official release download, exact release not verified | Not verified; terms could not be read | https://github.com/obophenotype/human-phenotype-ontology/releases/latest/download/genes_to_phenotype.txt | Original association URL returned 404. Official release download succeeded, but licence verification remains incomplete; public coverage withheld.
- ClinPGx | 2026-12-04 | API v1 | CC BY-SA 4.0 stated by ClawBio; original terms NOT VERIFIED | https://api.clinpgx.org/v1/data/gene?symbol=CFTR&view=max | Actual CFTR and ivacaftor API queries executed. Original usage policy is JavaScript-only. Biomedical guidance is withheld.
- CPIC ivacaftor guideline | 2026-12-04 | Current guideline page | Not verified; biomedical claims withheld | https://cpicpgx.org/guidelines/guideline-for-ivacaftor-and-cftr/ | Guideline redirects to a JavaScript-only ClinPGx page. G551D and F508del coverage not verified.
- gnomAD | 2026-12-04 | Not verified | Not verified; terms could not be read | https://gnomad.broadinstitute.org/about | robots.txt disallows collection Biomedical figures and allele assertions withheld until terms and content can be verified.
- PubMed / NCBI | 2026-12-04 | Live E-utilities snapshot | Public metadata; paper text not reused | https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=CFTR&retmode=json&retmax=12&sort=pub_date | Data fetched; no exhaustive CFTR collection claimed.
- ECFS Patient Registry | 2026-12-04 | Not verified | Not verified; registry figures withheld | https://www.ecfs.eu/projects/ecfs-patient-registry/annual-reports | Data fetched; no exhaustive CFTR collection claimed. Biomedical figures and allele assertions withheld until terms and content can be verified.
- CFTR2 | 2026-12-04 | Not verified | Not verified; variant data withheld | https://cftr2.org/ | Data fetched; no exhaustive CFTR collection claimed. Biomedical figures and allele assertions withheld until terms and content can be verified.
- ClinicalTrials.gov | 2026-12-04 | API v2 | Not verified from fetched page; study metadata withheld from public display | https://clinicaltrials.gov/api/v2/studies?query.cond=cystic%20fibrosis&pageSize=10&format=json | Data fetched; no exhaustive CFTR collection claimed.
- Cystic Fibrosis Foundation screening reference | 2026-12-04 | Not verified | Not verified; blocked response, content withheld | https://www.cff.org/intro-cf/newborn-screening-cf | Direct request returned HTTP 403. No screening rate or outcome claim is asserted.
- ClinVar VCV005039830.1 | 2026-12-04 | VCV005039830.1 | NCBI public metadata policy; record assertions retained as source statements | https://www.ncbi.nlm.nih.gov/clinvar/variation/5039830/ | Selected by the declared API-order rule, not by expected outcome.

## Fields not rendered
Full raw ClinPGx responses and source API payloads are retained in raw files. Every selected result contains the structured variant fields, full role log and verification registry. No real read counts or symptoms exist for these constructed profiles.
