import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowDown, Circle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

const audiences = [
  ["Families", "A readable explanation in their own language, with sources and open questions, before a clinic visit.", "Hypothesis"],
  ["Clinical teams", "A structured gap list and source list to start the visit from.", "Hypothesis · to test with clinicians"],
  ["Laboratories and genetic counsellors", "A consistent explanation format for returned results.", "Hypothesis · to test"],
  ["Health systems", "A review workflow with an audit trail.", "Hypothesis · to test with a hospital partner"],
];
const workflow = [
  ["Consent and choice", "Family consents and chooses who receives the result."],
  ["Accredited laboratory", "Sample is sequenced by an accredited laboratory, not by this site."],
  ["Secure Qatar environment", "Result would be stored in a secure environment hosted in Qatar under MOPH health-data rules, subject to approval. No such environment is built here."],
  ["Fixed-rule analysis", "The analysis runs with the same fixed rules as the prototype, and shows gaps first."],
  ["Clinician review queue", "The clinician completes all four checks before anything else: classification, three medicine facts, family wording and readiness."],
  ["Second opinion", "A second clinician reviews the same case. Each opinion is recorded with its reviewer, date and reasons."],
  ["Family report", "A plain-language explanation, in the family's language, released only after the checks."],
  ["Questions back to the care team", "The family can ask questions, which go back to the care team."],
];
const prerequisites = [
  "Signed agreement with a hospital or laboratory.",
  "Consent process approved by an ethics committee.",
  "Data protection review under Qatar's PDPPL.",
  "Clinical validation of the analysis on held-out cases.",
  "Regulatory pathway confirmed for the country of use.",
];
const businessModels = [
  "Fees paid by the clinic or hospital per reviewed case.",
  "Fees for the second-opinion service, paid by the family or the insurer where that is allowed.",
  "Licence to laboratories or hospitals for the review workflow.",
];

export function BusinessPage() {
  return (
    <>
      <header className="page-heading">
        <div className="container">
          <div className="eyebrow"><ShieldCheck className="size-4" /> A possible hospital path</div>
          <h1>How this could become a service</h1>
          <p>Hypotheses to test, risks to resolve and steps before any patient use.</p>
          <span className="pill warning mt-5">Planned, not built</span>
        </div>
      </header>
      <div className="container page-content business-content">
        <section className="pitch-section" aria-labelledby="business-a">
          <div className="eyebrow">A / Who it helps</div>
          <h2 id="business-a">Who it could help</h2>
          <div className="report-grid mt-6">
            {audiences.map(([title, text, status]) => (
              <article className="report-card" key={title}>
                <span className="pill">{status}</span>
                <h3 className="mt-4">{title}</h3><p>{text}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="pitch-section" aria-labelledby="business-b">
          <div className="eyebrow">B / Planned patient workflow</div>
          <h2 id="business-b">From consent to a reviewed explanation</h2>
          <ol className="grid list-none gap-3 p-0 mt-6 max-w-3xl mx-auto">
            {workflow.map(([title, text], index) => (
              <li key={title}>
                <article className="border border-border rounded-lg p-5 bg-card">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="eyebrow">Step {index + 1}</span>
                    <span className="pill warning">Planned, not built</span>
                  </div>
                  <h3 className="mt-4">{title}</h3><p>{text}</p>
                </article>
                {index < workflow.length - 1 && <ArrowDown className="size-5 text-primary mx-auto mt-3" aria-hidden="true" />}
              </li>
            ))}
          </ol>
        </section>
        <section className="pitch-section" aria-labelledby="business-c">
          <div className="eyebrow">C / Before step 1</div>
          <h2 id="business-c">What must be true first</h2>
          <ul className="list-none p-0 mt-6 divide-y divide-border">
            {prerequisites.map((item) => (
              <li className="flex flex-wrap items-center gap-3 py-4" key={item}>
                <Circle className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="flex-1 min-w-48">{item}</span>
                <span className="pill warning">Not yet started</span>
              </li>
            ))}
          </ul>
          <p className="data-note">These are prerequisites, not legal approvals. Qatar hosting and applicable MOPH requirements still need confirmation with a partner.</p>
        </section>
        <section className="pitch-section" aria-labelledby="business-d">
          <div className="eyebrow">D / Business model hypotheses</div>
          <h2 id="business-d">Possible ways to fund the review</h2>
          <div className="report-grid mt-6">
            {businessModels.map((text) => (
              <article className="report-card" key={text}>
                <span className="pill">Hypothesis</span><p>{text}</p>
                <p className="data-note">To be validated. No price or demand is shown.</p>
              </article>
            ))}
          </div>
        </section>
        <section className="pitch-section" aria-labelledby="business-e">
          <div className="eyebrow">E / Risks shown openly</div>
          <h2 id="business-e">Unresolved before patient use</h2>
          <ul className="space-y-3 mt-6 ps-5 text-muted-foreground">
            <li>Medical device and diagnostic regulation.</li>
            <li>Health data protection and cross-border limits.</li>
            <li>Clinical liability for review and second opinions.</li>
            <li>Accuracy: not yet measured.</li>
            <li>Equity: ancestry representation in reference data needs assessment. The saved ClinVar extract has no ancestry fields, so population coverage and freedom from bias cannot be established.</li>
          </ul>
          <p className="data-note">A majority-European ancestry claim has not been verified for this collection; no ancestry percentages are inferred.</p>
          <Button asChild variant="outline" className="mt-5"><Link to="/evidence-data">Reference-data limits <ArrowRight /></Link></Button>
        </section>
        <section className="pitch-section" aria-labelledby="business-f">
          <div className="eyebrow">F / Next 90 days · proposed planning window</div>
          <h2 id="business-f">Start with the right conversations</h2>
          <ul className="list-none p-0 mt-6 divide-y divide-border">
            {["Pilot conversation with one hospital and one laboratory.", "Ethics and data protection review.", "Clinician advisory panel for the review workflow."].map((text) => (
              <li className="flex flex-wrap items-center justify-between gap-3 py-4" key={text}>
                <span>{text}</span><span className="pill warning">Planned, not built</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}