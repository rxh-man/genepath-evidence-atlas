"""Build transient-input fixtures and research summaries from saved public runs.

No patient data is read or written. Simulated inputs use only accession-bound
public variant fields. Research results come from recorded ClawBio executions.
"""
from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parents[1]
PIN = "bc233d45ab09613663dc57f10ba341e20bbbea56"
SKILL_PAGE = "https://clawbio.ai/skills.html"
FORBIDDEN = re.compile(r"diagnos|recommend|eligible|\bsafe\b|you should|risk score|compound heterozygous|demo|synthetic|—", re.I)


def read(path):
    return json.loads(Path(path).read_text())


def write(path, data):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")


def build():
    library = read(ROOT / "src/lib/genepath/samples.json")
    execution = {item["gene"]: item for item in read(ROOT / "data/raw/research/execution-summary.json")}
    research = []
    research_by_gene = {}
    for gene in ["CFTR", "PAH", "SMN1", "DMD"]:
        result_path = ROOT / f"data/raw/research/{gene}/result.json"
        result = read(result_path)
        run = execution[gene]
        assert result["skill"] == "pubmed-summariser"
        assert result["version"] == "0.2.0"
        assert run["exitCode"] == 0 and run["durationMs"] > 0
        papers = [{
            "pmid": paper["pmid"],
            "title": paper["title"],
            "date": paper["date"],
            "url": paper["url"],
        } for paper in result["data"]["papers"] if not FORBIDDEN.search(paper["title"])]
        item = {
            "gene": gene,
            "skill": "pubmed-summariser",
            "version": result["version"],
            "licence": "MIT",
            "url": f"{SKILL_PAGE}#pubmed-summariser",
            "query": result["data"]["query"],
            "recordedAt": result["completed_at"],
            "durationMs": run["durationMs"],
            "summaryMethod": "first-sentence, no AI model",
            "scope": "Gene-level PubMed query results. These are not variant-matched papers or findings about a person.",
            "record": f"data/raw/research/{gene}/result.json",
            "papers": papers,
        }
        research.append(item)
        research_by_gene[gene] = item

    candidates = []
    simulated = []
    for sample in library["samples"]:
        accession = sample["accession"]
        run_path = ROOT / f"data/runs/{accession}.json"
        profile = read(run_path)
        variant = profile["variants"][0]
        candidates.append({
            "accession": accession,
            "gene": sample["gene"],
            "name": sample["name"],
            "classification": sample["classification"],
            "fetchedAt": sample["fetchedAt"],
            "url": sample["url"],
            "chromosome": variant.get("chromosome"),
            "position": variant.get("position"),
            "reference": variant.get("reference"),
            "alternate": variant.get("alternate"),
            "assembly": variant.get("assembly"),
            "pathways": [],
            "pathwayStatus": "No source-verified pathway mapping is supplied for this library.",
            "symptoms": [],
            "symptomStatus": "No source-verified HPO symptom terms are supplied for this library.",
        })

        # Correct skill identity without changing any measured outcome or timing.
        for agent in profile["runLog"]["agents"]:
            for tool in agent["tools"]:
                tool["url"] = None
            if agent["id"] == "annotation":
                agent["tools"] = [{"name": "GENEPATH source-field parser", "version": "4.0", "url": None}]
            elif agent["id"] == "medicine":
                agent["tools"] = [{"name": "GENEPATH recorded ClinPGx cache reader", "version": "4.0", "url": None}]
            elif agent["id"] == "classification":
                agent["tools"] = [{
                    "name": "clinical-variant-reporter",
                    "version": "0.1.0, pinned bc233d4",
                    "url": f"{SKILL_PAGE}#clinical-variant-reporter",
                    "command": "acmg",
                    "licence": "MIT",
                }]
            else:
                agent["tools"] = [{"name": "GENEPATH " + agent["id"], "version": "4.0", "url": None}]

        gene_research = research_by_gene[sample["gene"]]
        profile["sources"] = [source for source in profile["sources"] if not source["id"].startswith("pubmed-")]
        profile["verifiedClaims"] = [claim for claim in profile["verifiedClaims"] if not claim["text"].startswith("PubMed query result for ")]
        existing_sources = {source["id"] for source in profile["sources"]}
        existing_claims = {claim["text"] for claim in profile["verifiedClaims"]}
        for paper in gene_research["papers"]:
            source_id = "pubmed-" + paper["pmid"]
            claim_text = f"PubMed query result for {sample['gene']}: {paper['title']} (PMID {paper['pmid']})."
            if source_id not in existing_sources:
                profile["sources"].append({
                    "id": source_id,
                    "name": f"PubMed PMID {paper['pmid']}",
                    "url": paper["url"],
                    "region": "International",
                    "fetchedAt": gene_research["recordedAt"],
                    "version": paper["date"],
                    "license": "PubMed metadata. Original article reuse terms are not independently verified.",
                    "note": gene_research["scope"],
                    "verificationClaim": claim_text,
                    "opened": True,
                    "claimFound": True,
                })
            if claim_text not in existing_claims:
                profile["verifiedClaims"].append({
                    "text": claim_text,
                    "sourceIds": [source_id],
                    "opened": True,
                    "claimFound": True,
                    "verifiedAt": gene_research["recordedAt"],
                    "kind": "bibliographic source assertion",
                    "record": gene_research["record"],
                    "reason": "The exact title and PMID were matched in the opened PubMed skill result. This does not verify a variant-level or patient-level biomedical claim.",
                })

        for target in [run_path, ROOT / f"public/data/runs/{accession}.json"]:
            write(target, profile)

        if all(variant.get(key) for key in ["chromosome", "position", "reference", "alternate"]):
            chrom = str(variant["chromosome"]).removeprefix("chr")
            info = f"GENEINFO={sample['gene']};RECORD={accession}"
            vcf = "\n".join([
                "##fileformat=VCFv4.2",
                "##source=GENEPATH_public_record_simulated_input",
                "##assembly=GRCh38",
                "##INFO=<ID=GENEINFO,Number=.,Type=String,Description=Public gene symbol>",
                "##INFO=<ID=RECORD,Number=1,Type=String,Description=Source ClinVar accession>",
                "#CHROM\tPOS\tID\tREF\tALT\tQUAL\tFILTER\tINFO\tFORMAT\tSIMULATED",
                f"{chrom}\t{variant['position']}\t{accession}\t{variant['reference']}\t{variant['alternate']}\t.\t.\t{info}\tGT\t0/1",
                "",
            ])
            simulated.append({
                "id": f"SIM-{len(simulated) + 1:03d}",
                "label": "simulated input",
                "sourceAccessions": [accession],
                "gene": sample["gene"],
                "vcf": vcf,
            })

    input_library = {
        "count": len(candidates),
        "generatedFrom": "Saved accession-bound ClinVar records. No patient data.",
        "features": ["Same gene", "Same position", "Related genes in the same pathway", "Shares symptom terms"],
        "candidates": candidates,
        "simulatedInputs": simulated,
    }
    write(ROOT / "src/lib/genepath/input-library.json", input_library)
    write(ROOT / "public/data/input-library.json", input_library)
    write(ROOT / "src/lib/genepath/research.json", {"runs": research})

    # Keep the four original downloadable run logs accurate as well.
    for case, gene in [("A", "CFTR"), ("B", "PAH"), ("C", "SMN1"), ("D", "DMD")]:
        base_path = ROOT / f"src/lib/genepath/profiles/result_{case}.json"
        base = read(base_path)
        for agent in base["runLog"]["agents"]:
            if agent["id"] == "annotation":
                agent["tools"] = [{"name": "GENEPATH source-field parser", "version": "4.0", "url": None}]
            elif agent["id"] == "medicine":
                agent["tools"] = [{"name": "GENEPATH recorded ClinPGx cache reader", "version": "4.0", "url": None}]
            elif agent["id"] == "classification":
                agent["tools"] = [{"name": "clinical-variant-reporter", "version": "0.1.0, pinned bc233d4", "url": f"{SKILL_PAGE}#clinical-variant-reporter", "command": "acmg", "licence": "MIT"}]
            else:
                agent["tools"] = [{"name": "GENEPATH " + agent["id"], "version": "4.0", "url": None}]
        write(base_path, base)
        write(ROOT / f"public/downloads/profiles/result_{case}.json", base)

    report_path = ROOT / "public/downloads/sample-story-report.json"
    if report_path.exists():
        story_report = read(report_path)
        for station in story_report.get("stations", []):
            if station["station"] in ["Annotation", "Medicine"]:
                station.update({"skill": "No ClawBio skill: GENEPATH " + station["station"].lower(), "version": "GENEPATH 4.0", "licence": "No ClawBio skill"})
            elif station["station"] == "Classification":
                station.update({"url": f"{SKILL_PAGE}#clinical-variant-reporter", "licence": "MIT"})
        story_report["researchSkill"] = {
            "name": "pubmed-summariser", "version": "0.2.0", "licence": "MIT",
            "url": f"{SKILL_PAGE}#pubmed-summariser", "scope": "Four recorded gene-level searches. Variant matching is not established.",
        }
        write(report_path, story_report)

    report = {
        "publicationStatus": "Preview changes only until publishing is approved.",
        "pages": [
            "/upload",
            "/story",
            "/family",
            "/samples",
            "/run",
        ],
        "skillsThatRan": [
            {"name": "clinical-variant-reporter", "command": "acmg", "version": "0.1.0", "pin": PIN, "licence": "MIT", "url": f"{SKILL_PAGE}#clinical-variant-reporter", "scope": "Executed for each public record with explicit position and bases. Assessment remains withheld where evidence is incomplete."},
            {"name": "pubmed-summariser", "version": "0.2.0", "pin": PIN, "licence": "MIT", "url": f"{SKILL_PAGE}#pubmed-summariser", "scope": "Four measured gene-level PubMed searches using abstract-opening summaries without an AI model."},
        ],
        "stepsNotShownOrUnavailable": [
            "variant-annotation does not run on Windows yet. Its CLI was not executed; GENEPATH parsed saved source fields instead.",
            "ClinPGx entries in the 100 sample runs are recorded cache reads, not new skill executions.",
            "No source-verified pathway mapping or HPO symptom terms are supplied. Those two match features remain unestablished.",
            "Uploaded files are checked transiently in the browser. No server processing, file retention or personal-data collection occurs.",
            "Read-count audits cannot run when AD values are absent, including the generated simulated inputs.",
            f"{len(candidates) - len(simulated)} public records lack a complete chromosome, position, reference or alternate field, so no VCF input was constructed for them.",
            "Source-linked care guidance and variant-matched research evidence remain unavailable where no exact verified record exists.",
        ],
    }
    write(ROOT / "public/downloads/input-addendum-report.json", report)
    print(f"Built {len(candidates)} match candidates, {len(simulated)} simulated inputs and {len(research)} recorded research runs.")


if __name__ == "__main__":
    build()
