import { DatasetCounts, HowThisHappened, LearnAboutCf } from "./story-addendum";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Dna, FileCheck2, FileUp, Search, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CLOSE_MATCH_RULE, MATCH_SENTENCE, parseVcf, rankMatches, simulatedInputs, type MatchResult, type ParsedInput } from "@/lib/genepath/input-matching";
import { useProfile } from "./profile-context";
import { FamilyHelpSection, Glossary } from "./family-help";
import { Claim, JourneyNav, ResearchBriefing } from "./story-shared";
import { FactButton } from "./evidence-drawer";
import { SHUFFLE_MS, sampleLabel } from "@/lib/genepath/addendum-rules";
import libraryData from "@/lib/genepath/input-library.json";
import { storyInputFor, storyInputs, filterStories, INPUT_COUNT_LINE } from "@/lib/genepath/simulated-inputs";
import { SimulatedRecordCard } from "./simulated-record";
import { GenomeComparison } from "./genome-comparison";

const libraryAccessions = libraryData.candidates.map((candidate) => candidate.accession);

const track = "Track 1: rare and paediatric disease";

type InputSource = { id: string; label: string; sourceAccessions: string[] } | null;
type ProcessedInput = {
  parsed: ParsedInput;
  matches: MatchResult[];
  hasCloseMatch: boolean;
  source: InputSource;
  fileName: string;
};

function LibraryLens({ matches, runKey }: { matches: MatchResult[]; runKey: string }) {
  const closest = new Set(matches.map((match) => match.candidate.accession));
  return <section className="library-lens" aria-labelledby="library-lens-title">
    <div className="eyebrow">Four-feature library comparison</div>
    <h2 id="library-lens-title">Finding the closest public records</h2>
    <p>The lens is a replay of the completed browser calculation. Bright records are the three nearest results, not additional clinical findings.</p>
    <div className="lens-labels"><span>Same gene</span><span>Same position</span><span>Shares symptom terms</span></div>
    <div className="genome-scanner" key={runKey} aria-hidden="true">
      <svg viewBox="0 0 600 220" preserveAspectRatio="none">
        <defs><linearGradient id="scanBeam" x1="0" x2="1"><stop offset="0" stopColor="var(--primary)" stopOpacity="0" /><stop offset=".5" stopColor="var(--primary)" stopOpacity=".45" /><stop offset="1" stopColor="var(--primary)" stopOpacity="0" /></linearGradient></defs>
        {Array.from({ length: 40 }, (_, i) => { const x = 15 + i * 14.4; const y1 = 110 + Math.sin(i / 2.2) * 60; const y2 = 110 - Math.sin(i / 2.2) * 60; return <g key={i} className="helix-rung" style={{ animationDelay: `${i * 60}ms` }}><line x1={x} x2={x} y1={y1} y2={y2} /><circle cx={x} cy={y1} r="3.4" className="helix-a" /><circle cx={x} cy={y2} r="3.4" className="helix-b" /></g>; })}
        <rect className="scan-beam" x="-80" y="0" width="80" height="220" fill="url(#scanBeam)" />
      </svg>
      <div className="library-record-grid">{libraryAccessions.map((accession) => <span key={accession} className={closest.has(accession) ? "is-lit" : ""} />)}</div>
      <div className="moving-lens"><Search /><span>Scanning</span></div>
    </div>
    <p className="data-note">Each dot is one saved public record. Scores compare same gene, same position, related pathway genes and shared symptom terms.</p>
  </section>;
}

function MatchCard({ match }: { match: MatchResult }) {
  const { candidate } = match;
  return <article className="match-result-card">
    <div className="match-result-head">
      <div><span className="eyebrow">Closest public record</span><h3>{candidate.gene} · {candidate.accession}</h3></div>
      <strong className="match-score" aria-label={`Match score ${match.score} percent`}>{match.score.toFixed(4)}%</strong>
    </div>
    <div className="match-formula"><strong>Match score = matched features ÷ 4 × 100</strong><span>{match.matchedCount} ÷ 4 × 100 = {match.score.toFixed(4)}%</span></div>
    <p className="match-caveat">{MATCH_SENTENCE}</p>
    <div className="match-feature-list">{match.features.map((item) => <div key={item.id} className="match-feature">
      <div><strong>{item.label}</strong><span className={`pill ${item.status === "Matched" ? "" : "warning"}`}>{item.status}</span></div>
      <p>{item.detail}</p>
    </div>)}</div>
    <div className="public-match-record">
      <a className="text-link" href={candidate.url} target="_blank" rel="noreferrer">{candidate.accession}<ArrowUpRight className="size-3" /></a>
      <Claim text={`ClinVar reports ${candidate.classification} for ${candidate.accession}.`} />
      <p className="data-note">ClinVar snapshot fetched {candidate.fetchedAt}. Source classification remains separate from the independent agent outcome.</p>
    </div>
  </article>;
}

function FamilyFirst({ processed }: { processed: ProcessedInput }) {
  const top = processed.matches[0];
  if (!top) return null;
  const gene = processed.parsed.variant.gene;
  return <section className="family-first" aria-labelledby="family-first-title">
    <div className="eyebrow">Family explanation · opens first</div>
    <h2 id="family-first-title">Here is what the public-record example says, in plain words.</h2>
    <div className="notice">This is a comparison with public records, not a finding about a person. No file or personal data has been sent to a server.</div>
    <div className="family-first-steps">
      <article><span>01</span><h3>What the change is</h3><p>The input describes a <Glossary term="variant" definition="A difference in a genetic sequence." /> {gene ? <>in the <Glossary term="gene" definition="A stretch of DNA with a role in making or regulating a product such as a protein.">{gene}</Glossary> gene</> : <>without a gene name in its INFO field</>} at chromosome {processed.parsed.variant.chromosome}, position {processed.parsed.variant.position}.</p></article>
      <article><span>02</span><h3>What is known and what is not</h3><p>The nearest <Glossary term="ClinVar" definition="A public archive of reports about genetic variants and their reported relationships to conditions." /> record lists <Glossary term="source classification" definition="The wording submitted to the public record, kept separate from GENEPATH's independent check.">{top.candidate.classification}</Glossary>. {top.matchedCount} of 4 similarity features matched. Unavailable evidence is not assumed.</p></article>
      <article><span>03</span><h3>What to ask the clinic</h3><ul><li>Does this public record apply to the exact change in the actual test?</li><li>Which evidence is still missing?</li><li>What would help the <Glossary term="clinical team" definition="The qualified people responsible for reviewing a person's test and care." /> explain the next step?</li></ul></article>
    </div>
    <div className="family-first-actions"><Button asChild><Link to="/story">Open the full evidence story<ArrowRight /></Link></Button><Button asChild variant="outline"><Link to="/clinician">Open clinical review</Link></Button></div>
  </section>;
}

function OrderedEvidenceStory({ match }: { match?: MatchResult | undefined }) {
  const { profile: p } = useProfile();
  const accession = match?.candidate.accession ?? p?.accession;
  if (!p || !accession) return <p className="notice">Loading the selected accession's recorded evidence story.</p>;
  if (p.accession !== accession) return <p className="notice">Loading {accession}. The previous accession's evidence is not shown.</p>;
  const sourceIds = ["clinvar-" + p.caseId];
  const variant = p.variants[0];
  const gene = p.story?.gene;
  return <div className="ordered-story">
    <section className="ordered-story-section"><span className="rank-number">01</span><div><div className="eyebrow">The gene and its job</div><h2>What does {p.gene} do?</h2>
      {gene ? <><Claim text={`Ensembl describes ${p.gene}: ${gene.description}.`} sourceIds={["gene-" + p.gene]} /><Claim text={`${p.gene} is on chromosome ${gene.seq_region_name}, positions ${gene.start} to ${gene.end} (${gene.assembly_name}).`} sourceIds={["gene-" + p.gene]} /></> : <FactButton text="Gene metadata is not available. No gene role has been inferred." />}
    </div></section>
    <section className="ordered-story-section"><span className="rank-number">02</span><div><div className="eyebrow">The change and what is known</div><h2>Which exact change is being followed?</h2>
      {variant && <Claim text={`${p.gene} position ${variant.position}; reference ${variant.reference}; alternate ${variant.alternate}.`} sourceIds={sourceIds} />}
      <Claim text={`ClinVar reports ${p.sourceClassification} for ${p.accession}.`} sourceIds={sourceIds} />
      {p.story?.consequences.length ? <Claim text={`ClinVar lists the molecular consequence for ${p.accession} as ${p.story.consequences.join(", ")}.`} sourceIds={sourceIds} /> : <FactButton text="Molecular consequence is not available for this saved record." />}
      <FactButton text="The source statement does not establish what this change means for a particular person." sourceIds={sourceIds} />
    </div></section>
    <section className="ordered-story-section"><span className="rank-number">03</span><div><div className="eyebrow">The closest public record and why it matched</div><h2>{p.accession}</h2>
      {match ? <><FactButton text={`${match.matchedCount} of 4 declared features matched: ${match.features.filter((item) => item.matched).map((item) => item.label).join(", ") || "none"}.`} record="Computed in browser memory from the declared four-feature formula." /><p>{match.score}% = {match.matchedCount} matched features ÷ 4 × 100. {MATCH_SENTENCE}</p></> : <FactButton text="This is the selected public record. Start from the input page to compute a four-feature match." />}
      <Claim text={`Review status: ${p.reviewStatus}; ${p.reviewStars} review stars.`} sourceIds={sourceIds} />
      <a className="text-link" href={p.clinvarUrl} target="_blank" rel="noreferrer">Open ClinVar {p.accession}<ArrowUpRight className="size-3" /></a>
      <ResearchBriefing gene={p.gene} />
    </div></section>
    <section className="ordered-story-section"><span className="rank-number">04</span><div><div className="eyebrow">What is still unknown</div><h2>Which gaps remain?</h2>
      <FactButton text={p.family.unknown} record={`data/runs/${p.accession}.json#family`} />
      <FactButton text="Source-verified pathway relationships and HPO symptom terms are unavailable in this library. Those features remain unestablished rather than being treated as negative findings." />
      <FactButton text="The independent agent outcome is not assessed. It is separate from the source classification." record={`data/runs/${p.accession}.json`} />
    </div></section>
    <section className="ordered-story-section"><span className="rank-number">05</span><div><div className="eyebrow">Questions for the clinic</div><h2>What can the clinical team help explain?</h2>
      <ul className="clinic-questions">{p.family.questions.map((question) => <li key={question}>{question}</li>)}<li>Does the closest public record refer to the exact genome assembly, position and bases in the actual test?</li><li>Which missing evidence would change the explanation?</li></ul>
      <Button asChild><Link to="/clinician">Continue to clinical review<ArrowRight /></Link></Button>
    </div></section>
  </div>;
}

export function StoryPage() {
  const { profile } = useProfile();
  return <>
    <div className="page-heading"><div className="container"><div className="eyebrow">{track}</div><h1>A result can be hard to explain.</h1><p>Families need to know what a genetic change is, what public records actually say and which questions remain open.</p><p className="constructed-label">Constructed public-record example. Not a result for any person and not released to any family.</p></div></div>
    <FamilyHelpSection />
    {/* The story keeps these explanation panels public beneath the constructed-example label; family care and final reports stay gated. */}
    <div className="container page-content">{profile && <JourneyNav />}<OrderedEvidenceStory /><HowThisHappened /><LearnAboutCf /></div>
  </>;
}

export function UploadPage({ initialAccession }: { initialAccession?: string } = {}) {
  const { selectSample } = useProfile();
  const [processed, setProcessed] = useState<ProcessedInput | null>(null);
  const [selectedAccession, setSelectedAccession] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [condition, setCondition] = useState("all");
  const filteredStories = filterStories(search, condition);
  const storyRef = useRef<HTMLDivElement>(null);

  function start(text: string, fileName: string, source: InputSource) {
    const parsed = parseVcf(text);
    const ranked = rankMatches(parsed.variant);
    const closest = ranked.matches[0];
    if (!closest) throw new Error("No public records are available for comparison. Processing stopped.");
    setProcessed({ parsed, matches: ranked.matches, hasCloseMatch: ranked.hasCloseMatch, source, fileName });
    selectSample(closest.candidate.accession);
    window.requestAnimationFrame(() => storyRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" }));
  }

  async function onFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true); setError(null); setProcessed(null); setSelectedAccession("");
    try {
      if (file.size > 2_000_000) throw new Error("The file is larger than 2 MB. Processing stopped to keep this browser page responsive.");
      start(await file.text(), file.name, null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The file could not be read. Processing stopped.");
    } finally {
      setBusy(false);
      event.target.value = "";
    }
  }

  const [draws, setDraws] = useState(0);
  const [shuffleLabel, setShuffleLabel] = useState<string | null>(null);
  const labelFor = (i: number) => sampleLabel(i, simulatedInputs.length, simulatedInputs[i]?.sourceAccessions[0] ?? "");
  function drawSimulated() {
    setError(null); setProcessed(null); setBusy(true);
    const pick = Math.floor(Math.random() * simulatedInputs.length);
    const finish = () => { setShuffleLabel(labelFor(pick)); setDraws((d) => d + 1); runSimulated(pick); };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
    const t = window.setInterval(() => setShuffleLabel(labelFor(Math.floor(Math.random() * simulatedInputs.length))), 80);
    window.setTimeout(() => { window.clearInterval(t); finish(); }, SHUFFLE_MS);
  }
  function runSimulated(pick: number) {
    try {
      const input = simulatedInputs[pick];
      if (!input) throw new Error("No simulated input is available. Processing stopped.");
      setSelectedAccession(input.sourceAccessions[0] ?? "");
      start(input.vcf, `${input.id}.vcf`, { id: input.id, label: input.label, sourceAccessions: [...input.sourceAccessions] });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The simulated input could not be started. Processing stopped.");
    } finally { setBusy(false); }
  }

  function chooseStory(accession: string) {
    const story = storyInputFor(accession);
    setSelectedAccession(accession);
    setShuffleLabel(null);
    setProcessed(null);
    setError(null);
    if (!story) {
      setError("This evidence story is not available. Select a record.");
      return;
    }
    selectSample(accession);
    if (!story.input) {
      setError(story.unavailableReason ?? "Simulated input cannot be built from this record.");
      return;
    }
    const pick = simulatedInputs.findIndex((item) => item.id === story.input?.id);
    runSimulated(pick);
  }

  useEffect(() => {
    if (initialAccession) chooseStory(initialAccession);
  }, [initialAccession]);

  const selectedStory = selectedAccession ? storyInputFor(selectedAccession) : null;

  return <>
    <div className="page-heading"><div className="container"><div className="eyebrow">{track}</div><h1>Start with a public-record input.</h1><p>Choose a public-record or simulated VCF for local checks, or draw an input built from a named public record. Do not select a real person's genetic result.</p><div className="page-heading-bottom"><span className="data-note">No server upload · no file retention · public data only</span><span className="pill">Research prototype</span></div></div></div>
    <div className="container page-content">
      <div className="notice">Built from public genetic records. No patient data is used. Files chosen on this page stay in browser memory and disappear when the page is closed or refreshed.</div>
      <div className="input-options">
        <section className="input-option"><FileUp className="size-7 text-primary" /><div className="eyebrow">Option 1</div><h2>Choose a public-record variant file</h2><p>Checked in this browser and never sent to a server. Public-record or simulated VCF only, up to 2 MB and 1,000 rows. No real person's genetic result. Every row is compared with the saved four-gene ClinVar index; AD read counts are reported when present. A failed check stops the run.</p><Input id="variant-file" type="file" accept=".vcf,text/vcf,text/plain" onChange={onFile} disabled={busy} aria-label="Choose a public-record or simulated VCF file" /><span className="data-note">INFO/GENEINFO and ##assembly=GRCh38 enable gene and position comparisons.</span></section>
        <section className="input-option"><Shuffle className="size-7 text-primary" /><div className="eyebrow">Option 2</div><h2>Choose any evidence story</h2>
          <p>{INPUT_COUNT_LINE}</p><p className="data-note"><a className="text-link" href="/data/samples.json" target="_blank" rel="noreferrer">Computed from saved stories</a> and <a className="text-link" href="/data/input-library.json" target="_blank" rel="noreferrer">matching fields</a>.</p>
          <label htmlFor="story-search">Search public stories</label><Input id="story-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Gene, condition, classification or accession" />
          <label htmlFor="story-condition">Condition</label><select id="story-condition" className="search-input" value={condition} onChange={(event) => setCondition(event.target.value)}><option value="all">All conditions</option>{[...new Set(storyInputs.map((story) => story.sample.condition))].sort().map((value) => <option key={value} value={value}>{value}</option>)}</select>
          <label htmlFor="story-input">Evidence story · {filteredStories.length} matching records</label><select id="story-input" className="search-input" value={selectedAccession} onChange={(event) => chooseStory(event.target.value)} disabled={busy}><option value="">Select a record</option>{filteredStories.map((story) => <option key={story.sample.accession} value={story.sample.accession}>{story.sample.gene} · {story.sample.condition} · {story.sample.classification} · {story.sample.accession}{story.unavailableReason ? ` · ${story.unavailableReason}` : ""}</option>)}</select>
          {filteredStories.length === 0 && <p role="status">No public stories match these filters.</p>}
          {shuffleLabel && <p className="selection-rule" role="status" data-testid="sample-label">{shuffleLabel}</p>}{draws > 0 && <p className="data-note">Draws so far: {draws}. The chosen sample stays locked until you pick another.</p>}<Button onClick={drawSimulated} disabled={busy}><Shuffle />{draws > 0 ? "Draw another complete input" : "Draw a complete input"}</Button><span className="data-note">No upload is needed. Each input is labelled simulated input.</span></section>
      </div>
      {busy && <div className="notice checking-database" role="status"><span className="database-pulse" aria-hidden="true" /><div><strong>Checking the input and saved public database.</strong><p>Reading VCF rows locally, then preparing the exact ClinVar comparison. No online scraping or ML classification is taking place.</p></div></div>}
      <DatasetCounts />
      {selectedStory && <><SimulatedRecordCard story={selectedStory} /><Button disabled={busy || !selectedStory.input} onClick={() => chooseStory(selectedStory.sample.accession)}>Use as simulated input<ArrowRight /></Button></>}
      {error && <div className="input-error" role="alert"><h2>The check failed and the run stopped.</h2><p>{error}</p><p>No match or story was started. Choose a valid VCF or draw a simulated input.</p></div>}
      {processed && <div ref={storyRef} className="processed-story" id="input-story">
        <FamilyFirst processed={processed} />
        <section className="validation-summary" aria-labelledby="validation-title"><div><div className="eyebrow">Input processed in browser memory</div><h2 id="validation-title">What the checker found</h2><p>{processed.fileName}</p></div><FileCheck2 className="size-8 text-primary" />
          {processed.source && <div className="simulated-provenance"><strong>{processed.source.label}</strong> · {processed.source.id} · built from public record {processed.source.sourceAccessions.map((accession) => <a key={accession} href={libraryData.candidates.find((item) => item.accession === accession)?.url} target="_blank" rel="noreferrer">{accession}<ArrowUpRight className="size-3" /></a>)}</div>}
          <div className="validation-grid"><div><strong>{processed.parsed.sampleCount}</strong><span>samples</span></div><div><strong>{processed.parsed.variantCount}</strong><span>variant rows</span></div><div><strong>{processed.parsed.readCountsPresent ? "Present" : "Absent"}</strong><span>AD read counts</span></div></div>
          <div className="unavailable-steps"><h3>Steps that cannot run or remain limited</h3><ul>{processed.parsed.unavailableSteps.map((step) => <li key={step}>{step}</li>)}</ul></div>
        </section>
        <GenomeComparison parsed={processed.parsed} />
        <LibraryLens matches={processed.matches} runKey={`${processed.fileName}-${processed.matches[0]?.candidate.accession}`} />
        <section className="match-results"><div className="eyebrow">Similarity, feature by feature</div><h2>The three nearest public records</h2><p>{CLOSE_MATCH_RULE}</p>{!processed.hasCloseMatch && <div className="notice warning"><strong>No close match was found.</strong> The nearest record is still shown. Within this 100-record library, the change is not well known in the public records. This does not establish that it is absent from ClinVar or unknown more broadly.</div>}<div className="match-result-grid">{processed.matches.map((match) => <MatchCard key={match.candidate.accession} match={match} />)}</div></section>
        <OrderedEvidenceStory match={processed.matches[0]} />
      </div>}
    </div>
  </>;
}
