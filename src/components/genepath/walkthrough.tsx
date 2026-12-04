import { useState } from "react";
import { ConsoleReplay } from "./agents";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, FileCheck2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeading, Pill, Notice, result } from "./shared";
const steps = [
  {
    title: "Demo input",
    skill: "GENEPATH / fictional data",
    claw: false,
    status: "Processed",
    description:
      "A fixed, fictional VCF file contains six invented CFTR calls and read counts. No real sample was used. Reference positions are a coordinate frame, not verified alleles.",
    used: "data/demo.vcf · VCF 4.2 · SYNTHETIC_DEMO · 2026",
    output:
      "Six structured rows, read counts and fictional symptom terms. The input fingerprint is retained in result.json.",
    code: "SYNTHETIC_DEMO\nDEMO-CFTR-01   7:117480101   A>G   0/1\nDEMO-CFTR-02   7:117482201   C>T   ./.\n... six fictional rows",
  },
  {
    title: "Annotate",
    skill: "ClawBio / variant-annotation",
    claw: true,
    status: "Not run",
    description:
      "This skill looks up gene changes using public annotation databases. The full skill has not been executed here. Invented alleles do not become real public variants merely because their coordinates resemble a reference.",
    used: "Ensembl public gene lookup was fetched separately. ClinVar gene search metadata was stored. Full VEP, ClinVar identity and gnomAD annotation remain incomplete.",
    output:
      "Public source register, explicit identity gaps and unverified frequencies. No borrowed annotation attached to invented calls.",
    code: "annotation_status: not_verified\nvariant_identity: fictional\ngnomad_frequency: null",
  },
  {
    title: "Classify",
    skill: "ClawBio / clinical-variant-reporter (acmg)",
    claw: true,
    status: "Engine executed",
    description:
      "The actual ClawBio ACMG/AMP 2015 combining engine and read-count self-audit ran locally for each invented row. With no public evidence criteria, the engine returns uncertainty. GENEPATH withholds a classification rather than treating this as a clinical result.",
    used: "Pinned ClawBio engine bc233d4 · MIT licence · ACMG/AMP 2015 framework. Full annotation CLI was not run.",
    output:
      "Two read or genotype gaps, four unassessed calls. No classification asserted. Counts computed from this fictional run, 2026.",
    code: "triggered_criteria: []\nclassification: null\npublic_identity: not_verified",
  },
  {
    title: "Medicine check",
    skill: "ClawBio / clinpgx",
    claw: true,
    status: "Executed",
    description:
      "The actual ClawBio ClinPGx program queried the public CFTR gene and ivacaftor. Its result is retained as a raw snapshot. Allele-specific guidance is not assigned to invented changes.",
    used: "ClinPGx API v1 via the pinned ClawBio skill. CPIC page and usage policy were also checked; JavaScript-only content limits verification.",
    output:
      "Three separate medicine facts per call: gene and medicine pair, named allele, and variant on a drug label. Qatar access remains NOT VERIFIED.",
    code: "cpic_gene_medicine_pair: NOT VERIFIED\nguideline_names_allele: NOT VERIFIED\nlabel_lists_variant: NOT VERIFIED\nqatar_access: NOT VERIFIED",
  },
  {
    title: "Similar past cases",
    skill: "GENEPATH / fictional case library",
    claw: false,
    status: "Computed",
    description:
      "Invented cases are linked by a shared invented gene call or a shared symptom term. A link shows a similarity in this fictional library, not a clinical outcome.",
    used: "Five fictional cases and four symptom terms, created for this demo, 2026.",
    output:
      "A connected fictional case network. In a hospital pilot, approved internal records would replace this library.",
    code: "library: fictional\nlink_types: shared_variant, shared_term\nclinical_outcome: not_asserted",
  },
  {
    title: "Independent check",
    skill: "GENEPATH / source checker",
    claw: false,
    status: "Passed",
    description:
      "A separate program reads only result.json. It flags public claims without a resolvable source, unsupported phase claims, missing medicine facts and unsupported Qatar access assertions.",
    used: "scripts/check_results.py. It has no access to the generating code or input file.",
    output:
      "No unresolved source references found. This checker does not establish biomedical accuracy or confirm that a source supports a specific claim.",
    code: "input: result.json only\npassed: true\nflags: []",
  },
  {
    title: "Three report views",
    skill: "GENEPATH / reviewed report",
    claw: false,
    status: "Ready for fictional review",
    description:
      "One result file drives the clinician view, family view and evidence report. The family story remains locked until a named fictional clinician signs off.",
    used: "The checked result.json. A session-only fictional review, no personal data collected.",
    output:
      "Three consistent report views and downloadable JSON. A page refresh resets the fictional approval.",
    code: "clinician: gaps first\nfamily: locked until fictional review\nevidence: source by source",
  },
];
export function WalkthroughPage() {
  const [index, setIndex] = useState(0);
  const step = steps[index] ?? steps[0];
  if (!step) return null;
  return (
    <>
      <PageHeading
        eyebrow="From file to explanation"
        title="Follow the evidence."
        description="Seven transparent steps. See what ran, what it used, what it produced and what remains incomplete."
      >
        <Pill>Fictional run · {result.createdAt}</Pill>
      </PageHeading>
      <div className="container page-content">
        <ConsoleReplay />
        <div className="flow-layout">
          <div>
            <div className="flow-list" role="tablist" aria-label="Pipeline steps">
              {steps.map((s, i) => (
                <Button
                  key={s.title}
                  variant="ghost"
                  className={`flow-step ${index === i ? "selected" : ""}`}
                  onClick={() => setIndex(i)}
                  role="tab"
                  aria-selected={index === i}
                  id={`step-${i}`}
                  aria-controls="step-detail"
                >
                  <span className={`flow-step-circle ${s.claw ? "claw" : ""}`}>{i + 1}</span>
                  <span className="flow-step-text">
                    {s.title}
                    <small>{s.claw ? "CLAWBIO SKILL" : "GENEPATH"}</small>
                  </span>
                </Button>
              ))}
            </div>
            <p className="data-note mt-5">
              Teal: ClawBio skill.
              <br />
              Grey: GENEPATH code or fictional data.
              <br />
              Step count is illustrative, 2026.
            </p>
          </div>
          <section
            className="flow-detail"
            id="step-detail"
            role="tabpanel"
            aria-labelledby={`step-${index}`}
          >
            <div className="flex justify-between gap-4">
              <p className="data-note">STEP 0{index + 1} / 07 · ILLUSTRATIVE</p>
              <Pill tone={step.status === "Not run" ? "warning" : "teal"}>{step.status}</Pill>
            </div>
            <h2>{step.title}</h2>
            <p>{step.description}</p>
            <div className="detail-row">
              <h3>What it used</h3>
              <Pill tone={step.claw ? "teal" : "neutral"}>{step.skill}</Pill>
              <p className="mt-3">{step.used}</p>
            </div>
            <div className="detail-row">
              <h3>What it produced</h3>
              <p>{step.output}</p>
              <pre className="code-block mt-4">{step.code}</pre>
            </div>
            <div className="flex justify-between mt-7">
              <Button
                variant="outline"
                size="sm"
                disabled={index === 0}
                onClick={() => setIndex((i) => i - 1)}
              >
                <ArrowLeft />
                Previous
              </Button>
              {index < 6 ? (
                <Button size="sm" onClick={() => setIndex((i) => i + 1)}>
                  Next step
                  <ArrowRight />
                </Button>
              ) : (
                <Button size="sm" asChild>
                  <Link to="/clinician">
                    <FileCheck2 />
                    Review the run
                  </Link>
                </Button>
              )}
            </div>
          </section>
        </div>
        <div className="mt-9">
          <Notice>
            ClawBio is open source, MIT licensed. GENEPATH distinguishes actual engine execution
            from deferred annotation. Missing evidence remains visible.
          </Notice>
        </div>
      </div>
    </>
  );
}
