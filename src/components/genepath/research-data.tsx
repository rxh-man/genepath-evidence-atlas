import { ArrowUpRight, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FactButton } from "./evidence-drawer";
import fieldReport from "../../../public/data/field-completeness.json";
import hpo from "../../../public/data/hpo-four-gene-summary.json";

export function ResearchDataPanel() {
  return <section className="research-data-panel" aria-labelledby="research-data-title">
    <div className="eyebrow">Open research and data boundaries</div>
    <h2 id="research-data-title">What the downloaded data can and cannot support.</h2>
    <div className="hero-buttons"><Button asChild variant="outline"><a href="/data/open-data-manifest.json" download><Download />Open-data manifest and hashes</a></Button><Button asChild variant="outline"><a href="/data/hpo-four-gene-summary.json" download><Download />Processed HPO summary</a></Button></div>

    <section className="care-section ancestry-report"><h3>Ancestry and nationality in this sample data</h3>
      <div className="validation-grid"><div><strong>Not available</strong><span>ancestry percentages</span></div><div><strong>Not available</strong><span>nationality percentages</span></div><div><strong>{fieldReport.records.toLocaleString("en-US")}</strong><span>records audited for fields</span></div></div>
      <p>{fieldReport.ancestry.reason} Zero supplied fields does not mean zero percent of any population.</p>
      <p><strong>No claim of freedom from ancestry bias is made.</strong> A separate, representative and permitted dataset would be needed before reporting population coverage.</p>
      <a className="text-link" href="/data/field-completeness.json" download>Download the field-completeness report<Download className="size-3" /></a>
      <a className="text-link" href="https://ftp.ncbi.nlm.nih.gov/pub/clinvar/tab_delimited/README" target="_blank" rel="noreferrer">ClinVar TSV field definitions<ArrowUpRight className="size-3" /></a>
    </section>

    <section className="care-section"><h3>Why phenotype data is the hard part</h3>
      <p>A 2021 peer-reviewed study reports “idiosyncrasies and variation in the structure and content of different EHR systems and notes from health care providers.” It also describes manual machine-readable encoding as laborious and subject to observer bias.</p>
      <p>In its 12 prospectively evaluated cases, filtered NLP-extracted HPO terms were a sufficient replacement for manual extraction in 11 cases (92%); filtering improved the correct gene's rank in 9 cases (75%). These are study-specific results, not GENEPATH performance.</p>
      <a className="text-link" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8432593/" target="_blank" rel="noreferrer">Parikh and colleagues, 2021 · CC BY 4.0<ArrowUpRight className="size-3" /></a>
      <p>HPO's annotation guide states: “The file contains 12 tab-separated fields, some of which can be left empty.” Its separate NOT qualifier is not the same as an empty field; GENEPATH keeps missing, explicitly absent and not yet assessed separate.</p>
      <a className="text-link" href="https://obophenotype.github.io/human-phenotype-ontology/annotations/phenotype_hpoa/" target="_blank" rel="noreferrer">HPO annotation format<ArrowUpRight className="size-3" /></a>
    </section>

    <section className="care-section"><h3>Downloaded HPO disease-level annotations</h3>
      <p>Release {hpo.release}, published {hpo.releasePublished}, accessed {hpo.accessed}. Only ORPHA rows are included in this processed public extract; OMIM-derived rows are withheld. These terms characterize diseases, not a particular newborn or variant.</p>
      <div className="research-gene-grid">{Object.entries(hpo.genes).map(([gene, data]) => <details key={gene}><summary>{gene}: <FactButton text={`${data.uniqueTerms} unique ORPHA-linked HPO terms for ${gene} in the saved ${hpo.release} processed extract.`} record="public/data/hpo-four-gene-summary.json" /> </summary><p>{data.rows} rows; frequency not supplied in {data.frequencyNotSupplied} rows.</p><ul>{data.terms.map((term) => <li key={term.id}><span className="font-mono">{term.id}</span> {term.name}</li>)}</ul></details>)}</div>
      <p className="data-note">This service uses the Human Phenotype Ontology ({hpo.release}). Find out more at <a className="text-link" href="https://hpo.jax.org/" target="_blank" rel="noreferrer">human-phenotype-ontology.org</a>. Ontology content and relationships are not modified.</p>
    </section>

    <section className="care-section"><h3>Whole-genome input and reference data</h3>
      <p>NHGRI states: “The genome reference sequence provides a general framework and is not the DNA sequence of a single person.” The official GRCh38 assembly report is saved in the raw research snapshot.</p>
      <p>The current browser checker processes every supplied VCF row, up to 1,000 rows and 2 MB. It does not process a complete raw whole-genome file, aligned reads or FASTQ data. No real person's genome is requested or bundled.</p>
      <a className="text-link" href="https://ftp.ncbi.nlm.nih.gov/genomes/all/GCF/000/001/405/GCF_000001405.40_GRCh38.p14/GCF_000001405.40_GRCh38.p14_genomic.fna.gz" target="_blank" rel="noreferrer">Official GRCh38.p14 full reference FASTA<ArrowUpRight className="size-3" /></a>
      <a className="text-link" href="https://www.genome.gov/genetics-glossary/Human-Genome-Reference-Sequence" target="_blank" rel="noreferrer">NHGRI reference-sequence explanation<ArrowUpRight className="size-3" /></a>
    </section>

    <section className="care-section"><h3>Carrier testing can cross-link here, with limits</h3>
      <p>The working three-sample VCF comparison links exact alleles across two carrier-report columns and one newborn-report column. It can show shared input alleles; it cannot confirm biological relationships, phase, copy number or a clinical result. DMD and SMN1 need additional inheritance and copy-number handling that this prototype does not perform.</p>
      <a className="text-link" href="/data/constructed-carrier-newborn.vcf" download>Download the constructed carrier-newborn input<Download className="size-3" /></a>
      <a className="text-link" href="https://www.nature.com/articles/s41436-021-01203-z" target="_blank" rel="noreferrer">ACMG carrier-screening practice resource<ArrowUpRight className="size-3" /></a>
    </section>

    <section className="care-section"><h3>Fable model status</h3>
      <p>No specific genomics prediction model, model weights, provider or redistribution licence has been verified. The upload page therefore labels its Fable-style scan as an illustrative animation. The real calculation is deterministic exact-match retrieval; no ML model has run.</p>
    </section>
  </section>;
}
