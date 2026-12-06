import { useLang, TranslationBadge } from "@/lib/genepath/i18n";
import { ClawBio, PoweredByClawBio } from "./clawbio-logo";
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Check,
  LockKeyhole,
  LockKeyholeOpen,
  Play,
  Pause,
  RotateCcw,
  Download,
  FileCheck2,
  Database,
  ShieldCheck,
  ScanLine,
  GitBranch,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProfile, type CaseId, type Profile } from "./profile-context";
import { FactButton } from "./evidence-drawer";
import { Helix, Owl } from "./visuals";
import { AgentFlow } from "./agent-flow";
import { JourneyNav, CareSection, Claim, ReviewNext } from "./story-shared";
import { AppLimits, FamilyHelpSection, Glossary, WordsUsedHere } from "./family-help";
import { orderSources, verificationBadge } from "@/lib/genepath/evidence-rules";
import catalogue from "@/lib/genepath/skills.json";
import index from "@/lib/genepath/profiles/index.json";
import { AgentTeam, TravellingReport, SourceVsAgent, FamilyReportButtons, PitchHonest } from "./addendum";
import { LIBRARY_NOTE, LIBRARY_SELECTION_RULE, REVIEW_CHECKS, reviewComplete } from "@/lib/genepath/cf-rules";
import { DatasetCounts, HomeSteps, HowThisHappened, RawLibraryFile } from "./story-addendum";
import { ClassBars, PositionPlot } from "./report-template";
import { Checkbox } from "@/components/ui/checkbox";
import { CfDecoder, CfMedicineFacts } from "./cf-panels";
import { FamilyLearningPath } from "./family-learning";
import { ResearchDataPanel } from "./research-data";

function Tag({ children, warning = false }: { children: React.ReactNode; warning?: boolean }) {
  return <span className={`pill ${warning ? "warning" : ""}`}>{children}</span>;
}
function Heading({ title, description }: { title: string; description: string }) {
  const { profile, caseId } = useProfile();
  return (
    <div className="page-heading">
      <div className="container">
        <div className="eyebrow">
          <span className="eyebrow-line" />
          Public records · Case {caseId}
        </div>
        <h1>{title}</h1>
        <p>{description}</p>
        <div className="page-heading-bottom">
          {profile ? <span className="data-note">{profile.gene} · {profile.accession} · {profile.createdAt}</span> : <Link className="text-link" to="/samples">Select a record<ArrowRight className="size-3" /></Link>}
          <Tag>Research prototype</Tag>
        </div>
      </div>
    </div>
  );
}
function Loading() {
  const { error } = useProfile();
  return (
    <div className="container page-content">
      <p className="data-note">{error ?? "Select a record to load its public evidence."}</p>
      <Button asChild variant="outline"><Link to="/samples">Select a record<ArrowRight /></Link></Button>
    </div>
  );
}
export function CaseSelector() {
  const { select, profile } = useProfile();
  return (
    <section className="case-selector">
      <div className="case-selector-top">
        <h2>Public-record profiles.</h2>
        <Link className="text-link" to="/samples">Browse the public library<ArrowUpRight className="size-3" /></Link>
      </div>
      <div className="case-selector-grid">
        {index.map((c) => (
          <Button
            key={c.caseId}
            variant="outline"
            className={`case-select-card ${profile?.accession === c.accession ? "is-selected" : ""}`}
            onClick={() => select(c.caseId as CaseId)}
            aria-pressed={profile?.accession === c.accession}
            aria-label={`Case ${c.caseId}: ${c.gene}`}
          >
            <span className="case-letter">{c.caseId}</span>
            <span>
              <strong>{c.gene}</strong>
              <span className="case-condition">{c.condition}</span>
              <span className="case-outcome">Agent outcome: {c.outcome}</span>
            </span>
          </Button>
        ))}
      </div>
    </section>
  );
}
function ProfileNotice() {
  const { profile } = useProfile();
  return (
    <div className="notice">
      <ShieldCheck className="size-4 shrink-0" />
      <div>
        {profile?.notice ??
          "Built from public genetic records. No patient data is used. Each case is a profile constructed from public variant records, not a real patient."}
      </div>
    </div>
  );
}
function RecordFacts() {
  const { profile: p } = useProfile();
  if (!p) return null;
  return (
    <div className="record-facts">
      <div>
        <h3>Public record</h3>
        <a href={p.clinvarUrl ?? "#"} target="_blank" rel="noreferrer" className="text-link">
          {p.accession ?? "No qualifying accession"}
          <ArrowUpRight className="size-3" />
        </a>
        <p className="data-note">Fetched {p.createdAt}</p>
      </div>
      <div>
        <h3>Source classification</h3>
        <FactButton
          text={`ClinVar reports ${p.sourceClassification} for ${p.accession}.`}
          sourceIds={["clinvar-" + p.caseId]}
        >
          {p.sourceClassification}
        </FactButton>
      </div>
      <div>
        <h3>Source review</h3>
        <FactButton
          text={`Review status: ${p.reviewStatus}; ${p.reviewStars} review stars.`}
          sourceIds={["clinvar-" + p.caseId]}
        >
          {p.reviewStatus} · {p.reviewStars} stars
        </FactButton>
      </div>
      <div>
        <h3>Agent outcome</h3>
        <Tag warning={p.outcome === "not assessed"}>{p.outcome}</Tag>
        <p className="data-note">Separate from the source assertion.</p>
      </div>
    </div>
  );
}
export function HomePage() {
  return (
    <>
      <section className="hero">
        <Helix />
        <div className="container hero-inner">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            Precision health. Human understanding.
          </div>
          <h1>
            <span className="hero-brand">GENEPATH</span>Genetic results arrive
            <br />
            as codes.
          </h1>
          <p className="hero-description">
            Families wait, search online and find conflicting answers. The explanation should
            arrive in the family's own language, with its sources and its gaps shown.
          </p>
          <div className="hero-buttons">
            <Button className="hero-button" asChild>
              <Link to="/second-opinion">
                Who GENEPATH could help
                <ArrowUpRight />
              </Link>
            </Button>
            <Button className="hero-button" asChild>
              <Link to="/upload">
                Start with a variant input
                <ArrowRight />
              </Link>
            </Button>
            <Button className="hero-button" asChild variant="outline">
              <Link to="/agents">
                Meet the agents
                <ArrowUpRight />
              </Link>
            </Button>
          </div>
          <p className="selection-rule">{LIBRARY_SELECTION_RULE}</p>
          <div className="hero-assurance">
            <span>
              <Check />
              Evidence before conclusions
            </span>
            <span>
              <LockKeyhole />
              No patient data
            </span>
          </div>
          <div className="hero-owl">
            <Owl />
            <p>Ollie looked at the evidence. Here is what it shows and what it cannot show yet.</p>
          </div>
          <div className="hero-bottom">
            <span>CFTR · PAH · SMN1 · DMD / PUBLIC RECORDS</span>
            <span>SIDRA MEDICINE · DOHA, 2026</span>
          </div>
        </div>
      </section>
      <HomeSteps />
      <FamilyHelpSection />
      <section className="trust-strip">
        <div className="container trust-inner">
          <p className="trust-label">
            Public references.
            <br />
            Exact claims, traceable.
          </p>
          <Link className="source-brand" to="/sources">
            Sidra Medicine
          </Link>
          <Link className="source-brand" to="/sources">
            Hamad Medical
          </Link>
          <Link className="source-brand" to="/sources">
            Qatar MOPH
          </Link>
          <Link className="source-brand" to="/sources">
            Qatar Foundation
          </Link>
          <Link className="source-brand claw" to="/skills">
            <ClawBio /> ↗
          </Link>
        </div>
      </section>
      <section className="section container">
        <CaseSelector />
        <div className="section-heading mt-12">
          <div>
            <div className="eyebrow">The path from record to understanding</div>
            <h2>Every step leaves an evidence trail.</h2>
          </div>
          <p>
            Public source assertions stay separate from agent outcomes. The unknowns stay visible.
          </p>
        </div>
        <div className="process-grid">
          {[
            {
              icon: Database,
              title: "A public record",
              text: "The first record in saved search order, chosen by a declared rule.",
            },
            {
              icon: ScanLine,
              title: "Follow the evidence",
              text: "Real accession, position and source classification.",
            },
            {
              icon: GitBranch,
              title: "Make gaps clear",
              text: "Fixed-rule agents record decisions and refusals.",
            },
            {
              icon: ShieldCheck,
              title: "Review before sharing",
              text: "Human sign-off comes before the family view.",
            },
          ].map((s, i) => (
            <div className="process-item" key={s.title}>
              <div className="process-top">
                <s.icon className="process-icon" strokeWidth={1.3} />
                <span className="process-number">0{i + 1} · illustrative</span>
              </div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="section container">
        <div className="report-grid">
          {[
            {
              path: "/clinician" as const,
              title: "For the clinical team",
              text: "The gaps come first. Review source assertions and sign off the selected profile.",
            },
            {
              path: "/family" as const,
              title: "For the family",
              text: "A short explanation, honest unknowns and questions for the clinic.",
            },
            {
              path: "/evidence" as const,
              title: "For a closer look",
              text: "Public record fields, separate medicine facts and exact-claim evidence.",
            },
            {
              path: "/business" as const,
              title: "How this could become a service",
              text: "Hypotheses, risks and planned steps before any patient use. Planned, not built.",
            },
            {
              path: "/second-opinion" as const,
              title: "Second opinion, planned",
              text: "Parents can ask for a clinician-reviewed explanation of a sample. This is planned, not built.",
            },
          ].map((r) => (
            <Link key={r.path} className="report-card" to={r.path}>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
              <span className="text-link">
                Open view
                <ArrowUpRight className="size-3" />
              </span>
            </Link>
          ))}
        </div>
      </section>
      <div className="container"><AppLimits /></div>
    </>
  );
}
function Replay() {
  const { profile: p } = useProfile();
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    setPosition(0);
    setPlaying(false);
  }, [p]);
  useEffect(() => {
    if (!playing || !p) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPosition(p.runLog.events.length);
      setPlaying(false);
      return;
    }
    if (position >= p.runLog.events.length) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setPosition((i) => i + 1), 140);
    return () => clearTimeout(timer);
  }, [playing, position, p]);
  if (!p) return null;
  return (
    <section className="console-replay">
      <div className="console-header">
        <h2>Recorded skill console · Case {p.caseId}</h2>
        <div>
          <Button
            variant="ghost"
            size="icon"
            aria-label={playing ? "Pause replay" : "Play recorded replay"}
            onClick={() => {
              if (position === p.runLog.events.length) setPosition(0);
              setPlaying(!playing);
            }}
          >
            {playing ? <Pause /> : <Play />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Reset replay"
            onClick={() => {
              setPosition(0);
              setPlaying(false);
            }}
          >
            <RotateCcw />
          </Button>
        </div>
      </div>
      <p className="console-label">Replay of run {p.runLog.recordedAt}, from the recorded log.</p>
      <div className="console-lines" role="log">
        {position === 0 ? (
          <p>Recorded log ready. No live execution.</p>
        ) : (
          p.runLog.events.slice(0, position).map((e, i) => (
            <p key={i}>
              <span>+{e.offsetMs} ms</span>
              <span>
                {e.message}
                {e.durationMs !== null ? ` · measured ${e.durationMs} ms` : ""}
              </span>
            </p>
          ))
        )}
      </div>
      <div className="console-footer">
        <span>
          {position}/{p.runLog.events.length} recorded events
        </span>
        <span>Real recorded timings. Replay pacing illustrative.</span>
      </div>
    </section>
  );
}
export function WalkthroughPage() {
  const { profile: p } = useProfile();
  return <>
    <Heading title="From record to review." description="Follow the recorded handoffs for this public sample, then review the evidence before opening its family explanation." />
    <div className="container page-content">
      <PoweredByClawBio />
      {!p ? <Loading /> : <><JourneyNav /><ProfileNotice /><AgentFlow /><AgentTeam /><TravellingReport />
        <p className="selection-rule">{LIBRARY_SELECTION_RULE}</p><p className="data-note">{LIBRARY_NOTE}</p>
        <details className="recorded-console-details"><summary>Full recorded console</summary><Replay /></details>
        <ReviewNext />
        <Button asChild variant="outline"><Link to="/family">Show me the released family view<ArrowRight /></Link></Button>
      </>}
    </div>
  </>;
}
export function EvidencePage() {
  const { profile: p } = useProfile();
  return (
    <>
      <Heading
        title="What the evidence actually says."
        description="The source statement, the agent check and the missing evidence are three different things. This view keeps them apart."
      />
      <div className="container page-content">
        {!p ? (
          <Loading />
        ) : (
          <>
            <JourneyNav />
            <ProfileNotice />
            <RecordFacts />
            {p.gene === "CFTR" && <CfMedicineFacts />}
            {p.variants.map((v) => (
              <article className="evidence-card mt-7" key={v.id}>
                <div className="evidence-card-title">
                  <div>
                    <h2>{v.gene}</h2>
                    <p>{v.name}</p>
                    <a href={v.url ?? "#"} className="text-link" target="_blank" rel="noreferrer">
                      {v.accession}
                      <ArrowUpRight className="size-3" />
                    </a>
                  </div>
                  <Tag warning={v.agentOutcome === "not assessed"}>{v.agentOutcome}</Tag>
                </div>
                <div className="evidence-body">
                  <h3>Source statement</h3>
                  <FactButton
                    text={`ClinVar reports ${v.sourceClassification} for ${v.accession}.`}
                    sourceIds={["clinvar-" + p.caseId]}
                  />
                  <h3>Independent agent check / {v.agentOutcome}</h3>
                  <p>
                    {v.agentReason ??
                      "No engine call: explicit variant bases or positions are missing."}
                  </p>
                  <h3>Real sequence position</h3>
                  <FactButton
                    text={`${p.gene} position ${v.position}; reference ${v.reference}; alternate ${v.alternate}.`}
                    sourceIds={["clinvar-" + p.caseId]}
                  />
                  <p className="data-note">
                    {v.assembly} · ClinVar, {v.fetchedAt}
                  </p>
                  <h3>Population frequency</h3>
                  <p>{v.frequencyNote}</p>
                  {p.gene !== "CFTR" && <><h3>Medicine / three separate facts</h3>
                  <div className="medicine-facts">
                    {v.medicine.facts.map((f) => (
                      <div className="medicine-fact" key={f.label}>
                        <FactButton text={f.label + ": " + f.value} />
                      </div>
                    ))}
                    <div className="medicine-fact">
                      <FactButton text={"Medicine access in Qatar: " + v.medicine.qatar} />
                    </div>
                  </div></>}
                  <h3>Phase and symptoms</h3>
                  <p>{v.phaseNote}</p>
                  <p>{v.symptomNote}</p>
                  <h3>What would change the assessment</h3>
                  <p>
                    Independently verified evidence, actual test information and a clinical review.
                    No patient genotype or symptom history is assumed.
                  </p>
                </div>
              </article>
            ))}
            {p.selection.missing && <p>{p.selection.missing}</p>}
            <ReviewNext />
          </>
        )}
      </div>
    </>
  );
}
export function ClinicianPage() {
  const { profile: p, unlocked, approve, revoke } = useProfile();
  const [checks, setChecks] = useState<boolean[]>([false, false, false, false]);
  useEffect(() => { setChecks([false, false, false, false]); }, [p]);
  return <>
    <Heading title="Review before sharing." description="Read the source statement, inspect the agent's limits and check available guidance. The family explanation stays locked until all four checks are ticked." />
    <div className="container page-content">
      {!p ? <Loading /> : <>
        <JourneyNav /><ProfileNotice />
        <div className="review-overview"><div><div className="eyebrow">Selected public record</div><h2>{p.gene} · {p.accession}</h2><p>{p.condition}</p></div><Tag warning>{p.outcome}</Tag></div>
        <div className="notice">Internal hospital tool. Designed for the hospital's own server. This prototype uses public records only. In the hospital version, this file stays inside the hospital network.</div>
        <RecordFacts />
        <section className="clinical-review-section"><h2>What the source says</h2><SourceVsAgent />
          <Claim text={`ClinVar reports ${p.sourceClassification} for ${p.accession}.`} sourceIds={["clinvar-" + p.caseId]} />
          <Claim text={`The condition field in ${p.accession} is ${p.condition}.`} sourceIds={["clinvar-" + p.caseId]} />
          <p>A source classification is not a new clinical conclusion about a person.</p>
        </section>
        <section className="clinical-review-section"><h2>What the agents could not conclude</h2>
          {p.variants.map((variant) => <div key={variant.id}><Claim text={variant.agentReason ?? "Explicit bases or position are missing; no engine call was made."} record={`data/runs/${p.accession}.json`} /></div>)}
          <ul>{p.limitations.map((limit) => <li key={limit}>{limit}</li>)}</ul>
          <Button variant="outline" asChild><Link to="/evidence">Inspect the evidence<ArrowUpRight /></Link></Button>
        </section>
        <section className="review-release"><div><div className="eyebrow">Four checks for this public-record example</div><h2>{unlocked ? "Four checks recorded for this example." : "The family explanation is locked."}</h2><p><strong>Demonstration only. Ticking these boxes in this prototype does not approve any real case.</strong></p></div>
          <div className="review-checklist">{REVIEW_CHECKS.map((label, position) => <label key={label}><Checkbox checked={checks[position] ?? false} onCheckedChange={(checked) => setChecks((current) => current.map((value, index) => index === position ? checked === true : value))} />{label}</label>)}</div>
          <div className="signoff-action">{unlocked ? <><Button asChild><Link to="/family">Open family explanation<ArrowRight /></Link></Button><Button variant="outline" size="icon" aria-label="Reset checks" onClick={revoke}><RotateCcw /></Button></> : <Button disabled={!reviewComplete(checks)} onClick={() => approve(checks)}><Check />Record four checks</Button>}</div>
        </section>
      </>}
    </div>
  </>;
}
export function FamilyPage() {
  const { profile: p, unlocked, approval } = useProfile();
  const sourceIds = p ? ["clinvar-" + p.caseId] : [];
  return <>
    <Heading title="A story to discuss together." description="A plain-language view of the selected public record, with clear limits and questions." />
    <div className="container page-content">
      {p && <JourneyNav />}
      {p && <section className="care-section"><h2>What was found</h2>
        <p><strong>What was identified:</strong> a change in the {p.gene} gene, public record {p.accession}. ClinVar lists it as {p.sourceClassification}.</p>
        <p><strong>More about it:</strong> {!p.condition || /not provided|not specified/i.test(p.condition) ? "This public record does not name a linked condition." : `The public record links it to ${p.condition}.`} What this means for a child is a conversation with the care team.</p>
        <p><strong>Where it was found:</strong> {p.variants[0]?.position ? `chromosome ${p.variants[0].chromosome}, position ${p.variants[0].position.toLocaleString("en-US")} (${p.variants[0].assembly})` : "the exact position is not given in this record"}, inside the {p.gene} gene.</p>
        <PositionPlot gene={p.gene} position={p.variants[0]?.position ?? null} />
      </section>}
      <FamilyLearningPath />
      {p && <>
        <WordsUsedHere />
        {!unlocked && <section className="care-section"><h2>Family report preview</h2><p>The public-record layout and charts are available now. The reviewed explanation, care guidance and final PDF require all four clinician review checks. Review is held only for this visit; refreshing or changing the record clears it.</p><Button asChild variant="outline"><Link to="/report">Preview the report with charts<ArrowRight /></Link></Button></section>}
      </>}
      {!p ? <Loading /> : !unlocked ? <div className="family-lock"><div className="lock-orbit"><LockKeyhole /></div><h2>The reviewed family explanation awaits four checks.</h2><p>The public story and charts above remain available. All four checks for {p.gene} · {p.accession} are required before its reviewed family explanation, guidance and final PDF open. This is not a real patient's result.</p><Button asChild><Link to="/clinician">Open the four checks<ArrowRight /></Link></Button></div> : <div className="family-story unlock-animation">
        <h2>Four checks recorded on {approval?.reviewedAt?.slice(0, 10)}</h2><p className="data-note">Demonstration only. These checks do not approve any real case.</p>
        <div className="notice"><LockKeyholeOpen className="size-4" />Review recorded for {p.gene} · {p.accession}. No real patient data.</div>
        <p className="family-plain-intro">Here is what the public record says, in plain words.</p>
        <section className="family-section"><span className="rank-number">01</span><div><h2>What was looked at</h2><p>This story follows public <Glossary term="ClinVar" definition="A public archive of reports about genetic variants and their reported relationships to conditions.">ClinVar</Glossary> record {p.accession} for a <Glossary term="variant" definition="A difference in a genetic sequence.">variant</Glossary> in the <Glossary term="gene" definition="A stretch of DNA with a role in making or regulating a product such as a protein.">{p.gene}</Glossary> gene. It is not a test result for a person.</p></div></section>
        <section className="family-section"><span className="rank-number">02</span><div><h2>What the public record says</h2><Claim text={`ClinVar reports ${p.sourceClassification} for ${p.accession}.`} sourceIds={sourceIds}>ClinVar reports <Glossary term="source classification" definition="The wording submitted to the public record, kept separate from GENEPATH's independent check.">{p.sourceClassification}</Glossary> for {p.accession}.</Claim><p>The <Glossary term="condition" definition="A health-related name supplied in the public record, not a finding about a person.">condition</Glossary> field is <Glossary term={p.condition} definition="The condition wording exactly as supplied in this ClinVar record.">{p.condition}</Glossary>. This wording does not say what the change means for a particular person.</p></div></section>
        <section className="family-section"><span className="rank-number">03</span><div><h2>What remains unknown</h2><p>No personal <Glossary term="genotype" definition="The genetic findings recorded for a person or sample.">genotype</Glossary>, symptoms, <Glossary term="phase" definition="Whether two changes are on the same or different copies of a gene.">phase</Glossary> or verified population frequency was provided.</p><p>The independent check is <Glossary term="not assessed" definition="GENEPATH did not have enough independently verified evidence to make its own assessment.">{p.outcome}</Glossary>. That does not change the source classification; it means this separate check is incomplete.</p></div></section>
        <Button asChild variant="outline"><Link to="/cf">Learn about CF from checked sources<ArrowRight /></Link></Button>
        <FamilyReportButtons />
        {p.gene === "CFTR" && <Button asChild variant="outline"><Link to="/cf-checklist">Build a family question list<ArrowRight /></Link></Button>}
        <div className="family-evidence-link"><Button asChild variant="outline"><Link to="/evidence">Read the same evidence<ArrowUpRight /></Link></Button><span className="data-note">Same accession. Same source statements. No added conclusions.</span></div>
      </div>}
    </div>
  </>;
}
function HandoffGraph() {
  const { profile: p } = useProfile();
  if (!p) return null;
  return (
    <svg
      className="public-handoff-graph"
      viewBox="0 0 950 750"
      role="img"
      aria-label="Selected case recorded file handoffs"
    >
      {p.runLog.handoffs.map((h, i) => {
        const a = p.runLog.agents.findIndex((a) => a.id === h.from),
          b = p.runLog.agents.findIndex((a) => a.id === h.to);
        const x1 = a % 2 === 0 ? 235 : 700,
          y1 = 50 + Math.floor(a / 2) * 145,
          x2 = b % 2 === 0 ? 235 : 700,
          y2 = 50 + Math.floor(b / 2) * 145;
        const path = `M${x1},${y1 + 20} C${x1},${y1 + 65} ${x2},${y2 - 60} ${x2},${y2 - 25}`;
        return (
          <g key={i}>
            <path id={"public-handoff-" + i} className="handoff-line" d={path} />
            <text className="handoff-label" x={(x1 + x2) / 2} y={(y1 + y2) / 2 + 10}>
              {h.file}
            </text>
            <circle className="handoff-dot" r="4">
              <animateMotion dur="3s" begin={`${i * 0.3}s`} repeatCount="indefinite">
                <mpath href={"#public-handoff-" + i} />
              </animateMotion>
            </circle>
          </g>
        );
      })}
      {p.runLog.agents.map((a, i) => (
        <g key={a.id}>
          <rect
            className={`handoff-node ${a.human ? "human-node" : ""}`}
            x={i % 2 === 0 ? 150 : 615}
            y={25 + Math.floor(i / 2) * 145}
            width="170"
            height="50"
            rx="4"
          />
          <text
            className="handoff-node-label"
            textAnchor="middle"
            x={i % 2 === 0 ? 235 : 700}
            y={55 + Math.floor(i / 2) * 145}
          >
            {a.name}
            {a.human ? " · HUMAN" : ""}
          </text>
        </g>
      ))}
    </svg>
  );
}
export function AgentsPage() {
  const { profile: p } = useProfile();
  const [open, setOpen] = useState<string | null>("classification");
  useEffect(() => setOpen("classification"), [p]);
  return (
    <>
      <Heading
        title="Meet the evidence team."
        description="Recorded roles, real tool timings and file handoffs for the selected public record. Sign-off is a human review, not an agent."
      />
      <div className="container page-content">
        <CaseSelector /><AgentTeam />
        <CfDecoder />
        {!p ? (
          <Loading />
        ) : (
          <>
            <div className="notice">
              These agents follow fixed rules and tools. No language model decides anything in this
              build.
            </div>
            <AgentFlow />
            <div className="agents-intro">
              <div>
                <h2>Files move. Evidence stays attached.</h2>
                <p>
                  Agents do not chat. They pass results through a shared file. Every card below
                  comes from case {p.caseId}'s recorded run log.
                </p>
              </div>
              <p className="data-note">
                {p.runLog.recordedAt}
                <br />
                {p.runLog.durationMs} ms · measured run duration
              </p>
            </div>
            <details className="handoff-details">
              <summary>Recorded handoff graph</summary>
              <HandoffGraph />
              <p className="data-note">
                Animation is a replay of this case's file handoffs, not current execution.
              </p>
            </details>
            <div className="agent-grid">
              {p.runLog.agents.map((a) => (
                <article className={`agent-card ${a.human ? "human-agent" : ""}`} key={a.id}>
                  <div className="agent-card-top">
                    <Tag>{a.status}</Tag>
                    <span className="data-note">{a.durationMs} ms</span>
                  </div>
                  <h2>
                    {a.name}
                    {a.human && <span className="human-label">Human, not an agent</span>}
                  </h2>
                  <FactButton text={a.role} record={`result_${p.caseId}.json#runLog`} />
                  <div className="agent-tools">
                    {a.tools.map((t) =>
                      t.url ? (
                        <a key={t.name} href={t.url} target="_blank" rel="noreferrer">
                          {t.name}
                          <ArrowUpRight className="size-3" />
                          <span>{t.version}{t.url ? " · MIT" : ""}</span>
                        </a>
                      ) : (
                        <p key={t.name}>
                          {t.name}
                          <span>{t.version}{t.url ? " · MIT" : ""}</span>
                        </p>
                      ),
                    )}
                  </div>
                  <div className="agent-file-grid">
                    <div>
                      <h3>Received</h3>
                      {a.received.map((f) => (
                        <p key={f}>{f}</p>
                      ))}
                    </div>
                    <div>
                      <h3>Produced</h3>
                      {a.produced.map((f) => (
                        <p key={f}>{f}</p>
                      ))}
                    </div>
                  </div>
                  <div className="agent-decisions">
                    <h3>Decided</h3>
                    {a.decisions.map((d, i) => (
                      <FactButton key={i} text={d} record={`result_${p.caseId}.json#runLog`} />
                    ))}
                    <h3>Declined to decide</h3>
                    {a.declined.map((d, i) => (
                      <FactButton key={i} text={d} record={`result_${p.caseId}.json#runLog`} />
                    ))}
                  </div>
                  <div className="agent-card-bottom">
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-expanded={open === a.id}
                      onClick={() => setOpen(open === a.id ? null : a.id)}
                    >
                      Why
                      <ChevronDown />
                    </Button>
                    <span className="data-note">No language model</span>
                  </div>
                  {open === a.id && (
                    <div className="why-panel">
                      {a.why.map((w, i) => (
                        <div key={i}>
                          <h4>{w.rule}</h4>
                          <FactButton text={w.decision} record={`result_${p.caseId}.json#runLog`} />
                          <FactButton text={w.reason} record={`result_${p.caseId}.json#runLog`} />
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
            <p className="data-note mt-7">{p.runLog.timingNote}</p>
          </>
        )}
      </div>
    </>
  );
}
function SourceList() {
  const { profile: p } = useProfile();
  if (!p) return null;
  return (
    <div className="source-list">
      {orderSources(p.sources).map((s) => (
        <article className="source-row" data-source-id={s.id} key={s.id}>
          <div>
            <h3>
              <FactButton text={s.verificationClaim} sourceIds={[s.id]}>
                {s.name}
              </FactButton>
            </h3>
            <p>
              {s.region} · {s.fetchedAt}
              <br />
              {s.version}
            </p>
          </div>
          <div>
            <a className="source-url" href={s.url} target="_blank" rel="noreferrer">
              {s.url}
              <ArrowUpRight className="inline size-3" />
            </a>
            <p>{s.license}</p>
            <p>{s.note}</p>
          </div>
          <FactButton text={s.verificationClaim} sourceIds={[s.id]}>
            <span
              className={`verification-badge ${verificationBadge(s) === "Verified" ? "is-verified" : ""}`}
            >
              {verificationBadge(s)}
            </span>
          </FactButton>
        </article>
      ))}
    </div>
  );
}
export function SourcesPage() {
  return (
    <>
      <Heading
        title="Sources, with their limits."
        description="Qatar institutions first, then Qatar-authored paper metadata and international records. Exact claim verification is separate from source access."
      />
      <div className="container page-content">
        <PoweredByClawBio />
        <CaseSelector />
        <SourceList />
      </div>
    </>
  );
}
export function PublicDataPage() {
  const { profile: p } = useProfile();
  return (
    <>
      <Heading
        title="The source behind the statement."
        description="Each selected case retains its actual accession, raw API response, review status and the declared selection trace."
      />
      <div className="container page-content">
        <CaseSelector />
        <DatasetCounts />
        <p className="selection-rule">{LIBRARY_SELECTION_RULE}</p>
        {!p ? <Loading /> : null}
        {p && (
          <>
            <RecordFacts />
            <RawLibraryFile />
            <ResearchDataPanel />
            <ClassBars geneScopeNote />
            <PositionPlot gene={p.gene} position={p.variants[0]?.position ?? null} />
            <div className="notice">
              A source classification is not a new clinical conclusion. No frequencies, patient
              symptom terms or read counts are invented.
            </div>
            <h2 className="text-xl mt-9 mb-4">Selection trace</h2>
            <div className="table-wrap">
              <table className="skills-table">
                <thead>
                  <tr>
                    <th>Record UID</th>
                    <th>Source classification</th>
                    <th>Review status</th>
                    <th>Qualifies</th>
                  </tr>
                </thead>
                <tbody>
                  {p.selection.checked.map((r) => (
                    <tr key={r.uid}>
                      <td>{r.uid}</td>
                      <td>{r.classification}</td>
                      <td>
                        {r.reviewStatus} · {r.reviewStars} stars
                      </td>
                      <td>{r.qualifies ? "Qualifying record" : "Excluded"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <h2 className="text-xl mt-9">Source register</h2>
            <SourceList />
          </>
        )}
      </div>
    </>
  );
}
export function CasesPage() {
  const { profile: p } = useProfile();
  return (
    <>
      <Heading
        title="Four genes. Public records."
        description="Profiles A to D are constructed from independently selected public records, not real patients or invented genetic changes."
      />
      <div className="container page-content">
        <CaseSelector />
        <ProfileNotice />
        {p && (
          <>
            <RecordFacts />
            <JourneyNav />
            <section className="mt-9">
              <h2 className="text-2xl font-medium mb-4">Why these genes?</h2>
              <p className="text-sm text-muted-foreground leading-8">
                CFTR, PAH, SMN1 and DMD are linked to the four conditions in this project brief.
                Their public variant records can be checked directly. No patient histories or
                clinical similarity network are invented for these profiles.
              </p>
              <Link className="text-link mt-5" to="/run">
                Follow this record
                <ArrowRight className="size-3" />
              </Link>
            </section>
          </>
        )}
      </div>
    </>
  );
}
const pitch = [
  [
    "The problem",
    "A genetic result arrives as codes. Families wait, search online and find conflicting answers. The explanation should arrive in the family's own language, with its sources and its gaps shown.",
  ],
  [
    "Four genes, open records",
    "CFTR, PAH, SMN1 and DMD represent the four conditions in the project brief. A declared rule chooses the first qualifying public record for each gene, not the most convenient outcome.",
  ],
  [
    "The evidence path",
    "Fixed-rule agents read source fields, run available tools and record what they decline to conclude. A public source classification is distinct from an agent outcome.",
  ],
  [
    "What a hospital gets",
    "The proposed hospital path is a faster explanation, gaps shown first and human sign-off before the family view. These are proposed benefits, not measured outcomes. Its own data would stay inside its network.",
  ],
  [
    "Early detection, carefully stated",
    "GENEPATH does not replace newborn screening. It makes a genetic result understandable once it arrives. Screening coverage differs by condition and programme; a claim that all four conditions are routinely screened has not been verified here. No survival benefit is asserted.",
  ],
  [
    "What is working",
    "Four public-record files drive case-specific reports, measured agent logs and exact-claim drawers. Missing sequence details and incomplete evidence stay missing. A real hospital deployment and regulatory review have not happened.",
  ],
  [
    "The next conversation",
    "A hospital pilot would need a signed agreement, the required consent, data protection review and a real clinical workflow. This public site collects no personal data.",
  ],
];
export function PitchPage() {
  return (
    <>
      <Heading
        title="From codes to understanding."
        description="Why GENEPATH follows evidence before conclusions, using public records rather than patient data."
      />
      <div className="container page-content pitch-grid">
        <aside className="pitch-sidebar">
          <strong>A clearer path.</strong>
          <p>
            Agents for Precision Health
            <br />
            Sidra Medicine, Doha
            <br />5 &amp; 6 December 2026
          </p>
          <p className="data-note mt-4">
            Event details from the project brief, 2026. Judging criteria were not supplied.
          </p>
        </aside>
        <div>
          {pitch.map(([title, text], i) => (
            <section className="pitch-section" key={title}>
              <div className="eyebrow">0{i + 1} / The story</div>
              <h2 className="mt-4">{title}</h2>
              <p>{text}</p>
              {i === 6 && <p>A business view, with the risks and steps before any patient use, is on <Link className="text-link" to="/business">/business</Link>.</p>}
            </section>
          ))}
          <Link className="report-card block" to="/business">
            <span className="pill warning">Planned, not built</span>
            <h3 className="mt-4">How this could become a service</h3>
            <p>Hypotheses to test and requirements before patient use.</p>
            <span className="text-link">Open business view <ArrowUpRight className="size-3" /></span>
          </Link>
          <PitchLanguage />
        </div>
      </div>
    </>
  );
}
export function AboutPage() {
  return (
    <>
      <Heading
        title="The data stays inside."
        description="Public references can come into an approved hospital environment. Its patient records would stay inside its own network."
      />
      <div className="container page-content">
        <ProfileNotice />
        <AppLimits />
        <div className="about-path">
          {[
            {
              icon: Database,
              title: "Public evidence comes in",
              text: "Reviewed references carry source URLs, dates, versions and usage terms.",
            },
            {
              icon: ShieldCheck,
              title: "Hospital records stay in",
              text: "A future deployment would use approved internal files. This public prototype uses no patient data.",
            },
            {
              icon: FileCheck2,
              title: "People review the result",
              text: "A case-bound review precedes the family view. The current constructed review is not a real clinical approval.",
            },
          ].map((s) => (
            <section key={s.title}>
              <s.icon className="size-8 text-primary" />
              <h2>{s.title}</h2>
              <p>{s.text}</p>
            </section>
          ))}
        </div>
        <PitchHonest />
        <section className="pitch-section">
          <h2>Evidence before conclusions.</h2>
          <p>
            A genetic result needs context. GENEPATH exposes the remaining gaps and keeps source
            assertions distinct from independently established evidence.
          </p>
        </section>
        <section className="pitch-section">
          <h2>The reviewed hospital path</h2>
          <p>
            Real use needs a signed agreement, consent, clinical review and a data protection review
            under Qatar's PDPPL. Hospital deployment and regulatory review have not happened.
          </p>
        </section>
        <section className="pitch-section">
          <h2>No personal data collected</h2>
          <p>
            No login, chat, account or persistent form. Variant files are checked only in browser
            memory and are not sent to a server or retained. Constructed review state lives only
            in this viewing session and is cleared when changing cases.
          </p>
        </section>
      </div>
    </>
  );
}
export function SkillsPage() {
  const [query, setQuery] = useState("");
  return (
    <>
      <Heading
        title="Built with ClawBio."
        description="Open-source tools with explicit execution status. Agent logs name the actual tool and version used in the selected case."
      />
      <div className="container page-content">
        <CaseSelector />
        <PoweredByClawBio />
        <p className="data-note">ClawBio logo used with permission.</p>
        <p className="selection-rule">{LIBRARY_SELECTION_RULE}</p>
        <section className="actual-skill-runs" aria-labelledby="actual-skills-title"><div className="eyebrow">Execution evidence</div><h2 id="actual-skills-title">Skills that actually ran</h2><div className="actual-skill-grid">
          <a href="https://clawbio.ai/skills.html#clinical-variant-reporter" target="_blank" rel="noreferrer"><strong>clinical-variant-reporter</strong><span>Version 0.1.0 · command acmg · MIT</span><p>The pinned classification engine ran for saved public records with explicit positions and bases. Incomplete independent evidence remains withheld.</p></a>
          <a href="https://clawbio.ai/skills.html#pubmed-summariser" target="_blank" rel="noreferrer"><strong>pubmed-summariser</strong><span>Version 0.2.0 · MIT</span><p>Four measured gene-level PubMed searches ran with abstract-opening summaries and no AI model. The results are not variant-matched evidence.</p></a>
        </div><div className="unavailable-steps"><h3>Steps not shown as skill executions</h3><ul><li>variant-annotation: does not run on Windows yet. Its CLI was not executed; GENEPATH parsed saved source fields.</li><li>Medicine steps in the 100 sample runs are recorded ClinPGx cache reads, not new skill executions.</li><li>Pathway relationships, HPO symptom terms and source-linked care guidance remain unavailable without verified records.</li></ul></div></section>
        <section className="care-section"><h2>Skill connections</h2><p>input file → pipeline → skill command → JSON output → checker → story. Each skill is called as a command, and its output is read back as JSON.</p></section>
        <section className="care-section"><h2>Not open source</h2><ul>{catalogue.filter((s) => s.license === "PROPRIETARY").map((s) => <li key={s.name}>{s.name} · {s.license}</li>)}</ul></section>
        <p className="data-note mb-5">
          Each licence is recorded from that skill's linked source, fetched 2026-12-04. variant-annotation: does not run on Windows yet.
          Its CLI was not executed. Catalogue entries alone do not establish tool performance.
        </p>
        <div className="toolbar">
          <h2 className="text-xl">Accessible catalogue</h2>
          <input
            className="search-input"
            aria-label="Search ClawBio skills"
            placeholder="Search skills"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="table-wrap">
          <table className="skills-table">
            <thead>
              <tr>
                <th>Skill</th>
                <th>Purpose, paraphrased</th>
                <th>Licence / date</th>
              </tr>
            </thead>
            <tbody>
              {catalogue
                .filter((s) =>
                  (s.name + " " + s.purpose).toLowerCase().includes(query.toLowerCase()),
                )
                .map((s) => (
                  <tr key={s.name}>
                    <td>
                      <a href={s.url} target="_blank" rel="noreferrer">
                        {s.name}
                        <ArrowUpRight className="size-3" />
                      </a>
                    </td>
                    <td>
                      {s.purpose.replace(/demo/gi, "public-record example").replace(/synthetic/gi, "constructed")}
                    </td>
                    <td>
                      <a className="text-link" href={s.url} target="_blank" rel="noreferrer">{s.license}</a> · {s.fetchedAt}{/dosage/i.test(s.purpose) && <strong className="block">Excluded from GENEPATH: gives dosing guidance</strong>}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
export function DownloadsPage() {
  const { profile: p } = useProfile();
  return (
    <>
      <Heading
        title="Take the evidence with you."
        description="The selected sample's independent result file, containing source fields, agent logs and exact-claim evidence."
      />
      <div className="container page-content">
        <CaseSelector /><p className="selection-rule">{LIBRARY_SELECTION_RULE}</p>
        {p && (
          <>
            <ProfileNotice />
            <div className="download-row">
              <div>
                <h2 className="font-mono">{p.accession}.json</h2>
                <p className="data-note">
                  Selected profile {p.gene} · {p.accession} · {p.createdAt}
                </p>
              </div>
              <Button asChild variant="outline">
                <a download href={`/data/runs/${p.accession}.json`}>
                  <Download />
                  Selected result
                </a>
              </Button>
            </div>
          </>
        )}
        {index.map((c) => (
          <div className="download-row" key={c.caseId}>
            <div>
              <h2 className="font-mono">
                result_{c.caseId}.json / {c.gene}
              </h2>
              <p className="data-note">
                {c.accession} · Agent outcome: {c.outcome} · {c.fetchedAt}
              </p>
            </div>
            <Button asChild size="icon" variant="outline">
              <a
                download
                href={`/downloads/profiles/result_${c.caseId}.json`}
                aria-label={`Download result_${c.caseId}.json`}
              >
                <Download />
              </a>
            </Button>
          </div>
        ))}
        <div className="download-row"><div><h2>Sample story report</h2><p className="data-note">Original 100-record station report; the added fixed DMD story has its own result file above.</p></div><Button asChild variant="outline"><a href="/downloads/sample-story-report.json" download><Download />Story report</a></Button></div>
        <div className="download-row"><div><h2>Input and skill execution report</h2><p className="data-note">Updated page paths, skills that ran and every unavailable input or evidence step.</p></div><Button asChild variant="outline"><a href="/downloads/input-addendum-report.json" download><Download />Input report</a></Button></div>
        <div className="download-row">
          <div>
            <h2>Challenge report</h2>
            <p className="data-note">Sources, outcomes, record accessions and limitations.</p>
          </div>
          <Button asChild size="icon" variant="outline">
            <a
              href="/downloads/challenge-report.md"
              download
              aria-label="Download challenge report"
            >
              <Download />
            </a>
          </Button>
        </div>
      </div>
    </>
  );
}

function PitchLanguage() {
  const { t } = useLang();
  return <section className="pitch-section"><h2 className="mt-4">{t("pitch.lang.title")}</h2><p>{t("pitch.lang.text")}</p><TranslationBadge /></section>;
}
