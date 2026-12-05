"""Public allowlist. No credentials, individual records or controlled-access hosts."""
from urllib.parse import urlencode

GENES = ("CFTR", "PAH", "SMN1", "DMD")
PUBMED_QUERY = '"cystic fibrosis"[Title/Abstract] AND ("2021/01/01"[Date - Publication] : "2026/12/05"[Date - Publication])'
TRIAL_QUERY = "cystic fibrosis"

def source(name, terms_url, marker, attribution, files, **extra):
    return dict(name=name, terms_url=terms_url, permission_marker=marker, attribution=attribution, files=files, **extra)

def file(name, url, **extra):
    return dict(name=name, url=url, **extra)

SOURCES = [
    source("ClinVar", "https://www.ncbi.nlm.nih.gov/home/about/policies/", "may be freely distributed and copied", "Acknowledge NCBI/NLM; keep accessions and source assertion dates. Third-party terms still apply.", [
        file("variant_summary.txt.gz", "https://ftp.ncbi.nlm.nih.gov/pub/clinvar/tab_delimited/variant_summary.txt.gz"),
        file("clinvar.vcf.gz", "https://ftp.ncbi.nlm.nih.gov/pub/clinvar/vcf_GRCh38/clinvar.vcf.gz"),
    ]),
    source("gnomAD", "https://gnomad.broadinstitute.org/terms", "Creative Commons Zero Public Domain Dedication", "Acknowledge gnomAD v4 and link to the browser; never attempt reidentification. Retrieve frequency fields only, excluding third-party annotations.", [
        file(gene + "-v4-frequency.json", "https://gnomad.broadinstitute.org/api", method="POST", payload={"query": 'query { gene(gene_id: "' + ident + '", reference_genome: GRCh38) { gene_id symbol variants(dataset: gnomad_r4) { variant_id exome { ac an af } genome { ac an af } } } }'}, expected_gene=gene)
        for gene, ident in [("CFTR", "ENSG00000001626"), ("PAH", "ENSG00000171759"), ("SMN1", "ENSG00000172062"), ("DMD", "ENSG00000198947")]
    ], browser_terms=True),
    source("HPO", "https://hpo.jax.org/app/license", "anyone can download the HPO", "Acknowledge and cite the HPO Consortium; display dates/versions; do not modify the ontology or annotation files.", [
        file("hp.obo", "https://purl.obolibrary.org/obo/hp.obo"),
        file("phenotype_annotation.tab", "https://purl.obolibrary.org/obo/hp/hpoa/phenotype.hpoa"),
    ], browser_terms=True),
    source("CPIC", "https://raw.githubusercontent.com/cpicpgx/cpic-data/v1.53.1/LICENSE.md", "CC0 1.0", "Attribute CPIC, primary source cpicpgx.org, relevant publication, URL, access date and version; content is subject to updates. Do not reproduce its logo.", [
        item for gene in ("CFTR", "PAH", "DMD") for item in [
            file(gene + "-pairs.json", "https://api.cpicpgx.org/v1/pair?" + urlencode({"genesymbol": "eq." + gene})),
            file(gene + "-alleles.json", "https://api.cpicpgx.org/v1/allele?" + urlencode({"genesymbol": "eq." + gene})),
        ]
    ]),
    source("ClinGen", "https://clinicalgenome.org/docs/terms-of-use", "CC0 1.0", "Attribute ClinGen and date accessed.", [
        file("gene-disease-validity.csv", "https://search.clinicalgenome.org/kb/gene-validity/download"),
        file("dosage-sensitivity.csv", "https://search.clinicalgenome.org/kb/gene-dosage/downloadall"),
    ]),
    source("GWAS-Catalog", "https://www.ebi.ac.uk/gwas/docs/about", "freely available database of SNP", "Attribute NHGRI-EBI GWAS Catalog and access date; associations are context only, never clinical claims. Summary-statistics licences are not assumed to cover other datasets.", [
        file("associations-full.zip", "https://ftp.ebi.ac.uk/pub/databases/gwas/releases/latest/gwas-catalog-associations-full.zip")
    ]),
    source("Ensembl", "https://www.ensembl.org/info/about/legal/disclaimer.html", "Ensembl imposes no restrictions", "Attribute Ensembl and GRCh38 release; third-party constraints remain the user's responsibility.", [
        file(gene + "-gene-transcripts-GRCh38.json", "https://rest.ensembl.org/lookup/symbol/homo_sapiens/" + gene + "?expand=1;content-type=application/json", expected_gene=gene)
        for gene in GENES
    ]),
    source("UniProt", "https://www.uniprot.org/help/license", "Creative Commons Attribution", "Attribute UniProt and the source entry/access date under CC BY 4.0.", [
        file(gene + ".json", "https://rest.uniprot.org/uniprotkb/" + accession + ".json")
        for gene, accession in [("CFTR", "P13569"), ("PAH", "P00439"), ("SMN1", "Q16637"), ("DMD", "P11532")]
    ], browser_terms=True),
    source("GENCODE", "https://www.gencodegenes.org/pages/data_access.html", "explicit redistribution permission not established", "Terms check needed; download links alone are not a redistribution licence.", [
        file("gencode.v49.annotation.gtf.gz", "https://ftp.ebi.ac.uk/pub/databases/gencode/Gencode_human/release_49/gencode.v49.annotation.gtf.gz")
    ]),
    source("ClinicalTrials.gov", "https://clinicaltrials.gov/about-site/terms-conditions", "available to all requesters", "Attribute ClinicalTrials.gov, query and date; international and third-party copyright conditions require review.", [
        file("cystic-fibrosis.json", "https://clinicaltrials.gov/api/v2/studies?" + urlencode({"query.cond": TRIAL_QUERY, "pageSize": 100, "format": "json"}), query=TRIAL_QUERY)
    ], browser_terms=True),
    source("PubMed", "https://www.ncbi.nlm.nih.gov/home/about/policies/", "may be freely distributed and copied", "Acknowledge NCBI/NLM. Retrieve search-result metadata only, not abstracts or full text; third-party copyright may apply.", [
        file("cystic-fibrosis-search.xml", "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?" + urlencode({"db": "pubmed", "term": PUBMED_QUERY, "retmode": "xml", "retmax": 100}), query=PUBMED_QUERY)
    ]),
    source("CFTR2", "https://cftr2.org/terms_of_use", "", "Agreement required; no download attempted.", [], blocked=True),
    source("Controlled-access", "https://www.ncbi.nlm.nih.gov/gap/", "", "dbGaP, UK Biobank and credentialed PhysioNet/MIMIC are excluded. No requests or credentials used.", [], blocked=True),
]