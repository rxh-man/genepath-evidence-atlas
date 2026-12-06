import { useEffect, useState } from "react";
import { ArrowUpRight, CheckCircle2, Database, Download, Link2, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FactButton } from "./evidence-drawer";
import { carrierNewbornLinks, compareVariants, comparisonCsv, type ClinVarLookup, type VariantComparison } from "@/lib/genepath/clinvar-comparison";
import type { ParsedInput } from "@/lib/genepath/input-matching";

const phases = ["Read every VCF row", "Check all 18,900 saved ClinVar records", "Prepare exact coordinate-and-allele matches"];

function downloadCsv(comparisons: VariantComparison[]) {
  const blob = new Blob([comparisonCsv(comparisons)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "genepath-exact-clinvar-comparison.csv";
  anchor.click();
  URL.revokeObjectURL(url);
}

function alleleText(count: number | null) {
  if (count === null) return "Genotype not available";
  if (count === 0) return "No alternate allele in this row";
  if (count === 1) return "One alternate allele in this row";
  return `${count} alternate alleles in this row`;
}

export function CarrierNewbornCrossLink({ parsed }: { parsed: ParsedInput }) {
  const links = carrierNewbornLinks(parsed);
  return <section className="care-section genome-comparison" aria-labelledby="carrier-crosslink-title">
    <div className="eyebrow"><Link2 className="size-4" />Carrier and newborn inputs</div>
    <h2 id="carrier-crosslink-title">Cross-link the same exact variant across three report columns.</h2>
    <p>This software comparison can connect a carrier-report column and a newborn-report column when the genome assembly, coordinate and both alleles agree. It does not establish biological relationships, phase or a clinical conclusion.</p>
    <Button asChild variant="outline"><a href="/data/constructed-carrier-newborn.vcf" download><Download />Download the constructed three-sample VCF</a></Button>
    {!links.length ? <p className="notice">The current input has fewer than three sample columns. Use the constructed example above to try the cross-link. Its genotypes are illustrative and come from no person.</p> : <>
      <p className="data-note">Columns: {parsed.sampleNames.slice(0, 3).join(" · ")}. Every row below is processed; unphased “/” and phased “|” notation are both treated only as allele counts.</p>
      <div className="table-wrap"><table className="skills-table"><thead><tr><th>Input row</th><th>Exact variant</th><th>{parsed.sampleNames[0] ?? "Parent A"}</th><th>{parsed.sampleNames[1] ?? "Parent B"}</th><th>{parsed.sampleNames[2] ?? "Newborn"}</th><th>Cross-link</th></tr></thead><tbody>
        {links.map((link) => <tr key={link.index}><td>{link.index + 1}</td><td>chr{link.variant.chromosome}:{link.variant.position} {link.variant.reference}→{link.variant.alternate}<br /><span className="data-note">{link.variant.sourceAccession ?? "No accession supplied"}</span></td><td>{alleleText(link.parentA)}</td><td>{alleleText(link.parentB)}</td><td>{alleleText(link.newborn)}</td><td>{[link.parentA, link.parentB].some((count) => (count ?? 0) > 0) && (link.newborn ?? 0) > 0 ? "Same row has an alternate allele in a carrier column and the newborn column" : "No shared alternate allele in this row"}</td></tr>)}
      </tbody></table></div>
    </>}
  </section>;
}

export function GenomeComparison({ parsed }: { parsed: ParsedInput }) {
  const [lookup, setLookup] = useState<ClinVarLookup | null>(null);
  const [comparisons, setComparisons] = useState<VariantComparison[]>([]);
  const [phase, setPhase] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLookup(null); setComparisons([]); setError(null); setPhase(0);
    const frame = requestAnimationFrame(() => {
      setPhase(1);
      fetch("/data/clinvar_lookup.json", { signal: controller.signal })
        .then(async (response) => {
          if (!response.ok) throw new Error(`The saved ClinVar index could not be loaded (${response.status}).`);
          return await response.json() as ClinVarLookup;
        })
        .then((data) => {
          if (controller.signal.aborted) return;
          setLookup(data); setPhase(2);
          const result = compareVariants(parsed.variants, data.records);
          setComparisons(result); setPhase(3);
        })
        .catch((cause: unknown) => {
          if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "The saved ClinVar comparison could not run.");
        });
    });
    return () => { cancelAnimationFrame(frame); controller.abort(); };
  }, [parsed]);

  const matchedRows = comparisons.filter((comparison) => comparison.exactMatches.length > 0).length;
  const exactRecords = comparisons.reduce((sum, comparison) => sum + comparison.exactMatches.length, 0);
  return <section className="care-section genome-comparison" aria-labelledby="genome-comparison-title">
    <div className="eyebrow"><Database className="size-4" />Complete saved-snapshot comparison</div>
    <h2 id="genome-comparison-title">Every input row, checked against all 18,900 saved records.</h2>
    <p>The software checks the genome assembly, chromosome, position, reference allele and alternate allele. It searches the saved CFTR, PAH, SMN1 and DMD snapshot, not every ClinVar gene and not every rare-disease genome.</p>
    <div className="fable-scan-label"><span className="database-pulse" aria-hidden="true" /><strong>Fable-style sample scan</strong><span>Illustrative animation · no Fable model executed</span></div>
    <div className="comparison-progress" aria-live="polite">
      {phases.map((label, index) => <div key={label} className={phase > index ? "is-complete" : phase === index ? "is-active" : ""}>
        {phase > index ? <CheckCircle2 /> : phase === index ? <LoaderCircle className="comparison-spinner" /> : <span className="comparison-step">{index + 1}</span>}
        <span>{label}</span>
      </div>)}
    </div>
    <div className="notice"><strong>What actually runs:</strong> deterministic exact-match retrieval checks every input row in this browser. The Fable-style scan is an illustrative animation only; no Fable model, machine-learning classification or online scraping has run.</div>
    {error && <p className="notice warning" role="alert">{error}</p>}
    {lookup && comparisons.length > 0 && <>
      <div className="validation-grid"><div><strong>{parsed.variantCount}</strong><span>VCF rows checked</span></div><div><strong>{lookup.records.length.toLocaleString("en-US")}</strong><span>saved records searched per row</span></div><div><strong>{matchedRows}</strong><span>input rows with an exact match</span></div><div><strong>{exactRecords}</strong><span>exact record matches</span></div></div>
      <p className="data-note">ClinVar release {lookup.release}; saved {lookup.accessed}; {lookup.assembly}. Matching and CSV export happen locally. No online record is scraped during this run.</p>
      <Button onClick={() => downloadCsv(comparisons)}><Download />Export all comparison results (CSV)</Button>
      <div className="table-wrap"><table className="skills-table"><thead><tr><th>Input row and sequence notation</th><th>Exact ClinVar match</th><th>Source classification</th></tr></thead><tbody>
        {comparisons.slice(0, 20).map((comparison) => <tr key={comparison.inputIndex}><td><strong>Row {comparison.inputIndex + 1}: {comparison.variant.reference}→{comparison.variant.alternate}</strong><br />chr{comparison.variant.chromosome}:{comparison.variant.position}<p>{comparison.explanation}</p></td><td>{comparison.exactMatches.length ? comparison.exactMatches.slice(0, 3).map((match) => <div key={match.accession}><a className="text-link" href={`https://www.ncbi.nlm.nih.gov/clinvar/variation/${match.accession.replace(/^VCV0*/, "").replace(/\..*$/, "")}/`} target="_blank" rel="noreferrer">{match.accession}<ArrowUpRight className="size-3" /></a><p>{match.name}</p>{comparison.exactMatches.length > 3 && <span className="data-note">Additional exact records are included in the CSV.</span>}</div>) : <FactButton text={`No exact coordinate-and-allele match was found for input row ${comparison.inputIndex + 1} in the saved four-gene ClinVar snapshot.`} record="Computed in browser memory from public/data/clinvar_lookup.json" />}{!comparison.exactMatches.length && comparison.variant.assembly !== "GRCh38" && <p className="data-note">Exact matching requires a declared GRCh38 assembly; this row declares {comparison.variant.assembly ?? "no assembly"}.</p>}{!comparison.exactMatches.length && comparison.sameCoordinateDifferentAllele > 0 && <p className="data-note">A record exists at this coordinate with a different allele; it is not counted as exact.</p>}</td><td>{comparison.exactMatches.length ? comparison.exactMatches.slice(0, 3).map((match) => <p key={match.accession}>{match.classification}<br /><span className="data-note">{match.review_status}</span></p>) : "No source classification attached"}</td></tr>)}
      </tbody></table></div>
      {comparisons.length > 20 && <p className="data-note">The first 20 input rows are shown here. The CSV contains all {comparisons.length}.</p>}
    </>}
    <CarrierNewbornCrossLink parsed={parsed} />
  </section>;
}
