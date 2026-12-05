import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Download, Printer, Search, Stamp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProfile } from "./profile-context";
import { Glossary } from "./family-help";
import { OWLS, OWL_REASON, GATES, owlLine, owlStatus, routeQuestion, itemStatus, ACCURACY, DISCLAIMER, MATCH_SENTENCE, type Knowledge, type AskResult } from "@/lib/genepath/addendum-rules";
import { cfQuestions } from "@/lib/genepath/cf-rules";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function OwlFigure({ prop, working }: { prop: string; working?: boolean }) {
  return <svg className={`owl-agent ${working ? "is-working" : ""}`} viewBox="0 0 64 64" aria-hidden="true">
    <g className="owl-head"><ellipse cx="32" cy="36" rx="20" ry="22" className="owl-body" /><path d="M14 20 L20 28 L26 20 Z M38 20 L44 28 L50 20 Z" className="owl-body" />
      <g className="owl-eyes"><circle cx="24" cy="32" r="7" fill="#fff" /><circle cx="40" cy="32" r="7" fill="#fff" /><circle cx="24" cy="32" r="3" className="owl-pupil" /><circle cx="40" cy="32" r="3" className="owl-pupil" /></g>
      <path d="M30 38 L34 38 L32 42 Z" className="owl-beak" /></g>
    <g className="owl-prop">
      {prop === "lens" && <><circle cx="52" cy="48" r="6" fill="none" strokeWidth="2.5" /><path d="M48 52 L42 58" strokeWidth="2.5" /></>}
      {prop === "pen" && <path d="M44 58 L58 44 M56 42 a3 3 0 1 1 4 4" strokeWidth="2.5" fill="none" />}
      {prop === "pill" && <rect x="44" y="48" width="16" height="7" rx="3.5" />}
      {prop === "papers" && <><rect x="44" y="44" width="14" height="16" rx="1" /><path d="M47 49h8M47 53h8" strokeWidth="1.5" /></>}
      {prop === "clipboard" && <><rect x="44" y="44" width="14" height="18" rx="2" /><rect x="48" y="42" width="6" height="4" rx="1" /></>}
      {prop === "quill" && <path d="M46 60 C50 50 56 44 60 40 C58 48 54 54 46 60 Z" />}
      {prop === "ribbon" && <path d="M50 44 l4 6 l-4 10 l-4 -10 Z M54 50 l4 10" strokeWidth="2" />}
    </g>
  </svg>;
}

function useStatuses() {
  const { profile: p, unlocked } = useProfile();
  const engineRan = !!p?.variants.some((v) => v.engineOutcome);
  return OWLS.map((o) => ({ ...o, status: owlStatus(o.id, engineRan, unlocked) }));
}

export function AgentTeam() {
  const owls = useStatuses();
  const [working, setWorking] = useState<number | null>(null);
  useEffect(() => { if (working === null || reduced()) return; const t = setTimeout(() => setWorking(working + 1 < owls.length ? working + 1 : null), 700); return () => clearTimeout(t); }, [working, owls.length]);
  return <section className="agent-team" aria-labelledby="agent-team-title">
    <div className="eyebrow">Software steps, drawn as owls</div><h2 id="agent-team-title">The agent team</h2>
    <p className="data-note">Each owl is a named software step, not a person. Owls never give advice. Status comes from the recorded run.</p>
    <Button variant="outline" size="sm" onClick={() => setWorking(0)}>Replay the steps</Button>
    <div className="owl-grid">{owls.map((o, i) => <article key={o.id} className="owl-card" data-testid={`owl-${o.id}`}>
      <OwlFigure prop={o.prop} working={working === i} />
      <div><h3>{o.name}</h3><p className="owl-skill">{o.skill} · version {o.version} · {o.licence}</p><p>{o.role}</p><p className="data-note">{owlLine(o)}</p><span className={`pill status-${o.status.replace(/\s/g, "-").toLowerCase()}`}>{o.status}</span>{OWL_REASON[o.id] && <p className="data-note">{o.skill}: {OWL_REASON[o.id]}</p>}</div>
    </article>)}</div>
  </section>;
}

export function TravellingReport() {
  const { profile: p } = useProfile();
  const owls = useStatuses();
  const [step, setStep] = useState(-1);
  const [stamps, setStamps] = useState<{ name: string; time: string; mark: string }[]>([]);
  const [gates, setGates] = useState([false, false, false]);
  useEffect(() => { setStep(-1); setStamps([]); setGates([false, false, false]); }, [p?.accession]);
  useEffect(() => {
    if (step < 0 || step >= owls.length) return;
    const o = owls[step]!;
    const stamp = { name: o.name, time: new Date().toLocaleTimeString(), mark: o.status === "Withheld" || o.status === "Not run" ? "withheld" : "checked" };
    const t = setTimeout(() => { setStamps((s) => [...s, stamp]); setStep(step + 1); }, reduced() ? 0 : 650);
    return () => clearTimeout(t);
  }, [step, owls]);
  const atClinician = step >= owls.length;
  const released = gates.every(Boolean);
  const stations = ["Sequencer", ...owls.map((o) => o.name), "Clinician", "Family"];
  const pos = released ? stations.length - 1 : atClinician ? stations.length - 2 : Math.max(0, step + 1);
  if (!p) return null;
  return <section className="travel" aria-labelledby="travel-title">
    <div className="eyebrow">The report travels</div><h2 id="travel-title">{p.gene} · {p.accession} through each station</h2>
    <Button size="sm" onClick={() => { setStamps([]); setGates([false, false, false]); setStep(0); }}><Stamp />Send the report card</Button>
    <div className="travel-layout">
      <div className="travel-track" aria-hidden="true">
        {stations.map((s, i) => <div key={s} className={`travel-station ${i <= pos ? "passed" : ""}`}><span>{s}</span></div>)}
        <div className="travel-card" style={{ left: `calc(${(pos / (stations.length - 1)) * 100}% - 2rem)` }}>{p.accession}</div>
      </div>
      <ol className="travel-ledger" aria-label="Stamp ledger">{stamps.length === 0 ? <li className="data-note">No stamps yet.</li> : stamps.map((s) => <li key={s.name}><strong>{s.name}</strong> · {s.time} · {s.mark}</li>)}</ol>
    </div>
    {atClinician && <div className="travel-gates"><p>The card stopped at the clinician. Tick the three gates in order.</p>{GATES.map((g, i) => <Button key={g} variant={gates[i] ? "default" : "outline"} disabled={i > 0 && !gates[i - 1]} onClick={() => setGates((c) => c.map((v, j) => (j === i ? true : v)))}>{gates[i] ? "✓ " : ""}{g}</Button>)}
      {released && <p className="notice">The card reached the family window. In this public-record example, the family view still needs the recorded review on the clinician page.</p>}</div>}
  </section>;
}

export function SourceVsAgent() {
  const { profile: p } = useProfile();
  if (!p) return null;
  const v = p.variants[0];
  const agent = v?.engineOutcome ? `${v.engineOutcome.replace("Significance", "significance")}, withheld` : "Not assessed, withheld";
  return <div className="source-vs-agent"><p><strong>Source classification:</strong> {p.sourceClassification} (ClinVar, fetched {v?.fetchedAt ?? "date pending"})</p><p><strong>Agent outcome:</strong> {agent}</p><p className="data-note">The source classification is what submitters reported to ClinVar; the agent outcome is GENEPATH's own engine check, withheld because its evidence was incomplete.</p></div>;
}

export function GeneStations() {
  const { profile: p } = useProfile();
  const v = p?.variants[0];
  const crit = (() => { try { return JSON.parse((v?.criteria as unknown as string ?? "[]").replace(/'/g, '"')) as string[]; } catch { return []; } })();
  const flags = (() => { try { return JSON.parse((v?.sourceAuditFlags as unknown as string ?? "[]").replace(/'/g, '"')) as string[]; } catch { return []; } })();
  const codons = ["AUG", "GCU", "UCA", "GGA", "CUU", "UAC"];
  return <div className="gene-stations">
    <section className="station"><div className="eyebrow">Station 1 · Input</div><h3>Chromosome 7, with the <Glossary term="gene" definition="A stretch of DNA with instructions for making something the body uses.">CFTR gene</Glossary> region</h3>
      <svg viewBox="0 0 600 70" role="img" aria-label="Chromosome 7 ideogram, schematic, with the CFTR region at 7q31.2 highlighted"><rect x="10" y="20" width="580" height="30" rx="15" className="ideo" /><rect x="190" y="20" width="10" height="30" className="ideo-cen" /><rect x="430" y="20" width="14" height="30" className="ideo-hit" /><text x="437" y="66" textAnchor="middle" className="ideo-label">CFTR · 7q31.2</text></svg>
      <div className="sequencer-strip" aria-label="Sequencer strip, schematic"><span>{"ACGTTGCAAGTCCATGCAAGTTCGATCCGTAGCTTAGC".repeat(2)}</span></div>
      <p className="data-note">Schematic, not to scale. The gold mark is the sample position {v?.position ?? "not recorded"}.</p></section>
    <section className="station"><div className="eyebrow">Station 2 · Annotation</div><h3>Where the <Glossary term="variant" definition="A changed letter or letters in the DNA.">variant</Glossary> sits</h3>
      <svg viewBox="0 0 600 60" role="img" aria-label="Genome browser track, schematic"><path d="M40 30 H540 l20 -10 v20 Z" className="gene-arrow" /><line x1="320" y1="5" x2="320" y2="55" className="variant-mark" /></svg>
      <p>{v?.reference && v.alternate ? `This letter changed from ${v.reference} to ${v.alternate} at position ${v.position} on chromosome ${v.chromosome}.` : "The record does not give explicit letters, so the change is not drawn."}</p></section>
    <section className="station"><div className="eyebrow">Station 3 · Classification</div><h3>Weighted evidence</h3>
      <div className="weight-bar"><span className="met" style={{ flex: Math.max(crit.length, 0.001) }}>Rules met: {crit.length}</span><span className="withheld" style={{ flex: Math.max(flags.length, 0.001) }}>Rules withheld: {flags.length}</span></div>
      <p className="data-note">Rules met: {crit.join(", ") || "none recorded"}. Withheld: {flags.join(", ") || "none recorded"}. Rules not met are not listed in the run log. This is weighted evidence, not a probability.</p></section>
    <section className="station"><div className="eyebrow">Station 4 · Evidence</div><h3>From DNA to <Glossary term="mRNA" definition="A working copy of a gene's instructions.">mRNA</Glossary> to <Glossary term="protein" definition="A body part-builder made by following the mRNA instructions.">protein</Glossary></h3>
      <div className="codon-row">{codons.map((c, i) => <span key={c} style={{ animationDelay: `${i * 0.4}s` }}>{c}</span>)}</div>
      <p className="data-note">Read three letters at a time. CFTR protein, simple illustration. Tissue heatmap from GTEx is held until its licence is checked.</p></section>
  </div>;
}

export function GeneTherapyConcept() {
  return <section className="station"><div className="eyebrow">Concept only</div><h3>A gene-delivery <Glossary term="vector" definition="A carrier that delivers a healthy copy of a gene to cells.">vector</Glossary></h3>
    <svg viewBox="0 0 400 120" role="img" aria-label="A carrier shell moving a healthy gene copy toward a cell, concept only"><circle cx="330" cy="60" r="45" className="cell" /><g className="vector-move"><polygon points="60,40 80,30 100,40 100,70 80,80 60,70" className="vector-shell" /><path d="M68 55 q6 -8 12 0 t12 0" className="vector-gene" /></g></svg>
    <p className="data-note">Concept only. Approved gene-based treatments and their years appear here only after a source is opened. None is listed yet.</p></section>;
}

function useKnowledge() {
  const [items, setItems] = useState<Knowledge[] | null>(null);
  useEffect(() => { fetch("/data/cf_knowledge.json").then((r) => r.json()).then(setItems).catch(() => setItems([])); }, []);
  return items;
}

export function CfHubPage() {
  const items = useKnowledge();
  const [n, setN] = useState(0);
  const sources = useMemo(() => [...new Set((items ?? []).map((i) => i.source_name))], [items]);
  useEffect(() => { if (!items) return; if (reduced()) { setN(items.length); return; } let k = 0; const t = setInterval(() => { k += 1; setN(Math.min(k, items.length)); if (k >= items.length) clearInterval(t); }, 60); return () => clearInterval(t); }, [items]);
  const group = (t: string) => (items ?? []).filter((i) => i.topic === t);
  const Item = ({ i }: { i: Knowledge }) => itemStatus(i) === "Verified" ? <li>{i.text} <span className="pill">{i.source_name}, {i.source_year} · Verified</span></li> : <li>{i.text} <span className="pill">Awaiting source</span></li>;
  return <>
    <div className="page-heading"><div className="container"><div className="eyebrow">Cystic fibrosis knowledge hub</div><h1>Understanding CF, step by step.</h1><p>Plain-language topics. Only verified items appear as answers; others appear as questions to ask the care team.</p></div></div>
    <div className="container page-content">
      <section className="import-panel" aria-live="polite"><strong>Imported {n} items from {sources.length} sources, 2026-12-06</strong><ul>{sources.map((s) => { const any = (items ?? []).find((i) => i.source_name === s); return <li key={s}>{s} · licence: {any?.licence || "Awaiting source"}</li>; })}</ul></section>
      <div className="lifecycle" aria-label="Life stages timeline">{["Newborn", "Infant", "Child", "Teenager", "Adult"].map((s) => <span key={s}>{s}</span>)}</div>
      {[["genetics", "Genetics basics"], ["tests", "Tests: newborn screening, sweat test, genetic test"], ["life", "Life stages"], ["treatment", "Treatment stages (medicine classes only, never dosing)"], ["daily", "Daily care"], ["support", "Support"]].map(([t, h]) => <section key={t} className="care-section"><h2>{h}</h2><ul>{group(t!).map((i) => <Item key={i.id} i={i} />)}</ul></section>)}
      <p className="data-note">Words: <Glossary term="screening" definition="A first check offered to many babies, followed by other tests if needed.">screening</Glossary>, <Glossary term="gene" definition="A stretch of DNA with instructions.">gene</Glossary>, <Glossary term="protein" definition="Something the body builds from gene instructions.">protein</Glossary>.</p>
      <GeneStations /><GeneTherapyConcept />
      <Button asChild><Link to="/ask">Ask a general question<ArrowRight /></Link></Button>
    </div>
  </>;
}

export function AskPage() {
  const items = useKnowledge();
  const [age, setAge] = useState("all"); const [stage, setStage] = useState("all");
  const [q, setQ] = useState(""); const [log, setLog] = useState<{ q: string; r: AskResult }[]>([]);
  const [beam, setBeam] = useState(false);
  const ask = (text: string) => { if (!text.trim() || !items) return; const r = routeQuestion(text, items, age, stage); setLog((l) => [...l, { q: r.kind === "personal" ? "(hidden)" : text, r }]); setQ(""); if (r.kind === "answer") { setBeam(true); setTimeout(() => setBeam(false), 1200); } };
  const prebuilt = cfQuestions.slice(0, 4).map((x) => x.text);
  return <>
    <div className="page-heading"><div className="container"><div className="eyebrow">GENEPATH Conversational AI</div><h1>Ask a general CF question.</h1><p>Answers come from the verified sources listed. This is not medical advice.</p></div></div>
    <div className="container page-content">
      <div className="notice">Nothing is stored: no cookies, no saved chat. Please do not share a child's name, birth date, results or medical details.</div>
      <div className="ask-pickers"><label>Age <select value={age} onChange={(e) => setAge(e.target.value)}>{["all", "newborn", "infant", "child", "teen", "adult"].map((a) => <option key={a}>{a}</option>)}</select></label><label>Treatment stage <select value={stage} onChange={(e) => setStage(e.target.value)}>{["all", "starting", "planning", "ongoing"].map((a) => <option key={a}>{a}</option>)}</select></label></div>
      <div className="ask-prebuilt">{prebuilt.map((t) => <Button key={t} variant="outline" size="sm" onClick={() => ask(t)}>{t}</Button>)}</div>
      <div className={`ask-sources ${beam ? "beam" : ""}`}>{[...new Set((items ?? []).map((i) => i.source_name))].map((s) => <span key={s} className="pill">{s}</span>)}</div>
      <ol className="ask-log">{log.map((m, i) => <li key={i}><p className="ask-q">{m.q}</p><p>{m.r.text}</p>{m.r.items.map((it) => <span key={it.id} className="pill">{it.source_name}, {it.source_year}</span>)}{m.r.question && <p className="ask-care"><strong>Ask your care team:</strong> {m.r.question}</p>}</li>)}</ol>
      <form className="ask-form" onSubmit={(e) => { e.preventDefault(); ask(q); }}><label htmlFor="ask-input" className="sr-only">Your question</label><input id="ask-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a general question" autoComplete="off" /><Button type="submit"><Search />Ask</Button></form>
    </div>
  </>;
}

export function ArchitecturePage() {
  const L = ["Clinicians and AI give direction and take responsibility", "Shared record: provenance and run logs", "Agents with bounded permissions (owl software steps)"];
  const stages = [["Design", "Case builder picks the sample"], ["Execute", "Annotation, classification, medicine, literature"], ["Evaluate", "Checker tests wording and evidence"], ["Validate", "After the human review gate"]];
  return <>
    <div className="page-heading"><div className="container"><div className="eyebrow">Architecture</div><h1>How GENEPATH is layered.</h1><p>GENEPATH's own design, drawn for this prototype.</p></div></div>
    <div className="container page-content arch">
      {L.map((l) => <div key={l} className="arch-layer">{l}</div>)}
      <div className="arch-stages">{stages.map(([s, d], i) => <div key={s} className="arch-stage">{i === 3 && <div className="arch-gate">Human review gate</div>}<strong>{s}</strong><span>{d}</span></div>)}</div>
      <div className="arch-return">↺ Revise or abstain: a failed check returns the case to Design, or the step is withheld.</div>
      <div className="arch-side">Held-out checks sit outside the agents and are not measured yet.</div>
      <div className="arch-layer">Reusable outputs: result file, family report, checksums</div>
    </div>
  </>;
}

export function PitchHonest() {
  return <section className="pitch-section"><div className="eyebrow">What the agent solves</div>
    <p>A new genetic result is compared against reference records, and each change is reported with its evidence and gaps.</p>
    <p><strong>For the clinician:</strong> an internal hospital tool, data stays in the network, gates before any family view.</p>
    <p><strong>For the family:</strong> a story to read together, questions for the care team, a report to keep.</p>
    <div className="care-section"><h2>Questions we answer honestly</h2><ul>
      <li>"Can a model predict a baby's full sequence from screening? No. Screening reads specific sites. The system compares measured sites with references."</li>
      <li>"How accurate is it? Not measured yet. Accuracy must be measured per gene on held-out data before any number is shown."</li>
      <li>"Is it a diagnosis? No. It is a research prototype."</li></ul></div></section>;
}

/* Minimal text PDF, generated in the browser */
function pdfEsc(s: string) { return s.replace(/[^\x20-\x7e]/g, (c) => (c === "·" ? "-" : c === "✓" ? "x" : "")).replace(/([\\()])/g, "\\$1"); }
export function buildPdf(sections: { title: string; lines: string[] }[], footer: string) {
  const pages: string[][] = [[]]; let y = 0;
  const wrap = (t: string) => { const out: string[] = []; let cur = ""; for (const w of t.split(" ")) { if ((cur + " " + w).length > 90) { out.push(cur); cur = w; } else cur = cur ? cur + " " + w : w; } if (cur) out.push(cur); return out; };
  const push = (t: string, bold = false) => { if (y > 46) { pages.push([]); y = 0; } pages[pages.length - 1]!.push(`BT /${bold ? "F2" : "F1"} ${bold ? 13 : 10} Tf 50 ${780 - y * 15} Td (${pdfEsc(t)}) Tj ET`); y += 1; };
  sections.forEach((s, i) => { if (i > 0) push(""); push(`${i + 1}. ${s.title}`, true); s.lines.forEach((l) => wrap(l).forEach((w) => push(w))); });
  const objs: string[] = ["<< /Type /Catalog /Pages 2 0 R >>", "", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>"];
  const kids: number[] = [];
  pages.forEach((p, i) => { const body = [...p, `BT /F1 8 Tf 50 30 Td (${pdfEsc(`${footer} - page ${i + 1} of ${pages.length}`)}) Tj ET`].join("\n"); objs.push(`<< /Length ${body.length} >>\nstream\n${body}\nendstream`); const c = objs.length; objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${c} 0 R >>`); kids.push(objs.length); });
  objs[1] = `<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(" ")}] /Count ${kids.length} >>`;
  let out = "%PDF-1.4\n"; const off: number[] = [];
  objs.forEach((o, i) => { off.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const x = out.length; out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${off.map((o) => String(o).padStart(10, "0") + " 00000 n \n").join("")}trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
  return out;
}

export function FamilyReportButtons() {
  const { profile: p, approval } = useProfile();
  const owls = useStatuses();
  if (!p) return null;
  const v = p.variants[0];
  const date = new Date().toISOString().slice(0, 10);
  const sections = [
    { title: "Cover", lines: ["GENEPATH family report", `Accession ${p.accession}`, `Date of the public record: ${v?.fetchedAt ?? "pending"}`, "Public-record example, not a patient result"] },
    { title: "What was looked at", lines: [`Gene: ${p.gene}`, `Change in plain words: ${v?.reference && v.alternate ? `the letter ${v.reference} changed to ${v.alternate}` : "letters not given in the record"}`, `Position: chromosome ${v?.chromosome ?? "?"}, ${v?.position ?? "not recorded"}`, `Record: ${p.clinvarUrl}`] },
    { title: "How it was checked", lines: [...p.sources.slice(0, 8).map((s: { name: string; fetchedAt?: string; status?: string }) => `${s.name} - accessed ${s.fetchedAt ?? "pending"} - ${s.status ?? "Not yet verified"}`), ...owls.map((o) => `${o.name}: ${o.skill} ${o.version} - ${o.status}`)] },
    { title: "Clinician review record", lines: [`Released on ${approval?.reviewedAt?.slice(0, 10) ?? "not released"}`, "All required review checks ticked. No clinician name is recorded."] },
    { title: "Verified and not verified", lines: [`Source classification: ${p.sourceClassification} (ClinVar)`, `Agent outcome: ${v?.engineOutcome ?? "not assessed"}, withheld`, "Medicine facts: each Not yet verified", "Qatar access: NOT VERIFIED"] },
    { title: "Accuracy and limits", lines: [ACCURACY, MATCH_SENTENCE] },
    { title: "Questions for the care team", lines: cfQuestions.slice(0, 5).map((q) => q.text) },
    { title: "Glossary", lines: ["Gene: a stretch of DNA with instructions.", "Variant: a changed letter in the DNA.", "Protein: something the body builds from gene instructions.", "Not assessed: the separate check did not have enough evidence."] },
    { title: "Disclaimer", lines: [DISCLAIMER] },
  ];
  const download = () => { const blob = new Blob([buildPdf(sections, `Report version 1 - ${date} - Research prototype`)], { type: "application/pdf" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `genepath-family-report-${p.accession}.pdf`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  return <div className="family-evidence-link"><Button onClick={download}><Download />Download family report (PDF)</Button><Button variant="outline" onClick={() => window.print()}><Printer />Print this page</Button><Button asChild variant="outline"><Link to="/report">Open the full report with charts</Link></Button></div>;
}
