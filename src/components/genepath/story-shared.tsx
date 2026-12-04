import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowRight, Check, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProfile } from "./profile-context";
import { FactButton } from "./evidence-drawer";
import { verificationBadge } from "@/lib/genepath/evidence-rules";

export function Claim({ text, sourceIds = [], record }: { text: string; sourceIds?: string[]; record?: string }) {
  const { profile } = useProfile();
  const verified = profile?.verifiedClaims.find((claim) => claim.text === text);
  const badge = verificationBadge(verified);
  return <div className="story-claim">
    <FactButton text={text} sourceIds={sourceIds} record={record ?? null} />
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
      <Button variant="ghost" asChild className={path.startsWith("/samples/") ? "current" : ""}>
        <Link to="/samples/$accession" params={{ accession: profile.accession ?? "" }}>Story</Link>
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