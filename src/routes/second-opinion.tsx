import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Users, Building2, Handshake, Dna, ShieldCheck, ClipboardCheck, CheckCircle2, Languages, RotateCcw, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/components/genepath/shared";

export const Route = createFileRoute("/second-opinion")({
  head: () => pageHead("Get a second opinion on a genetic sample", "How a planned GENEPATH second-opinion service could work, with consent, clinician review and a family-language explanation."),
  component: SecondOpinionPage,
});

const audiences = [
  { title: "Parents", icon: Users, text: "Send your sample. A clinician reviews it. Once approved, you get the explanation in plain language, with sources and questions for your care team." },
  { title: "Clinicians and hospitals", icon: Building2, text: "Faster review. Gaps first, sources attached, sign-off before release. Your data stays inside your network." },
  { title: "Investors and partners", icon: Handshake, text: "A patient-facing app for second opinions. Pricing can vary by hospital, research partner or referral route. Not yet set." },
];
const steps = [
  { title: "Sample", icon: Dna, text: "A secure process for sharing a sample. Nothing is collected here." },
  { title: "Consent", icon: ShieldCheck, text: "The family consents and chooses who receives the result." },
  { title: "Clinician review", icon: ClipboardCheck, text: "A clinician checks the sample and the gaps before anything else." },
  { title: "Approval", icon: CheckCircle2, text: "Only after the clinician approves is the explanation released." },
  { title: "Plain-language answer", icon: Languages, text: "The explanation comes back in the family's language, with sources and open questions." },
];

function SecondOpinionPage() {
  const [replay, setReplay] = useState(0);
  return (
    <>
      <header className="page-heading">
        <div className="container">
          <div className="eyebrow">How it works · Planned, not built</div>
          <h1>Get a second opinion on a genetic sample</h1>
          <p>A parent can get a clinician-reviewed explanation of their sample, in their own language.</p>
          <p className="data-note mt-5">This is a concept. No case is taken yet. Contact details are not collected on this site.</p>
        </div>
      </header>
      <div className="container page-content opinion-page">
        <section aria-label="Who this could help">
          <div className="report-grid">
            {audiences.map(({ title, icon: Icon, text }) => (
              <article className="report-card" key={title}>
                <Icon className="size-7 text-primary mb-4" aria-hidden="true" />
                <span className="pill warning">Planned, not built</span>
                <h2 className="text-xl mt-4">{title}</h2><p>{text}</p>
              </article>
            ))}
          </div>
          <p className="data-note mt-5">These describe the proposed service, not current capabilities or measured benefits. No price is set and no patient data is handled here.</p>
        </section>
        <section className="pitch-section mt-9" aria-labelledby="opinion-flow-title">
          <div className="flex flex-wrap justify-between items-center gap-4">
            <h2 id="opinion-flow-title">From sample to explanation</h2>
            <Button variant="outline" onClick={() => setReplay((value) => value + 1)}><RotateCcw />Replay flow</Button>
          </div>
          <ol key={replay} className="opinion-flow" aria-label="Planned second-opinion workflow">
            {steps.map(({ title, icon: Icon, text }, index) => (
              <li className="opinion-step" key={title}>
                <div className="opinion-step-top"><span className="opinion-number">{index + 1}</span><Icon className="size-6" aria-hidden="true" /></div>
                <h3>{title}</h3>
                <span className="pill warning">Planned, not built</span>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>
        <section className="border border-border rounded-lg p-6 bg-card" aria-labelledby="opinion-before-title">
          <h2 id="opinion-before-title" className="text-2xl">Before this goes live</h2>
          <ul className="list-none p-0 mt-5 divide-y divide-border">
            {["Consent from the family", "Hosting of health data inside Qatar", "Clinician sign-off on every case", "Approval from the relevant regulator"].map((item) => (
              <li key={item} className="flex flex-wrap items-center gap-3 py-4">
                <Circle className="size-4 text-muted-foreground shrink-0" aria-hidden="true" />
                <span className="flex-1 min-w-48">{item}</span><span className="pill warning">Not yet started</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}