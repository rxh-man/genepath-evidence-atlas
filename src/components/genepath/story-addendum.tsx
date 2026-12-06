import { useEffect, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { MessageCircle, X, FlaskConical, MapPin, Library, Stethoscope, BookHeart, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProfile } from "./profile-context";
import { routeQuestion, sourcedFact, type Knowledge, type AskResult } from "@/lib/genepath/addendum-rules";
import { suggestionsFor, CHAT_NOTE, HOME_STEPS } from "@/lib/genepath/story-rules";
import lib from "@/lib/genepath/library-count.json";
import { DATASET_BREAKDOWN, DATASET_HEADLINE } from "@/lib/genepath/cf-rules";
import { CLINIC_QUESTIONS } from "./family-help";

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
      <ol className="ask-log">{log.map((m, i) => <li key={i}><p className="ask-q">{m.q}</p><p>{m.r.text}</p>{m.r.items.map((it) => <a key={it.id} className="pill" href={it.source_url} target="_blank" rel="noreferrer">{it.source_name}, {it.source_year} · Verified</a>)}{m.r.closestSource && <a className="text-link" href={m.r.closestSource.source_url} target="_blank" rel="noreferrer">Closest source: {m.r.closestSource.source_name}</a>}{m.r.question && <p className="ask-care"><strong>Ask your care team:</strong> {m.r.question}</p>}</li>)}</ol>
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
    <DatasetCounts />
    <Link to="/cf" className="cf-home-card"><strong>Cystic fibrosis, first case</strong><span>Plain-language CF hub, tests, life stages and questions</span></Link>
  </section>;
}

export function DatasetCounts() {
  return <section className="dataset-counts" aria-label="Public dataset counts">
    <h2>{DATASET_HEADLINE}</h2>
    <p className="data-note">{DATASET_BREAKDOWN}</p>
    <Button asChild variant="outline"><Link to="/evidence-data">See the public records and CSV<ArrowRight /></Link></Button>
  </section>;
}

export function HowThisHappened({ compact = false }: { compact?: boolean }) {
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
    {compact ? <Link to="/run" className="text-link">How this was made<ArrowRight className="inline size-3" /></Link> : <>
    <h2 id="how-happened">How this happened</h2>
    <ol className="how-people">
      <li><strong>The lab</strong><p>A lab writes a list of genetic letters. In this example, that list comes from a public record, not a person.</p></li>
      <li><strong>The software</strong><p>It finds the gene and position, then compares the change with public records.</p></li>
      <li><strong>The clinician</strong><p>Before family sharing, a clinician must check the classification, three medicine facts, family wording and readiness. These four checks apply only to this public-record example.</p></li>
    </ol>
    <h3>How this story was made</h3>
    <ul className="how-facts">{facts.map(([k, val, s]) => <li key={k}><b>{k}:</b> {val} <span className="data-note">({s})</span></li>)}</ul>
    <p>The words were written from these facts. Nothing was added that is not in a source.</p></>}
    <section className="change-over-time"><h3>What can change over time</h3><p>ClinVar fetch date: {v?.fetchedAt ?? p.createdAt}. Records can be reclassified as submitters add or review evidence. <a className="text-link" href={p.clinvarUrl} target="_blank" rel="noreferrer">Check this record on ClinVar<ArrowRight className="inline size-3" /></a></p></section>
    <section className="clinic-question-card"><h3>Bring these three questions to the clinic</h3><ol>{CLINIC_QUESTIONS.map((question) => <li key={question}>{question}</li>)}</ol></section>
    <Link to="/evidence" className="data-note">See the evidence <ArrowRight className="inline size-3" /></Link>
  </section>;
}

export function RawLibraryFile() {
  return <div className="raw-library">
    <h3>See the full public data file</h3>
    <p>{lib.records.toLocaleString("en-US")}+ ClinVar records for CFTR, PAH, SMN1 and DMD (GRCh38), release {lib.release}, accessed {lib.accessed}.</p>
    <div className="hero-buttons"><Button asChild variant="outline"><a href="/data/clinvar_library.csv" download>Download the {lib.records.toLocaleString("en-US")}+ records (CSV)</a></Button><Button asChild variant="outline"><a href="https://ftp.ncbi.nlm.nih.gov/pub/clinvar/tab_delimited/variant_summary.txt.gz" target="_blank" rel="noreferrer">Original ClinVar raw file</a></Button></div>
    <p className="data-note">The CSV keeps the listed fields for these four genes. The original file covers every gene and is very large. NCBI's molecular-data policy applies, with its third-party-rights caveat; acknowledge ClinVar and retain source dates.</p>
  </div>;
}

export function LearnAboutCf() {
  const [facts, setFacts] = useState<Knowledge[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/data/cf_knowledge.json", { signal: controller.signal }).then((r) => r.json()).then((items: Knowledge[]) => {
      const first = [items.find((item) => item.topic === "condition" && sourcedFact(item)), items.find((item) => item.topic === "genetics" && sourcedFact(item))];
      setFacts(first.filter((item): item is Knowledge => Boolean(item)));
    }).catch(() => {});
    return () => controller.abort();
  }, []);
  return <details className="care-section cf-topic"><summary>Learn about CF</summary>
    <ul>{facts.map((fact) => <li key={fact.id}><p>{fact.text}</p><a className="text-link" href={fact.source_url} target="_blank" rel="noreferrer">{fact.source_name}, {fact.source_year}</a></li>)}</ul>
    <Button asChild variant="outline"><Link to="/cf">Open CF learning topics<ArrowRight /></Link></Button>
  </details>;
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
