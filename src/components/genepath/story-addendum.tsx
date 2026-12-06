import { useEffect, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { MessageCircle, X, FlaskConical, MapPin, Library, Stethoscope, BookHeart, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProfile } from "./profile-context";
import { routeQuestion, OWLS, type Knowledge, type AskResult } from "@/lib/genepath/addendum-rules";
import { suggestionsFor, libraryLine, CHAT_NOTE, HOME_STEPS } from "@/lib/genepath/story-rules";
import lib from "@/lib/genepath/library-count.json";
import samples from "@/lib/genepath/samples.json";
import inputs from "@/lib/genepath/input-library.json";

export function AskDrawer() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Knowledge[] | null>(null);
  const [q, setQ] = useState("");
  const [log, setLog] = useState<{ q: string; r: AskResult }[]>([]);
  useEffect(() => { if (open && !items) fetch("/data/cf_knowledge.json").then((r) => r.json()).then(setItems).catch(() => setItems([])); }, [open, items]);
  const ask = (t: string) => { if (!t.trim() || !items) return; const r = routeQuestion(t, items, "all", "all"); setLog((l) => [...l, { q: r.kind === "personal" ? "(hidden)" : t, r }]); setQ(""); };
  return <>
    {!open && <button type="button" className="ask-fab" onClick={() => setOpen(true)}><span className="talk-bubble" aria-hidden>Talk to me</span><MessageCircle className="size-4" />GENEPATH Conversational AI</button>}
    {open && <aside className="ask-drawer" aria-label="GENEPATH Conversational AI">
      <div className="ask-drawer-head"><strong>GENEPATH Conversational AI</strong><button type="button" aria-label="Close GENEPATH Conversational AI" onClick={() => setOpen(false)}><X className="size-4" /></button></div>
      <p className="data-note">{CHAT_NOTE} Answers are retrieved from verified sources; no text is generated.</p>
      <div className="ask-prebuilt">{suggestionsFor(path).map((t) => <Button key={t} size="sm" variant="outline" onClick={() => ask(t)}>{t}</Button>)}</div>
      <ol className="ask-log">{log.map((m, i) => <li key={i}><p className="ask-q">{m.q}</p><p>{m.r.text}</p>{m.r.items.map((it) => <a key={it.id} className="pill" href={it.source_url} target="_blank" rel="noreferrer">{it.source_name}, {it.source_year} · Verified</a>)}{m.r.question && <p className="ask-care"><strong>Ask your care team:</strong> {m.r.question}</p>}</li>)}</ol>
      <form className="ask-form" onSubmit={(e) => { e.preventDefault(); ask(q); }}><label htmlFor="ask-drawer-input" className="sr-only">Your question</label><input id="ask-drawer-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a general question" autoComplete="off" /><Button type="submit" disabled={!items}>Ask</Button></form>
    </aside>}
  </>;
}

const ICONS = [FlaskConical, MapPin, Library, Stethoscope, BookHeart];
function ReadingStrip() {
  const letters = "ATGGCAGGTCTTGGATTCAGT";
  const [i, setI] = useState(0);
  const ref = useRef(false);
  useEffect(() => { ref.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches; if (ref.current) return; const t = setInterval(() => setI((x) => (x + 3) % 21), 700); return () => clearInterval(t); }, []);
  return <div className="reading-strip" aria-hidden>{letters.split("").map((c, k) => <span key={k} className={`base base-${c} ${k >= i && k < i + 3 ? "on" : ""}`}>{c}</span>)}</div>;
}

export function HomeSteps() {
  return <section className="home-steps container">
    <h2>One story in five steps</h2>
    <ReadingStrip />
    <p className="data-note">A reading window moves along the letters, three at a time.</p>
    <ol>{HOME_STEPS.map(([t, d], k) => { const I = ICONS[k] ?? FlaskConical; return <li key={t}><span className="step-pic"><I /></span><span className="rank-number">0{k + 1}</span><strong>{t}</strong><p>{d}</p></li>; })}</ol>
    <p className="library-line">{libraryLine(lib.records)}</p>
    <p className="data-note">{lib.records} records, {lib.usable} usable for simulated samples. Excluded: {lib.excluded.map((e) => `${e.count} (${e.reason})`).join("; ")}. ClinVar release {lib.release}, accessed {lib.accessed}.</p>
    <DatasetCounts />
    <Link to="/cf" className="cf-home-card"><strong>Cystic fibrosis, first case</strong><span>Plain-language CF hub, tests, life stages and questions</span></Link>
  </section>;
}

export function DatasetCounts() {
  return <section className="care-section" aria-label="Public dataset counts">
    <h2>Different counts, different collections</h2>
    <ul>
      <li><strong>{lib.records.toLocaleString("en-US")} public records:</strong> the four-gene ClinVar GRCh38 snapshot, release {lib.release}. {lib.usable.toLocaleString("en-US")} have position and allele fields usable for simulated inputs; these are not all loaded into the picker.</li>
      <li><strong>{samples.samples.length} evidence stories:</strong> the original {inputs.candidates.length}-record subset plus the fixed first DMD record excluded by its review-star filter. Computed from saved ClinVar order, fetched {samples.fetchedAt}.</li>
      <li><strong>{inputs.simulatedInputs.length} picker inputs:</strong> the complete records in the original {inputs.candidates.length}-record matching subset. {inputs.candidates.length - inputs.simulatedInputs.length} lack required fields and are excluded. The additional DMD story is not in this matching subset.</li>
    </ul>
    <Button asChild variant="outline"><Link to="/evidence-data">See the public records and CSV<ArrowRight /></Link></Button>
  </section>;
}

export function HowThisHappened() {
  const { profile: p } = useProfile();
  if (!p) return null;
  const v = p.variants[0];
  const facts: [string, string, string][] = [
    ["Gene", p.gene, `ClinVar ${p.accession}, accessed ${v?.fetchedAt ?? p.createdAt}`],
    ["Record", p.accession, `ClinVar, accessed ${v?.fetchedAt ?? p.createdAt}`],
    ["Position", v ? `chromosome ${v.chromosome}, ${v.position} (${v.assembly})` : "not in the record", `ClinVar ${p.accession}`],
    ["What the record says", p.sourceClassification, `ClinVar ${p.accession}, accessed ${v?.fetchedAt ?? p.createdAt}`],
    ["Review status", p.reviewStatus, `ClinVar ${p.accession}`],
    ["GENEPATH check", p.outcome, `GENEPATH run ${p.runId}`],
  ];
  return <section className="how-happened" aria-labelledby="how-happened">
    <h2 id="how-happened">How this happened</h2>
    <ol className="how-people">
      <li><strong>The lab</strong><p>A lab reads the sample and writes a list of letters, as a lab report. Here the letters come from a public record, not a person.</p></li>
      <li><strong>The software</strong><p>It finds the gene and the position, then checks public records. Each step is an owl:</p><ul>{OWLS.map((o) => <li key={o.id}><b>{o.name}</b>: {o.role}</li>)}</ul></li>
      <li><strong>The clinician</strong><p>The clinician checks classification, the three separate medicine facts, family wording and readiness. All four review checks are required before the family explanation can be shared. The three animated gates are only a picture of the journey, not approval.</p></li>
      <li><strong>The family</strong><p>The family reads the story, asks questions and brings them to the care team. If something does not fit your child, tell the care team. They can check it again.</p></li>
    </ol>
    <h3>How this story was made</h3>
    <ul className="how-facts">{facts.map(([k, val, s]) => <li key={k}><b>{k}:</b> {val} <span className="data-note">({s})</span></li>)}</ul>
    <p>The words were written from these facts. Nothing was added that is not in a source.</p>
    <Link to="/evidence" className="data-note">See the evidence <ArrowRight className="inline size-3" /></Link>
  </section>;
}

export function RawLibraryFile() {
  return <div className="raw-library">
    <h3>See the full public data file</h3>
    <p>{lib.records} ClinVar records for CFTR, PAH, SMN1 and DMD (GRCh38), release {lib.release}, accessed {lib.accessed}.</p>
    <div className="hero-buttons"><Button asChild variant="outline"><a href="/data/clinvar_library.csv" download>Download the {lib.records} records (CSV)</a></Button><Button asChild variant="outline"><a href="https://ftp.ncbi.nlm.nih.gov/pub/clinvar/tab_delimited/variant_summary.txt.gz" target="_blank" rel="noreferrer">Original ClinVar raw file</a></Button></div>
    <p className="data-note">The CSV keeps the original fields for these four genes. The original file covers every gene and is very large. ClinVar is public domain (US NCBI).</p>
  </div>;
}

export function FamilyHelpful({ gene }: { gene: string }) {
  const [items, setItems] = useState<Knowledge[]>([]);
  useEffect(() => { if (gene === "CFTR") fetch("/data/cf_knowledge.json").then((r) => r.json()).then((k: Knowledge[]) => setItems(k.filter((i) => i.status === "Verified"))).catch(() => setItems([])); }, [gene]);
  const pick = (w: RegExp) => items.find((i) => w.test(i.text));
  const facts = [["What the gene does", pick(/provides instructions/)], ["What the condition is", pick(/inherited disease/)], ["Why breathing can be affected", pick(/clog the airways/)], ["Why digestion can be affected", pick(/digestive problems/)]] as const;
  return <section className="family-section family-helpful"><span className="rank-number">★</span><div>
    <h2>Helpful to know</h2>
    {gene === "CFTR" ? <ul>{facts.map(([t, f]) => f && <li key={t}><b>{t}:</b> {f.text} <a className="pill" href={f.source_url} target="_blank" rel="noreferrer">{f.source_name}, {f.source_year} · Verified</a></li>)}</ul> : <p>General facts for {gene} have not been verified yet, so none are shown.</p>}
    <h3>What you can do next</h3>
    <ol><li>Write down what is unclear, in your own words.</li><li>Bring this page and the question list to the care team.</li><li>Ask the care team what this record means for your child. It is not a clinical result.</li><li>Use the GENEPATH Conversational AI button for general questions with sources.</li></ol>
  </div></section>;
}
