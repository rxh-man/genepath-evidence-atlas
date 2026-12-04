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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useProfile, type CaseId, type Profile } from "./profile-context";
import { FactButton } from "./evidence-drawer";
import { Helix, Owl } from "./visuals";
import { orderSources, verificationBadge } from "@/lib/genepath/evidence-rules";
import catalogue from "@/lib/genepath/skills.json";
import index from "@/lib/genepath/profiles/index.json";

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
          <span className="data-note">
            {profile?.gene ?? "Loading record"} · {profile?.accession ?? "No accession"} ·{" "}
            {profile?.createdAt ?? ""}
          </span>
          <Tag>Research prototype</Tag>
        </div>
      </div>
    </div>
  );
}
function Loading() {
  return (
    <div className="container page-content">
      <p className="data-note">Loading the selected public record.</p>
    </div>
  );
}
export function CaseSelector() {
  const { caseId, select, profile } = useProfile();
  return (
    <section className="case-selector">
      <div className="case-selector-top">
        <h2>Choose a public-record profile.</h2>
        <span className="data-note">ClinVar snapshot · {index[0]?.fetchedAt}</span>
      </div>
      <div className="case-selector-grid">
        {index.map((c) => (
          <Button
            key={c.caseId}
            variant="outline"
            className={`case-select-card ${caseId === c.caseId ? "is-selected" : ""}`}
            onClick={() => select(c.caseId as CaseId)}
            aria-pressed={caseId === c.caseId}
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
      <p className="selection-rule">
        <strong>Declared selection rule:</strong>{" "}
        {profile?.selectionRule ??
          "For CFTR, PAH, SMN1 and DMD, take the first ClinVar API record in returned order with a germline classification and at least one review star. No outcome-based selection."}
      </p>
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
            as codes. <em>Families need clarity.</em>
          </h1>
          <p className="hero-description">
            Families wait, search online and find conflicting answers. Clinical teams have little
            time to explain every gap. GENEPATH follows public genetic evidence toward a clearer
            explanation.
          </p>
          <div className="hero-buttons">
            <Button className="hero-button" asChild>
              <Link to="/run">
                Explore the public records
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
            ClawBio ↗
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
              text: "The first qualifying record, chosen by a declared rule.",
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
    </>
  );
}
function DNA({ className = "" }: { className?: string }) {
  return (
    <svg className={`variant-dna ${className}`} viewBox="0 0 50 30" aria-hidden="true">
      <path
        d="M3 5C15 28 35 2 47 25M3 25C15 2 35 28 47 5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      {[8, 16, 25, 34, 42].map((x) => (
        <path key={x} d={`M${x} 9v12`} stroke="currentColor" />
      ))}
    </svg>
  );
}
const stepIds = ["input", "annotation", "classification", "medicine", "case", "checker", "writer"];
function Magnifier({ step }: { step: number }) {
  const { profile: p } = useProfile();
  const [factCount, setFactCount] = useState(0);
  useEffect(() => {
    setFactCount(0);
    if (step !== 3) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setFactCount(3);
      return;
    }
    const timer = setInterval(() => setFactCount((n) => Math.min(3, n + 1)), 350);
    return () => clearInterval(timer);
  }, [step, p]);
  if (!p) return null;
  const agent = p.runLog.agents.find((a) => a.id === stepIds[step]);
  return (
    <div className={`variant-magnifier step-tone-${step}`}>
      <div className="magnifier-top">
        <DNA />
        <span>{agent?.name} reads the public record</span>
        <Tag>Schematic, not to scale</Tag>
      </div>
      {p.variants.length ? (
        p.variants.map((v) => (
          <div className="magnifier-record" key={v.id}>
            <h3>
              {p.gene} / {v.accession}
            </h3>
            <FactButton
              text={`${p.gene} position ${v.position}; reference ${v.reference}; alternate ${v.alternate}.`}
              sourceIds={["clinvar-" + p.caseId]}
            >
              <span className="sequence-bases">
                <span>{v.reference ?? "Not available"}</span>
                <ArrowRight className="size-4" />
                <span>{v.alternate ?? "Not available"}</span>
              </span>
            </FactButton>
            <p className="data-note">
              {v.assembly ?? "Assembly not provided"} · chr {v.chromosome ?? "?"} · position{" "}
              {v.position ?? "not provided"} · ClinVar, {v.fetchedAt}
            </p>
            {step === 2 && (
              <div className="magnifier-rule">
                <h4>Rule applied to this variant</h4>
                <p>{agent?.why[0]?.rule}</p>
                <FactButton
                  text={v.agentReason ?? "No engine call: explicit position or bases missing."}
                  record={`result_${p.caseId}.json`}
                />
              </div>
            )}
            {step === 3 && (
              <div className="medicine-facts">
                {v.medicine.facts.slice(0, factCount).map((f) => (
                  <div className="medicine-fact medicine-appears" key={f.label}>
                    <FactButton text={f.label + ": " + f.value} />
                  </div>
                ))}
                <p className="data-note">Medicine access in Qatar: NOT VERIFIED</p>
              </div>
            )}
          </div>
        ))
      ) : (
        <p>No qualifying variant entry. {p.selection.missing}</p>
      )}
    </div>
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
  const [step, setStep] = useState(0);
  const [previous, setPrevious] = useState(0);
  useEffect(() => {
    setStep(0);
    setPrevious(0);
  }, [p]);
  function change(n: number) {
    setPrevious(step);
    setStep(n);
  }
  const agent = p?.runLog.agents.find((a) => a.id === stepIds[step]);
  return (
    <>
      <Heading
        title="Follow the public record."
        description="Choose a profile and watch its real variant move through the recorded steps. Source assertions and agent outcomes remain distinct."
      />
      <div className="container page-content">
        <CaseSelector />
        {!p ? (
          <Loading />
        ) : (
          <>
            <Replay />
            <div className="variant-step-track">
              {stepIds.map((id, i) => (
                <Button
                  key={id}
                  variant="ghost"
                  className={step === i ? "selected" : ""}
                  onClick={() => change(i)}
                  aria-label={`Step ${i + 1}: ${p.runLog.agents.find((a) => a.id === id)?.name}`}
                >
                  <span>{i + 1}</span>
                  {p.runLog.agents.find((a) => a.id === id)?.name}
                </Button>
              ))}
              <div
                key={`${p.caseId}-${previous}-${step}`}
                className={`travelling-variant travel-from-${previous} travel-to-${step}`}
              >
                <DNA />
              </div>
            </div>
            <Magnifier step={step} />
            <section className="flow-detail mt-8">
              <div className="flex justify-between gap-4">
                <h2>{agent?.name}</h2>
                <Tag>{agent?.status}</Tag>
              </div>
              <p>{agent?.role}</p>
              <div className="detail-row">
                <h3>Received / produced</h3>
                <p className="font-mono">
                  {agent?.received.join(", ")} → {agent?.produced.join(", ")}
                </p>
              </div>
              <div className="detail-row">
                <h3>Decision and reason</h3>
                {agent?.why.map((w, i) => (
                  <div key={i}>
                    <FactButton text={w.decision} record={`result_${p.caseId}.json`} />
                    <p>{w.reason}</p>
                  </div>
                ))}
              </div>
              <div className="flex justify-between mt-6">
                <Button variant="outline" disabled={step === 0} onClick={() => change(step - 1)}>
                  Previous
                </Button>
                {step < 6 ? (
                  <Button onClick={() => change(step + 1)}>
                    Next step
                    <ArrowRight />
                  </Button>
                ) : (
                  <Button asChild>
                    <Link to="/clinician">
                      Review this case
                      <ArrowRight />
                    </Link>
                  </Button>
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </>
  );
}
export function EvidencePage() {
  const { profile: p } = useProfile();
  return (
    <>
      <Heading
        title="Evidence, without the guesswork."
        description="The public record's classification is shown as a source assertion, alongside the separate agent outcome and all remaining gaps."
      />
      <div className="container page-content">
        <CaseSelector />
        {!p ? (
          <Loading />
        ) : (
          <>
            <ProfileNotice />
            <RecordFacts />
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
                  <h3>Agent outcome / {v.agentOutcome}</h3>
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
                  <h3>Medicine / three separate facts</h3>
                  <div className="medicine-facts">
                    {v.medicine.facts.map((f) => (
                      <div className="medicine-fact" key={f.label}>
                        <FactButton text={f.label + ": " + f.value} />
                      </div>
                    ))}
                    <div className="medicine-fact">
                      <FactButton text={"Medicine access in Qatar: " + v.medicine.qatar} />
                    </div>
                  </div>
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
          </>
        )}
      </div>
    </>
  );
}
export function ClinicianPage() {
  const { profile: p, unlocked, approve, revoke } = useProfile();
  const [dialog, setDialog] = useState(false);
  useEffect(() => setDialog(false), [p]);
  return (
    <>
      <Heading
        title="The gaps come first."
        description="Review the selected public-record profile, its source classification and the limits of the agent result before sharing the family view."
      />
      <div className="container page-content">
        <CaseSelector />
        {!p ? (
          <Loading />
        ) : (
          <>
            <ProfileNotice />
            <RecordFacts />
            <div className="clinician-summary">
              <div>
                <h2 className="text-xl">
                  Case {p.caseId} / {p.gene}
                </h2>
                <p>{p.outcome}. No patient genotype, read counts or symptoms provided.</p>
              </div>
              <div className="signoff-action">
                {unlocked ? (
                  <>
                    <Tag>Review recorded for this case</Tag>
                    <Button asChild>
                      <Link to="/family">
                        Family view
                        <ArrowRight />
                      </Link>
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label="Reset sign-off"
                      onClick={revoke}
                    >
                      <RotateCcw />
                    </Button>
                  </>
                ) : (
                  <Button onClick={() => setDialog(true)}>
                    <FileCheck2 />
                    Sign off this profile
                  </Button>
                )}
              </div>
            </div>
            {p.variants.map((v) => (
              <article key={v.id} className="variant-row">
                <span className="rank-number">↳</span>
                <div className="variant-identity">
                  <h2>{v.gene}</h2>
                  <Tag>{v.agentOutcome}</Tag>
                  <a
                    href={v.url ?? "#"}
                    className="text-link mt-3"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {v.accession}
                  </a>
                </div>
                <div className="variant-detail">
                  <p>
                    <strong>Ranked here because:</strong> this is an actual entry from the first
                    qualifying record, with evidence gaps retained.
                  </p>
                  <p>
                    <strong>Not ranked higher because:</strong> no patient symptoms or independent
                    complete evidence set is supplied.
                  </p>
                  <p>
                    {v.agentReason ??
                      "No complete explicit sequence representation for an engine call."}
                  </p>
                  <p>{v.symptomNote}</p>
                  <Link className="text-link mt-3" to="/evidence">
                    Evidence trail
                    <ArrowUpRight className="size-3" />
                  </Link>
                </div>
              </article>
            ))}
          </>
        )}
      </div>
      <Dialog open={dialog} onOpenChange={setDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review case {p?.caseId}?</DialogTitle>
            <DialogDescription>
              This is a constructed clinician review of a public-record profile, not approval of a
              real patient's test.
            </DialogDescription>
          </DialogHeader>
          <p className="text-sm text-muted-foreground leading-7">
            The source classification remains separate from the agent outcome. Missing patient
            evidence and medicine facts stay visible. Switching cases resets this review.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                approve();
                setDialog(false);
              }}
            >
              <Check />
              Confirm profile review
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
export function FamilyPage() {
  const { profile: p, unlocked } = useProfile();
  return (
    <>
      <Heading
        title="A clearer story, together."
        description="A short account of the selected public record, reviewed before sharing."
      />
      <div className="container page-content">
        <CaseSelector />
        <div className="family-header-owl">
          <Owl />
          <span className="data-note">
            Ollie looked at the evidence. Here is what it shows and what it cannot show yet.
          </span>
        </div>
        {!p ? (
          <Loading />
        ) : !unlocked ? (
          <div className="family-lock">
            <div className="lock-orbit">
              <LockKeyhole />
            </div>
            <h2>Your results are being reviewed by your clinical team.</h2>
            <p>
              Case {p.caseId} is a public-record profile, not a real patient. Its family story stays
              locked until this case has a constructed clinician review.
            </p>
            <Button asChild>
              <Link to="/clinician">
                View the clinical review
                <ArrowRight />
              </Link>
            </Button>
          </div>
        ) : (
          <div className="family-story unlock-animation">
            <div className="notice">
              <LockKeyholeOpen className="size-4" />
              Review recorded for case {p.caseId}. No real patient data.
            </div>
            {[
              { title: "What we looked at", text: p.family.looked },
              { title: "What we found", text: p.family.found },
              { title: "What we still don't know", text: p.family.unknown },
            ].map((s, i) => (
              <section className="family-section" key={s.title}>
                <span className="rank-number">0{i + 1}</span>
                <div>
                  <h2>{s.title}</h2>
                  <p>{s.text}</p>
                </div>
              </section>
            ))}
            <section className="family-section">
              <span className="rank-number">04</span>
              <div>
                <h2>Questions for the clinic</h2>
                <ul>
                  {p.family.questions.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              </div>
            </section>
            <p className="data-note mt-5">
              Reading grade not assessed for this public-record story.
            </p>
          </div>
        )}
      </div>
    </>
  );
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
        <CaseSelector />
        {!p ? (
          <Loading />
        ) : (
          <>
            <div className="notice">
              These agents follow fixed rules and tools. No language model decides anything in this
              build.
            </div>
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
                          <span>{t.version}</span>
                        </a>
                      ) : (
                        <p key={t.name}>
                          {t.name}
                          <span>{t.version}</span>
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
        {p && (
          <>
            <RecordFacts />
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
                      <td>{r.qualifies ? "First qualifying record" : "Excluded"}</td>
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
            <Magnifier step={0} />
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
    "A genetic result arrives as codes. Families wait, search online and find conflicting answers. Clinical teams have little time to explain every gap.",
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
            </section>
          ))}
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
            No login, upload, chat or form. Selected profiles use public variant records.
            Constructed review state lives only in this viewing session and is cleared when changing
            cases.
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
        <p className="data-note mb-5">
          MIT-licensed catalogue, fetched 2026-12-04. Full variant-annotation CLI not executed.
          Catalogue entries alone do not establish tool performance.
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
                      {s.purpose.replace(/demo/gi, "example").replace(/synthetic/gi, "constructed")}
                    </td>
                    <td>
                      {s.license} · {s.fetchedAt}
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
        description="Independent result files for all four public-record profiles, containing source fields, agent logs and exact-claim evidence."
      />
      <div className="container page-content">
        <CaseSelector />
        {p && (
          <>
            <ProfileNotice />
            <div className="download-row">
              <div>
                <h2 className="font-mono">result_{p.caseId}.json</h2>
                <p className="data-note">
                  Selected profile {p.gene} · {p.accession} · {p.createdAt}
                </p>
              </div>
              <Button asChild variant="outline">
                <a download href={`/downloads/profiles/result_${p.caseId}.json`}>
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
