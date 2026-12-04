import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  LockKeyhole,
  LockKeyholeOpen,
  ShieldCheck,
  FileCheck2,
  ChevronDown,
  RotateCcw,
  ExternalLink,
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
import { result, PageHeading, Pill, Notice, MatchBar, SourceLink, type Variant } from "./shared";
import { GeneMap, Owl } from "./visuals";
import { useDemo } from "./shell";
import { rankVariants } from "@/lib/genepath/rules";

function EvidenceCard({ variant: v }: { variant: Variant }) {
  const [open, setOpen] = useState(false);
  return (
    <article className="evidence-card">
      <div className="evidence-card-title">
        <div>
          <h2>
            {v.name} <span className="text-muted-foreground text-sm">/ CFTR</span>
          </h2>
          <p className="data-note">
            {v.id} · Fictional allele
            <br />
            {v.coordinate} · Unvalidated coordinate
          </p>
        </div>
        <Pill tone={v.status === "undecided" ? "warning" : "neutral"}>{v.status}</Pill>
      </div>
      <div className="evidence-body">
        <h3>What the evidence shows</h3>
        <p>{v.reason}</p>
        <p className="mt-2 text-muted-foreground">{v.classificationNote}</p>
        <h3>What would change it</h3>
        <p>{v.wouldChange}</p>
        <h3>Medicine facts / {v.medicine.name}</h3>
        <div className="medicine-facts">
          {v.medicine.facts.map((f) => (
            <div className="medicine-fact" key={f.label} data-source-id={f.sourceId}>
              <span>{f.label}</span>
              <strong>{f.value}</strong>
            </div>
          ))}
          <div className="medicine-fact">
            <span>Medicine access in Qatar</span>
            <strong>{v.medicine.qatar}</strong>
          </div>
        </div>
        <h3>Phase check / unknown</h3>
        <p>{v.phaseNote}</p>
        <Button
          onClick={() => setOpen((v) => !v)}
          variant="ghost"
          size="sm"
          className="mt-4 -ml-2 text-primary"
          aria-expanded={open}
        >
          Sources &amp; read checks <ChevronDown className={open ? "rotate-180" : ""} />
        </Button>
        {open && (
          <div className="source-detail">
            <p>
              <strong>Fictional read counts:</strong> {v.reads.join(" reference / ")} alternate ·
              2026
            </p>
            <p>
              <strong>Genotype:</strong> {v.genotype} · fictional
            </p>
            <p>
              <strong>ClawBio self-audit:</strong>{" "}
              {v.auditPassed ? "No read-count flag" : "Flagged: " + v.auditCodes.join(", ")}
            </p>
            <p>
              <strong>Activated ACMG criteria:</strong> {v.triggeredCriteria.length} · computed from
              ClawBio engine, {result.createdAt}
            </p>
            <p>
              <strong>Classification:</strong> withheld, public identity not verified.
            </p>
            <p>
              <SourceLink id="clawbio" />
            </p>
            <p>
              <SourceLink id="cpic" />
            </p>
            <p>
              <SourceLink id="clinpgx" />
            </p>
          </div>
        )}
      </div>
    </article>
  );
}
export function EvidencePage() {
  const [filter, setFilter] = useState("all");
  const list = rankVariants(result.variants).filter((v) => filter === "all" || v.status === filter);
  return (
    <>
      <PageHeading
        eyebrow="The full evidence trail"
        title="Evidence, without the guesswork."
        description="Each invented gene change has its own trail: what is missing, what would change the result, and where the public references come from."
      >
        <Button asChild size="sm" variant="outline">
          <Link to="/downloads">
            <FileCheck2 />
            Download the report
          </Link>
        </Button>
      </PageHeading>
      <div className="container page-content">
        <Notice>
          All alleles are invented. No verified public identity means no asserted classification or
          frequency. ClawBio output is not a clinical conclusion.
        </Notice>
        <GeneMap />
        <div className="toolbar mt-6">
          <div className="filter-tabs" aria-label="Filter evidence">
            {[
              { value: "all", label: "All changes" },
              { value: "undecided", label: "Undecided" },
              { value: "not assessed", label: "Not assessed" },
            ].map((f) => (
              <Button
                key={f.value}
                variant="ghost"
                size="sm"
                className={filter === f.value ? "selected" : ""}
                onClick={() => setFilter(f.value)}
                aria-pressed={filter === f.value}
              >
                {f.label}
              </Button>
            ))}
          </div>
          <p className="data-note">
            {list.length} fictional changes · ClawBio engine, {result.createdAt}
          </p>
        </div>
        <div className="evidence-grid">
          {list.map((v) => (
            <EvidenceCard key={v.id} variant={v} />
          ))}
        </div>
        <div className="mt-8">
          <Notice>
            <ShieldCheck className="inline" /> Independent source check:{" "}
            {result.independentCheck.passed ? "passed" : "flags present"}.{" "}
            {result.independentCheck.scope}
          </Notice>
        </div>
      </div>
    </>
  );
}
export function ClinicianPage() {
  const { approval, approve, revoke, unlocked } = useDemo();
  const [dialog, setDialog] = useState(false);
  return (
    <>
      <PageHeading
        eyebrow="For the clinical team"
        title="The gaps come first."
        description="Review the unknowns before the conclusions. Changes are ordered by evidence gaps, then by a count of matched fictional symptom terms."
      >
        <Pill tone={unlocked ? "teal" : "warning"}>
          {unlocked ? "Fictional run signed off" : "Review pending"}
        </Pill>
      </PageHeading>
      <div className="container page-content">
        <Notice warning>
          Fictional sample and invented alleles only. These read checks and symptom counts are a
          research demonstration, not clinical evidence for a real person.
        </Notice>
        <div className="clinician-summary">
          <div>
            <h2 className="text-xl font-medium">{result.runId}</h2>
            <p className="data-note mt-2">
              6 invented changes · 4 fictional symptom terms · Fixture, 2026
            </p>
          </div>
          <div className="signoff-action">
            <p>
              {unlocked ? (
                <>
                  <strong>{approval?.clinician}</strong>
                  <br />
                  Family view unlocked for this session.
                </>
              ) : (
                <>
                  Family view locked.
                  <br />
                  Awaiting a fictional clinical review.
                </>
              )}
            </p>
            {unlocked ? (
              <>
                <Button asChild size="sm">
                  <Link to="/family">
                    Family view <ArrowRight />
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  title="Reset fictional sign-off"
                  aria-label="Reset fictional sign-off"
                  onClick={revoke}
                >
                  <RotateCcw />
                </Button>
              </>
            ) : (
              <Button onClick={() => setDialog(true)}>
                <FileCheck2 />
                Sign off demo run
              </Button>
            )}
          </div>
        </div>
        <div className="toolbar">
          <p className="data-note">ORDER: UNDECIDED → NOT ASSESSED → UNCERTAIN → CLASSIFIED</p>
          <p className="data-note">A count of matched terms, not a probability.</p>
        </div>
        {rankVariants(result.variants).map((v, i) => (
          <article key={v.id} className="variant-row">
            <div className="rank-number">0{i + 1}</div>
            <div className="variant-identity">
              <h2>{v.name} / CFTR</h2>
              <Pill tone={v.status === "undecided" ? "warning" : "neutral"}>{v.status}</Pill>
              <p className="data-note mt-3">
                {v.id}
                <br />
                Fictional allele, 2026
              </p>
            </div>
            <div className="variant-detail">
              <MatchBar count={v.matchCount} />
              <div className="match-terms">
                {v.matchedTerms.map((t) => (
                  <span key={t.id}>
                    {t.name} <span className="font-mono">{t.id}</span>
                  </span>
                ))}
              </div>
              <p>
                <strong>Ranked here because:</strong> {v.rankedBecause}
              </p>
              <p>
                <strong>Not ranked higher because:</strong> {v.notHigherBecause}
              </p>
              <p className="data-note">
                Computed from fictional mapping, 2026. Phase unknown. Classification withheld.
              </p>
              <Link to="/evidence" className="text-link mt-3">
                Evidence trail <ArrowUpRight className="size-3" />
              </Link>
            </div>
          </article>
        ))}
        <div className="mt-7">
          <Notice>
            Matched terms use an invented library. Public HPO gene-to-term coverage is not verified.
            A real hospital would substitute its own reviewed data.
          </Notice>
        </div>
      </div>
      <Dialog open={dialog} onOpenChange={setDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sign off the fictional run?</DialogTitle>
            <DialogDescription>
              This is a demonstration by Dr Noor, a fictional clinician. It opens the family view
              for this session only. It is not a real clinical approval.
            </DialogDescription>
          </DialogHeader>
          <p className="text-sm text-muted-foreground leading-7">
            Invented alleles remain unverified. No classification has been asserted. The remaining
            gaps are kept in the family story.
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
              Confirm fictional sign-off
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
export function FamilyPage() {
  const { unlocked, approval } = useDemo();
  return (
    <>
      <PageHeading
        eyebrow="For the family"
        title="A clearer story, together."
        description="A plain-language view of the fictional test, reviewed before it is shared."
      >
        <div className="flex items-center gap-3">
          <Owl />
          <Pill tone={unlocked ? "teal" : "neutral"}>
            {unlocked ? "Reviewed demo" : "Awaiting review"}
          </Pill>
        </div>
      </PageHeading>
      <div className="container page-content">
        {!unlocked ? (
          <div className="family-lock">
            <div className="lock-orbit">
              <LockKeyhole />
            </div>
            <h2>Your results are being reviewed by your clinical team.</h2>
            <p>
              This is a fictional demonstration. The family story opens only after a fictional
              clinician reviews the run. No real person's result is held here.
            </p>
            <Button asChild>
              <Link to="/clinician">
                View the clinical review <ArrowRight />
              </Link>
            </Button>
            <span className="data-note mt-6">No personal data. No clinical conclusion.</span>
          </div>
        ) : (
          <div className="family-story unlock-animation">
            <Notice>
              <LockKeyholeOpen className="inline" /> Fictional review by {approval?.clinician}. This
              story describes a made-up test, not a real child.
            </Notice>
            {[
              { title: "What we looked at", text: result.family.looked },
              { title: "What we found", text: result.family.found },
              { title: "What we still don't know", text: result.family.unknown },
              { title: "Questions for the clinic", text: null },
            ].map((s, i) => (
              <section className="family-section" key={s.title}>
                <span className="rank-number">0{i + 1}</span>
                <div>
                  <h2>{s.title}</h2>
                  {s.text ? (
                    <p>{s.text}</p>
                  ) : (
                    <ul className="list-disc pl-5">
                      {result.family.questions.map((q) => (
                        <li key={q}>{q}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            ))}
            <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
              <Pill>Approx. reading grade {result.readingGrade.value}</Pill>
              <Link to="/evidence" className="text-link">
                Read the evidence <ExternalLink className="size-3" />
              </Link>
            </div>
            <p className="data-note mt-4">{result.readingGrade.method}</p>
          </div>
        )}
      </div>
    </>
  );
}
