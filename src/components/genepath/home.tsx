import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  FileCode2,
  ScanLine,
  GitBranch,
  ShieldCheck,
  Stethoscope,
  BookOpen,
  FileCheck2,
  LockKeyhole,
  Check,
  Network,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Eyebrow, Pill, result } from "./shared";
import { Helix, Owl } from "./visuals";

export function HomePage() {
  return (
    <>
      <section className="hero">
        <Helix />
        <div className="container hero-inner">
          <Eyebrow>Precision health. Human understanding.</Eyebrow>
          <h1>
            <span className="hero-brand">GENEPATH</span>From genetic evidence
            <br />
            to <em>clearer answers.</em>
          </h1>
          <p className="hero-description">
            A genetic result is a starting point, not the whole story. GENEPATH turns it into a
            clear, sourced explanation for clinical teams and families.
          </p>
          <div className="hero-buttons">
            <Button asChild className="hero-button">
              <Link to="/agents">
                Meet the agents <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="outline" className="hero-button">
              <Link to="/evidence">
                View the evidence <ArrowUpRight />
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
              No personal data
            </span>
          </div>
          <div className="hero-owl">
            <Owl />
            <p>Ollie looked at the evidence. Here is what it shows and what it cannot show yet.</p>
          </div>
          <div className="hero-bottom">
            <span>SYNTHETIC DEMO · CFTR / CYSTIC FIBROSIS</span>
            <span>BUILT FOR AGENTS FOR PRECISION HEALTH · DOHA, 2026</span>
          </div>
        </div>
      </section>
      <section className="trust-strip" aria-label="Public evidence sources">
        <div className="container trust-inner">
          <p className="trust-label">
            Built on public science.
            <br />
            Every source, traceable.
          </p>
          <Link to="/sources" className="source-brand">
            Sidra Medicine
          </Link>
          <Link to="/sources" className="source-brand">
            Hamad Medical
          </Link>
          <Link to="/sources" className="source-brand">
            Qatar MOPH
          </Link>
          <Link to="/sources" className="source-brand">
            Qatar Foundation
          </Link>
          <Link to="/skills" className="source-brand claw">
            ClawBio ↗
          </Link>
          <Link to="/sources" className="text-link">
            Source register <ArrowUpRight className="size-3" />
          </Link>
        </div>
      </section>
      <section className="section container">
        <div className="section-heading">
          <div>
            <Eyebrow>The path from file to understanding</Eyebrow>
            <h2>Every step leaves an evidence trail.</h2>
          </div>
          <p>
            One fictional test. A transparent process.
            <br />
            The unknowns stay visible, all the way through.
          </p>
        </div>
        <div className="process-grid">
          {[
            {
              icon: FileCode2,
              title: "Start with a result",
              text: "A fictional CFTR file, with invented gene changes and read counts.",
              label: "01 / SYNTHETIC INPUT",
            },
            {
              icon: ScanLine,
              title: "Follow the evidence",
              text: "Check public references. Keep missing annotation and sources visible.",
              label: "02 / CLAWBIO + REFERENCES",
            },
            {
              icon: GitBranch,
              title: "Make the gaps clear",
              text: "Separate what the evidence shows from what still needs a closer look.",
              label: "03 / INDEPENDENT CHECK",
            },
            {
              icon: ShieldCheck,
              title: "Review before sharing",
              text: "A clinical review comes first. The family view stays locked until then.",
              label: "04 / HUMAN SIGN-OFF",
            },
          ].map((s) => (
            <div className="process-item" key={s.title}>
              <div className="process-top">
                <s.icon className="process-icon" strokeWidth={1.2} />
                <span className="process-number">
                  {s.label.slice(0, 2)}
                  <ArrowRight className="inline ml-2 size-3" />
                </span>
              </div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <div className="process-label">{s.label}</div>
            </div>
          ))}
        </div>
        <div className="mt-6 flex justify-between gap-4">
          <p className="data-note">
            Actual ClawBio engine and medicine queries. Full annotation remains incomplete.
          </p>
          <Link className="text-link shrink-0" to="/run">
            Follow the seven steps <ArrowRight className="size-3" />
          </Link>
        </div>
      </section>
      <section className="demo-band">
        <div className="container demo-band-inner">
          <div>
            <Eyebrow>A working research demonstration</Eyebrow>
            <h2>A fictional file. Real transparency.</h2>
            <p>Every person, gene call and past case in this demo is fictional.</p>
          </div>
          <div className="demo-stats">
            <div className="demo-stat">
              <strong>06</strong>
              <span>Invented gene changes</span>
            </div>
            <div className="demo-stat">
              <strong>03</strong>
              <span>Connected report views</span>
            </div>
            <div className="demo-stat">
              <strong>00</strong>
              <span>Real patient records</span>
            </div>
          </div>
        </div>
      </section>
      <section className="section container">
        <div className="section-heading">
          <div>
            <Eyebrow>One result. Different perspectives.</Eyebrow>
            <h2>The right detail, for the right person.</h2>
          </div>
          <Link className="text-link" to="/pitch">
            Meet the project <ArrowUpRight className="size-3" />
          </Link>
        </div>
        <div className="report-grid">
          {[
            {
              to: "/clinician" as const,
              icon: Stethoscope,
              title: "For the clinical team",
              text: "The gaps come first. Review the ranked changes, trace each decision and sign off the fictional run.",
              tag: "GAPS FIRST",
              cta: "Open clinician view",
            },
            {
              to: "/family" as const,
              icon: BookOpen,
              title: "For the family",
              text: "Short sentences. Honest unknowns. A clear story and questions to bring to the clinic.",
              tag: "REVIEW REQUIRED",
              cta: "Open family view",
            },
            {
              to: "/evidence" as const,
              icon: FileCheck2,
              title: "For a closer look",
              text: "Read the full evidence trail, individual medicine facts and the checks behind every change.",
              tag: "SOURCE BY SOURCE",
              cta: "Open evidence report",
            },
          ].map((c) => (
            <Link className="report-card" key={c.to} to={c.to}>
              <div className="report-card-head">
                <c.icon strokeWidth={1.4} />
                <Pill tone={c.to === "/family" ? "neutral" : "teal"}>{c.tag}</Pill>
              </div>
              <h3>{c.title}</h3>
              <p>{c.text}</p>
              <span className="text-link">
                {c.cta}
                <ArrowUpRight className="size-3" />
              </span>
            </Link>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap justify-between gap-4">
          <p className="data-note">
            {result.runId} · Fictional fixture, 2026 · No clinical conclusion.
          </p>
          <Link to="/cases" className="text-link">
            <Network className="size-3" />
            Explore fictional past cases
            <ArrowRight className="size-3" />
          </Link>
        </div>
      </section>
    </>
  );
}
