import { ClawBio } from "./clawbio-logo";
import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight, Check, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProfile } from "./profile-context";
import { FactButton } from "./evidence-drawer";
import { verificationBadge } from "@/lib/genepath/evidence-rules";
import research from "@/lib/genepath/research.json";

export function Claim({ text, sourceIds = [], record, children }: { text: string; sourceIds?: string[]; record?: string; children?: ReactNode }) {
  const { profile } = useProfile();
  const verified = profile?.verifiedClaims.find((claim) => claim.text === text);
  const badge = verificationBadge(verified);
  return <div className="story-claim">
    <FactButton text={text} sourceIds={sourceIds} record={record ?? null}>{children}</FactButton>
    <span className={`verification-badge ${badge === "Verified" ? "is-verified" : ""}`}>
      {badge === "Verified" && <Check className="size-3" />}{badge}
    </span>
  </div>;
}

export function JourneyNav() {
  const { profile, unlocked } = useProfile();
  const path = useRouterState({ select: (state) => state.location.pathname });
  if (!profile) return null;
  return <div className="journey-band">
    <div className="journey-record"><strong>{profile.gene}</strong><span>{profile.accession}</span></div>
    <nav aria-label="Selected sample views" className="journey-nav">
      <Button variant="ghost" asChild className={path === "/story" || path.startsWith("/samples/") ? "current" : ""}>
        <Link to="/story">Story</Link>
      </Button>
      {[
        { to: "/run" as const, label: "Agent run" },
        { to: "/evidence" as const, label: "Evidence" },
        { to: "/clinician" as const, label: "Clinical review" },
        { to: "/family" as const, label: "Family" },
      ].map((item) => <Button key={item.to} variant="ghost" asChild className={path === item.to ? "current" : ""}>
        <Link to={item.to}>{item.to === "/family" && !unlocked && <LockKeyhole className="size-3" />}{item.label}</Link>
      </Button>)}
    </nav>
  </div>;
}

export function CareSection({ family = false }: { family?: boolean }) {
  const { profile, unlocked } = useProfile();
  if (!profile || (family && !unlocked)) return null;
  const care = profile.story?.care;
  return <section className="care-section">
    <div className="eyebrow">Public guidance · {profile.gene}</div>
    <h2>What to take care of</h2>
    {care?.items.length ? care.items.map((item) => <div key={item.text}>
      <Claim text={item.text} sourceIds={[item.sourceId]} />
      <a className="text-link" href={item.url} target="_blank" rel="noreferrer">Guideline · {item.year}</a>
    </div>) : <>
      <span className="pill warning">Not available</span>
      <p>{care?.reason ?? "No source-linked care guidance file is available for this gene. No care plan has been generated."}</p>
      <h3>Questions for the clinic</h3>
      <ul>{(care?.questions ?? profile.family.questions).map((question) => <li key={question}>{question}</li>)}</ul>
    </>}
  </section>;
}

export function ReviewNext() {
  return <div className="story-next">
    <div><h3>Ready for a human review</h3><p>The public record is not a patient result. Source statements and missing evidence remain separate.</p></div>
    <Button asChild><Link to="/clinician">Clinical review<ArrowRight /></Link></Button>
  </div>;
}

export function ResearchBriefing({ gene }: { gene: string }) {
  const run = research.runs.find((item) => item.gene === gene);
  if (!run) return <p className="notice">No recorded research-source run is available for {gene}.</p>;
  return <section className="research-run" aria-label={`Recorded research sources for ${gene}`}>
    <div className="eyebrow">Recorded research-source step · not live</div>
    <h3>Research sources found by <ClawBio /></h3>
    <a className="research-skill" href={run.url} target="_blank" rel="noreferrer">
      <strong>{run.skill}</strong><span>Version {run.version} · MIT · Open <ClawBio /> skill page</span>
    </a>
    <p className="data-note">Query: {run.query} · {run.summaryMethod} · measured {run.durationMs} ms · {run.recordedAt}</p>
    <p>{run.scope} Abstract-opening summaries were generated, but they are not used here as medical claims.</p>
    {run.papers.map((paper) => <div className="research-paper" key={paper.pmid}>
      <Claim text={`PubMed query result for ${gene}: ${paper.title} (PMID ${paper.pmid}).`} sourceIds={[`pubmed-${paper.pmid}`]} />
      <a className="text-link" href={paper.url} target="_blank" rel="noreferrer">PubMed {paper.pmid} · {paper.date}<ArrowUpRight className="size-3" /></a>
    </div>)}
    <p className="data-note">Exact variant-matched papers remain unavailable unless separately verified. Query relevance is not study-quality assessment.</p>
  </section>;
}
