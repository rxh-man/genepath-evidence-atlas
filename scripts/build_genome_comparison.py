"""Build the browser's exact-match ClinVar index and a constructed three-sample VCF.
Input is the already saved, processed four-gene ClinVar CSV. No personal data is used.
"""
import csv
import hashlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RAW_DIR = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "data/raw"
SOURCE = ROOT / "public/data/clinvar_library.csv"
COUNTS = ROOT / "src/lib/genepath/library-count.json"
OUT = ROOT / "public/data/clinvar_lookup.json"
TRIO = ROOT / "public/data/constructed-carrier-newborn.vcf"
REPORT = ROOT / "public/data/field-completeness.json"

counts = json.loads(COUNTS.read_text())
with SOURCE.open(newline="") as handle:
    rows = list(csv.DictReader(handle))

assert len(rows) == counts["records"], (len(rows), counts["records"])
required = ["accession", "gene", "name", "classification", "review_status", "chromosome", "position_grch38", "ref", "alt", "last_evaluated"]
assert list(rows[0]) == required

payload = {
    "source": "ClinVar variant_summary.txt.gz",
    "sourceUrl": "https://ftp.ncbi.nlm.nih.gov/pub/clinvar/tab_delimited/variant_summary.txt.gz",
    "release": counts["release"],
    "accessed": counts["accessed"],
    "assembly": "GRCh38",
    "scope": "All saved records for CFTR, PAH, SMN1 and DMD; not every ClinVar gene.",
    "fields": required,
    "records": rows,
}
encoded = json.dumps(payload, separators=(",", ":")).encode()
OUT.write_bytes(encoded)
sha256 = hashlib.sha256(encoded).hexdigest()

field_counts = {field: sum(bool(row[field].strip()) for row in rows) for field in required}
report = {
    "source": OUT.name,
    "release": counts["release"],
    "records": len(rows),
    "sha256": sha256,
    "fields": [{"field": field, "present": count, "percent": round(count * 100 / len(rows), 2)} for field, count in field_counts.items()],
    "ancestry": {
        "status": "Not available",
        "recordsWithAncestry": 0,
        "recordsWithNationality": 0,
        "reason": "The saved ClinVar extract has no ancestry, population-origin or nationality field. Percentages and freedom from ancestry bias cannot be calculated from it.",
    },
}
REPORT.write_text(json.dumps(report, indent=2) + "\n")

cftr = [row for row in rows if row["gene"] == "CFTR" and row["position_grch38"] and row["ref"] and row["alt"]][:2]
assert len(cftr) == 2
lines = [
    "##fileformat=VCFv4.2",
    "##assembly=GRCh38",
    "##source=constructed public-record example; genotypes are illustrative and not from a person",
    "##INFO=<ID=GENEINFO,Number=1,Type=String,Description=Gene symbol from the public record>",
    "##INFO=<ID=RECORD,Number=1,Type=String,Description=ClinVar accession from the public record>",
    "##FORMAT=<ID=GT,Number=1,Type=String,Description=Constructed genotype for software cross-linking only>",
    "#CHROM\tPOS\tID\tREF\tALT\tQUAL\tFILTER\tINFO\tFORMAT\tPARENT_A\tPARENT_B\tNEWBORN",
]
for index, row in enumerate(cftr):
    genotypes = ("0/1", "0/0", "0/1") if index == 0 else ("0/0", "0/1", "0/0")
    lines.append("\t".join([
        row["chromosome"], row["position_grch38"], ".", row["ref"], row["alt"], ".", ".",
        f"GENEINFO=CFTR;RECORD={row['accession']}", "GT", *genotypes,
    ]))
TRIO.write_text("\n".join(lines) + "\n")

# HPO disease-level metadata: retain only ORPHA rows for the public processed extract.
# OMIM-derived rows remain in the raw download and are withheld from the website extract.
hpo_path = RAW_DIR / "genes_to_phenotype.txt"
hpo_rows = []
with hpo_path.open() as handle:
    for row in csv.DictReader(handle, delimiter="\t"):
        if row["gene_symbol"] in {"CFTR", "PAH", "SMN1", "DMD"}:
            hpo_rows.append(row)
orpha_rows = [row for row in hpo_rows if row["disease_id"].startswith("ORPHA:")]
hpo_summary = {
    "source": "Human Phenotype Ontology genes_to_phenotype.txt",
    "sourceUrl": "https://github.com/obophenotype/human-phenotype-ontology/releases/download/v2026-09-01/genes_to_phenotype.txt",
    "release": "v2026-09-01",
    "releasePublished": "2026-09-03",
    "accessed": "2026-12-06",
    "licence": "HPO custom licence; attribution and release date required",
    "scope": "ORPHA disease-level annotations only. OMIM-derived rows are withheld from this processed public extract. These are not patient observations or variant-specific findings.",
    "rawRowsForFourGenes": len(hpo_rows),
    "publicOrphaRows": len(orpha_rows),
    "genes": {},
}
for gene in ["CFTR", "PAH", "SMN1", "DMD"]:
    selected = [row for row in orpha_rows if row["gene_symbol"] == gene]
    terms = sorted({(row["hpo_id"], row["hpo_name"]) for row in selected})
    hpo_summary["genes"][gene] = {
        "rows": len(selected),
        "uniqueTerms": len(terms),
        "frequencyNotSupplied": sum(row["frequency"] in {"", "-"} for row in selected),
        "terms": [{"id": term_id, "name": name} for term_id, name in terms],
    }
(ROOT / "public/data/hpo-four-gene-summary.json").write_text(json.dumps(hpo_summary, indent=2) + "\n")

raw_files = [
    hpo_path,
    RAW_DIR / "GRCh38.p14_assembly_report.txt",
    RAW_DIR / "clinvar-tab-delimited-README.txt",
    RAW_DIR / "hpo-annotation-format.md",
    RAW_DIR / "nhgri-human-reference.md",
    RAW_DIR / "phenotyping-study-PMC8432593.md",
]
manifest = {
    "generated": "2026-12-06",
    "policy": "Raw fetched snapshots are excluded from git and may be moved to temporary local storage after processing. Only attributed, processed public summaries are served by the website.",
    "rawSnapshotStorage": "Temporary local storage is not persistent; supply its directory as argument 1 when rebuilding. Raw snapshots are not served or committed.",
    "downloads": [
        {"name": "ClinVar four-gene processed CSV", "url": "https://ftp.ncbi.nlm.nih.gov/pub/clinvar/tab_delimited/variant_summary.txt.gz", "release": counts["release"], "accessed": counts["accessed"], "publicFile": "/data/clinvar_library.csv", "status": "processed and served"},
        {"name": "ClinVar exact-match index", "url": "https://ftp.ncbi.nlm.nih.gov/pub/clinvar/tab_delimited/variant_summary.txt.gz", "release": counts["release"], "accessed": counts["accessed"], "publicFile": "/data/clinvar_lookup.json", "sha256": sha256, "status": "processed and served"},
        {"name": "HPO gene-to-phenotype annotations", "url": hpo_summary["sourceUrl"], "release": hpo_summary["release"], "accessed": "2026-12-06", "publicFile": "/data/hpo-four-gene-summary.json", "status": "ORPHA-only processed summary served; OMIM rows withheld"},
        {"name": "GRCh38.p14 assembly report", "url": "https://ftp.ncbi.nlm.nih.gov/genomes/all/GCF/000/001/405/GCF_000001405.40_GRCh38.p14/GCF_000001405.40_GRCh38.p14_assembly_report.txt", "accessed": "2026-12-06", "status": "raw report saved locally; not served"},
        {"name": "GRCh38.p14 full reference FASTA", "url": "https://ftp.ncbi.nlm.nih.gov/genomes/all/GCF/000/001/405/GCF_000001405.40_GRCh38.p14/GCF_000001405.40_GRCh38.p14_genomic.fna.gz", "accessed": "2026-12-06", "status": "official external download linked; full raw genome not bundled"},
        {"name": "Phenotyping methods study", "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC8432593/", "publicationYear": "2021", "accessed": "2026-12-06", "licence": "CC BY 4.0", "status": "opened research snapshot saved locally; source link served"},
    ],
    "rawSnapshots": [{"path": f"raw/{path.name}", "bytes": path.stat().st_size, "sha256": hashlib.sha256(path.read_bytes()).hexdigest()} for path in raw_files],
    "notDownloaded": ["Kaggle datasets requiring an account or unverified terms", "Real-person whole-genome files", "Fable model weights: no specific genomics prediction model, weights, provider or licence verified"],
}
(ROOT / "public/data/open-data-manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
print(json.dumps({"records": len(rows), "indexBytes": len(encoded), "sha256": sha256, "trio": TRIO.name, "hpoOrphaRows": len(orpha_rows)}))
