import { Link } from "@tanstack/react-router";
import { Printer, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProfile } from "./profile-context";
import { DISCLAIMER, ACCURACY } from "@/lib/genepath/addendum-rules";
import { cfQuestions } from "@/lib/genepath/cf-rules";
import charts from "@/lib/genepath/library-charts.json";

type Gene = keyof typeof charts.genes;
const COLORS = ["var(--chart-p)", "var(--chart-u)", "var(--chart-c)", "var(--chart-b)", "var(--chart-o)"];

function Legend() {
  return <div className="chart-legend">{charts.groups.map((g, i) => <span key={g}><i style={{ background: COLORS[i] }} />{g}</span>)}</div>;
}

export function ClassBars({ geneScopeNote = false }: { geneScopeNote?: boolean }) {
  const genes = Object.keys(charts.genes) as Gene[];
  return <figure className="chart"><figcaption>How the {genes.reduce((a, g) => a + Object.values(charts.genes[g].counts).reduce((x, y) => x + y, 0), 0).toLocaleString("en-US")}+ public records are classified, by gene</figcaption>
    <svg viewBox="0 0 600 190" role="img" aria-label="Stacked bars of ClinVar classifications per gene">
      {genes.map((g, row) => { const c = charts.genes[g].counts as Record<string, number>; const total = Object.values(c).reduce((a, b) => a + b, 0); let x = 70; return <g key={g}>
        <text x="0" y={row * 45 + 27} className="chart-label">{g}</text>
        {charts.groups.map((k, i) => { const w = ((c[k] ?? 0) / total) * 440; const el = <rect key={k} x={x} y={row * 45 + 10} width={w} height="26" fill={COLORS[i]}><title>{k}: {c[k] ?? 0}</title></rect>; x += w; return el; })}
        <text x="520" y={row * 45 + 27} className="chart-label">{total}</text></g>; })}
    </svg><Legend /><p className="data-note">Source: ClinVar variant_summary, release {charts.release}, GRCh38. Shares within each gene.</p>{geneScopeNote && <p className="data-note">These counts cover all ClinVar records for the four genes named in the event brief (CFTR, PAH, SMN1, DMD), not only cystic fibrosis.</p>}</figure>;
}

export function PositionPlot({ gene, position }: { gene: string; position?: number | null }) {
  const d = charts.genes[gene as Gene];
  if (!d) return null;
  const max = Math.max(1, ...d.bins.map((b) => Object.values(b as Record<string, number>).reduce((x, y) => x + y, 0)));
  const bw = 540 / d.bins.length;
  const mark = position && position >= d.start && position <= d.end ? 40 + ((position - d.start) / (d.end - d.start)) * 540 : null;
  return <figure className="chart"><figcaption>Where the {gene} records sit along the gene (chromosome {d.chromosome})</figcaption>
    <svg viewBox="0 0 600 220" role="img" aria-label={`Records along ${gene} by position`}>
      <line x1="40" y1="180" x2="580" y2="180" className="chart-axis" />
      {d.bins.map((b, i) => { let y = 180; return <g key={i}>{charts.groups.map((k, j) => { const n = (b as Record<string, number>)[k] ?? 0; const h = (n / max) * 160; y -= h; return n ? <rect key={k} x={40 + i * bw} y={y} width={bw - 1} height={h} fill={COLORS[j]}><title>{k}: {n}</title></rect> : null; })}</g>; })}
      {mark && <g><line x1={mark} x2={mark} y1="10" y2="180" className="chart-mark" /><text x={mark + 4} y="20" className="chart-label">This record</text></g>}
      <text x="40" y="200" className="chart-label">{d.start.toLocaleString()}</text><text x="580" y="200" textAnchor="end" className="chart-label">{d.end.toLocaleString()}</text>
    </svg><Legend /><p className="data-note">Each bar counts records in one stretch of the gene. Taller means more public reports there, not more harm.</p></figure>;
}

export function ReportTemplate() {
  const { profile: p, unlocked, approval } = useProfile();
  if (!p) return <div className="container page-content"><p className="data-note">Loading the selected public record.</p></div>;
  const v = p.variants[0];
  return <div className="container page-content">
    {!unlocked && <div className="notice no-print"><strong>Unreviewed public-record preview.</strong> The final PDF and care-team next steps await all four clinician review checks. <Button asChild variant="outline"><Link to="/clinician">Open the clinical review<ArrowRight /></Link></Button></div>}
    <div className="report-actions no-print"><Button disabled={!unlocked} onClick={() => window.print()}><Printer />Save as PDF</Button><span className="data-note">{unlocked ? 'Choose "Save as PDF" in the print window.' : "Final PDF available after review."}</span></div>
    <article className="report-sheet">
      <header className="report-head">
        <h1>GENEPATH PUBLIC RECORD REPORT</h1>
        <dl><div><dt>Record</dt><dd>{p.accession}</dd></div><div><dt>Gene</dt><dd>{p.gene}</dd></div><div><dt>Position</dt><dd>chr{v?.chromosome} {v?.position} ({v?.assembly})</dd></div><div><dt>Record date</dt><dd>{v?.fetchedAt ?? "pending"}</dd></div><div><dt>Reviewed</dt><dd>{unlocked ? `${approval?.reviewedAt?.slice(0, 10)} (four demonstration checks)` : "Not yet reviewed"}</dd></div><div><dt>Data</dt><dd>Public ClinVar, no patient data</dd></div></dl>
      </header>
      <div className="report-result"><span>What the record says</span><strong>{p.sourceClassification}</strong></div>
      <section><h2>About this record</h2><p>This report follows public record {p.accession} for a change in the {p.gene} gene. It is not a test result for a person, and it is not a clinical result.</p></section>
      <section><h2>What the public records show</h2><PositionPlot gene={p.gene} position={v?.position ?? null} /><ClassBars /></section>
      <section><h2>What is still unknown</h2><p>GENEPATH's own check is {p.outcome}. No personal genotype, symptoms or verified population frequency was used. {ACCURACY}</p></section>
      <section><h2>Next steps</h2>{unlocked ? <ul><li>Bring this report to the care team and ask what it means for your child.</li>{p.gene === "CFTR" && cfQuestions.slice(0, 3).map((q) => <li key={q.id}>{q.text}</li>)}</ul> : <p>Family guidance awaits clinician review of this accession.</p>}</section>
      <section><h2>More information</h2><p>ClinVar record: {p.clinvarUrl}</p><p>MedlinePlus Genetics: https://medlineplus.gov/genetics/</p></section>
      <footer className="report-foot">{DISCLAIMER}</footer>
    </article>
  </div>;
}
