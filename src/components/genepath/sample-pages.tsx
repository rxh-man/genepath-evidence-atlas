import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, Search, Dna, FileText, Microscope, Activity, Users, Pill, HeartHandshake, Library } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import library from "@/lib/genepath/samples.json";
import { evidenceForAccession } from "@/lib/genepath/story-types";
import { useProfile } from "./profile-context";
import { AgentFlow } from "./agent-flow";
import { CareSection, Claim, JourneyNav, ResearchBriefing, ReviewNext } from "./story-shared";
import { FamilyHelpSection } from "./family-help";
import { DatasetCounts } from "./story-addendum";
import { LIBRARY_SELECTION_RULE } from "@/lib/genepath/cf-rules";
import { storyInputFor, storyInputs } from "@/lib/genepath/simulated-inputs";
import { SimulatedRecordCard } from "./simulated-record";
const GeneViewer = lazy(() => import("./gene-viewer"));
const chapters = [
  { name: "The record", question: "What does the public record say?", icon: FileText },
  { name: "The gene", question: "What is this gene and where is it?", icon: Dna },
  { name: "The change", question: "What changes at this position?", icon: Microscope },
  { name: "The condition", question: "What can we say about symptoms?", icon: Activity },
  { name: "The agents", question: "What did the agents decide or decline?", icon: Users },
  { name: "The medicines", question: "What medicine evidence is available?", icon: Pill },
  { name: "What to take care of", question: "What public guidance is available?", icon: HeartHandshake },
  { name: "The evidence", question: "Which papers mention this exact change?", icon: Library },
];
function Filter({ label, value, values, onChange }: { label: string; value: string; values: string[]; onChange: (value: string) => void }) {
  return <div className="sample-filter"><label>{label}</label><Select value={value} onValueChange={onChange}><SelectTrigger aria-label={label}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All {label.toLowerCase()}</SelectItem>{values.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select></div>;
}
export function SamplesPage() {
  const [search, setSearch] = useState("");
  const [gene, setGene] = useState("all");
  const [condition, setCondition] = useState("all");
  const [classification, setClassification] = useState("all");
  const [selectedAccession, setSelectedAccession] = useState("");
  const selectedStory = selectedAccession ? storyInputFor(selectedAccession) : null;
  const filtered = useMemo(() => library.samples.filter((item) => (gene === "all" || item.gene === gene) && (condition === "all" || item.condition === condition) && (classification === "all" || item.classification === classification) && `${item.accession} ${item.gene} ${item.condition} ${item.name} ${item.classification}`.toLowerCase().includes(search.toLowerCase())), [search, gene, condition, classification]);
  return <>
    <div className="page-heading"><div className="container"><div className="eyebrow">Track 1: rare and paediatric disease</div><h1>Public sample library.</h1><p>Real genetic records. A separate evidence story for every accession.</p><div className="page-heading-bottom"><span className="data-note">Saved ClinVar order · fetched {library.fetchedAt}</span><span className="pill">No patient data</span></div></div></div>
    <div className="container page-content">
      <div className="notice">Built from public genetic records. No patient data is used. Each case is a profile constructed from public variant records, not a real patient.</div>
      <DatasetCounts />
      <section className="story-input-picker"><h2>Choose any evidence story for a simulated input</h2><p>Unavailable items remain selectable so you can inspect their raw public record and missing fields.</p><label htmlFor="samples-story-input">Evidence story</label><select id="samples-story-input" className="search-input" value={selectedAccession} onChange={(event) => setSelectedAccession(event.target.value)}><option value="">Select a record</option>{storyInputs.map((story) => <option key={story.sample.accession} value={story.sample.accession}>{story.sample.gene} · {story.sample.accession}{story.unavailableReason ? " · input unavailable" : ""}</option>)}</select></section>
      {selectedStory && <><SimulatedRecordCard story={selectedStory} />{!selectedStory.unavailableReason && <Button asChild><Link to="/upload" search={{ accession: selectedStory.sample.accession }}>Show comparison result<ArrowRight /></Link></Button>}</>}
      <div className="sample-filters"><div className="sample-search"><label htmlFor="sample-search">Search records</label><div><Search className="size-4" /><Input id="sample-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Gene, accession or condition" /></div></div>
        <Filter label="Genes" value={gene} values={[...new Set(library.samples.map((item) => item.gene))]} onChange={setGene} />
        <Filter label="Conditions" value={condition} values={[...new Set(library.samples.map((item) => item.condition))]} onChange={setCondition} />
        <Filter label="Classifications" value={classification} values={[...new Set(library.samples.map((item) => item.classification))]} onChange={setClassification} />
      </div>
      <div className="library-count"><strong>{filtered.length} stories match these filters</strong><Button variant="ghost" size="sm" onClick={() => { setSearch(""); setGene("all"); setCondition("all"); setClassification("all"); }}>Clear filters</Button></div>
      <section className="care-section"><h2>Declared selection rule</h2><p className="selection-rule">{LIBRARY_SELECTION_RULE}</p></section>
      {library.reason && <p className="notice">{library.reason}</p>}
      <div className="sample-grid">{filtered.map((sample) => <article className="sample-card" key={sample.accession}>
        <div className="sample-card-top"><strong>{sample.gene}</strong><span className="pill">{sample.classification}</span></div>
        <h2>{sample.name}</h2><p>{sample.condition}</p><a className="text-link" href={sample.url} target="_blank" rel="noreferrer">{sample.accession}<ArrowUpRight className="size-3" /></a>
        <div className="sample-card-meta"><span>{sample.reviewStatus} · {sample.reviewStars} stars</span><span>ClinVar · fetched {sample.fetchedAt}</span></div>
        <details><summary>Selection rule</summary><p>{LIBRARY_SELECTION_RULE}</p></details>
        {storyInputFor(sample.accession)?.unavailableReason && <p className="input-unavailable">{storyInputFor(sample.accession)?.unavailableReason}</p>}
        <div className="sample-card-actions"><Button asChild variant="outline"><Link to="/samples/$accession" params={{ accession: sample.accession }}>Open story<ArrowRight /></Link></Button>{storyInputFor(sample.accession)?.unavailableReason ? <Button variant="outline" disabled>Use as simulated input</Button> : <Button asChild variant="outline"><Link to="/upload" search={{ accession: sample.accession }}>Use as simulated input</Link></Button>}</div>
      </article>)}</div>
      {!filtered.length && <div className="empty-samples"><h2>No matching public records.</h2><p>No results were added to fill this view.</p></div>}
    </div>
  </>;
}
export function SampleStory({ accession }: { accession: string }) {
  const { profile: p, selectSample, error } = useProfile();
  const [chapter, setChapter] = useState(0);
  const sample = library.samples.find((item) => item.accession === accession);
  useEffect(() => { selectSample(accession); setChapter(0); }, [accession]);
  if (!sample) return <div className="container page-content"><h1>Sample not available.</h1><Button asChild variant="outline"><Link to="/samples">Public library</Link></Button></div>;
  if (!p || p.accession !== accession) return <div className="container page-content"><h1>{sample.gene} · {accession}</h1><p>{error ?? "Loading this accession's recorded story."}</p></div>;
  const sourceIds = ["clinvar-" + p.caseId];
  const current = chapters[chapter];
  const variant = p.variants[0];
  const gene = p.story?.gene;
  const papers = evidenceForAccession(p.story?.evidence.papers ?? [], accession);
  return <>
    <div className="page-heading story-heading"><div className="container"><Link className="text-link" to="/samples"><ArrowLeft className="size-3" />Public sample library</Link><div className="eyebrow">Track 1: rare and paediatric disease</div><h1>{p.gene}. The evidence story.</h1><p>{accession} · {sample.name}</p></div></div>
    <FamilyHelpSection />
    <div className="container page-content"><JourneyNav />
      <div className="chapter-layout"><nav className="chapter-nav" aria-label="Story chapters">{chapters.map((item, i) => <Button key={item.name} variant="ghost" className={chapter === i ? "current-chapter" : ""} onClick={() => setChapter(i)} aria-pressed={chapter === i}><item.icon className="size-4" /><span><small>Chapter {i + 1}</small>{item.name}</span></Button>)}</nav>
        <div className="chapter-body"><div className="eyebrow">Chapter {chapter + 1} / {chapters.length}</div><h2>{current?.question}</h2>
          {chapter === 0 && <><Claim text={`ClinVar reports ${p.sourceClassification} for ${accession}.`} sourceIds={sourceIds} /><Claim text={`Review status: ${p.reviewStatus}; ${p.reviewStars} review stars.`} sourceIds={sourceIds} /><Claim text={`The condition field in ${accession} is ${p.condition}.`} sourceIds={sourceIds} /><div className="chapter-boundary"><h3>What this does not establish</h3><p>This is a public source statement, not a clinical finding about a person. The independent agent outcome is {p.outcome}.</p></div></>}
          {chapter === 1 && <>{gene ? <><Claim text={`Ensembl describes ${p.gene}: ${gene.description}.`} sourceIds={["gene-" + p.gene]} /><Claim text={`${p.gene} is on chromosome ${gene.seq_region_name}, positions ${gene.start} to ${gene.end} (${gene.assembly_name}).`} sourceIds={["gene-" + p.gene]} /></> : <p className="notice">Gene metadata: not available. Not yet verified.</p>}<Suspense fallback={<p>Gene view loading.</p>}><GeneViewer /></Suspense></>}
          {chapter === 2 && <>{p.story?.consequences.length ? <Claim text={`ClinVar lists the molecular consequence for ${accession} as ${p.story.consequences.join(", ")}.`} sourceIds={sourceIds} /> : <p className="notice">Molecular consequence: not available. Not yet verified.</p>}<Suspense fallback={<p>Gene view loading.</p>}><GeneViewer /></Suspense><div className="chapter-boundary"><h3>Neighbouring bases and affected protein region</h3><p>{p.story?.sequenceContext ? p.story.sequenceContext.reference : "Neighbouring sequence is not available. No neighbouring bases were invented."}</p><p>{p.story?.proteinRegion ?? "An affected protein region is not yet verified. No defect ripple is shown."}</p></div></>}
          {chapter === 3 && <><Claim text={`The condition field in ${accession} is ${p.condition}.`} sourceIds={sourceIds} /><div className="chapter-boundary"><h3>HPO-linked symptoms: not available</h3><p>{p.story?.hpo.reason ?? "A source-linked HPO file is not available."}</p><h3>Patient symptom match: not assessed</h3><p>No patient profile is supplied. A missing symptom history is not a zero-match result.</p><span className="pill warning">Not yet verified</span></div></>}
          {chapter === 4 && <AgentFlow />}
          {chapter === 5 && <><p className="data-note">Gene-only ClinPGx lookup. Pair guidance, allele guidance and label listings are separate checks.</p>{variant?.medicine.facts.map((fact) => <Claim key={fact.label} text={`${fact.label}: ${fact.value}`} sourceIds={["clinpgx"]} />)}<Claim text="Medicine access in Qatar: NOT VERIFIED" /><div className="chapter-boundary"><h3>No medicine conclusion</h3><p>A gene-only query cannot establish guidance for this allele. No treatment statement is inferred.</p></div></>}
          {chapter === 6 && <CareSection />}
          {chapter === 7 && <>{papers.length ? papers.map((paper) => <div key={paper.url}><Claim text={paper.title} sourceIds={[paper.sourceId]} /><a className="text-link" href={paper.url} target="_blank" rel="noreferrer">PubMed · {paper.year}<ArrowUpRight className="size-3" /></a></div>) : <div className="chapter-boundary"><h3>Variant-matched papers: not available</h3><p>{p.story?.evidence.reason ?? "No accession-specific research evidence file is available."}</p><span className="pill warning">Not yet verified</span></div>}<ResearchBriefing gene={p.gene} /><ReviewNext /></>}
          <div className="chapter-pager"><Button variant="outline" disabled={chapter === 0} onClick={() => setChapter(chapter - 1)}><ArrowLeft />Previous chapter</Button><span className="data-note">{chapter + 1} / 8</span><Button variant="outline" disabled={chapter === 7} onClick={() => setChapter(chapter + 1)}>Next chapter<ArrowRight /></Button></div>
        </div>
      </div>
    </div>
  </>;
}