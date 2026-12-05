import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import caseA from "@/lib/genepath/profiles/result_A.json";

export function CfDecoder() {
  const stored = caseA.variants[0];
  if (!stored) return null;
  const rows = [
    ["Gene", "CFTR", "CFTR is the gene that makes the CFTR protein."],
    ["Transcript", "NM_000492.4", "This identifies the reference sequence version."],
    ["Change", "c.3318T>C", "One letter changed at position 3318 of the coding sequence."],
    ["Protein effect", "p.Ile1106=", "The name describes an unchanged protein letter at this position. This notation alone does not establish a classification; ClinVar separately lists this record as Likely benign."],
  ];
  return <section className="care-section"><div className="eyebrow">Case A · {caseA.accession}</div><h2>What does a CFTR variant name mean?</h2><p className="break-words">Stored name: {stored.name}</p><div className="divide-y divide-border">{rows.map(([field, value, explanation]) => <div key={field} className="py-5"><strong>{field}: <span className="font-mono">{value}</span></strong><p>{explanation}</p><p className="data-note">ClinVar, accessed {stored.fetchedAt}</p></div>)}</div><Button asChild variant="outline"><Link to="/cf-checklist">Questions a family can ask<ArrowRight /></Link></Button></section>;
}

export function CfMedicineFacts() {
  const rows = [
    { label: "Gene and medicine pair covered by CPIC", source: "CPIC (cpicpgx.org)", detail: "The relevant CPIC file has not been opened for this claim." },
    { label: "Guideline names this allele", source: "Guideline named in the CPIC or ClinPGx file: source to add", detail: "No guideline allele list has been opened for this claim." },
    { label: "A drug label lists this variant", source: "FDA or EMA label: source to add", detail: "No named medicine label has been opened for this claim." },
  ];
  return <section className="care-section"><h2>Three CF medicine facts</h2><div className="divide-y divide-border">{rows.map((row) => <div key={row.label} className="py-5"><div className="flex flex-wrap items-center justify-between gap-3"><h3>{row.label}</h3><span className="pill warning">Not yet verified</span></div><p className="data-note">{row.source} · Year not yet verified · Date opened: not yet recorded</p><p>{row.detail}</p></div>)}<div className="py-5"><h3>Qatar access</h3><span className="pill warning">NOT VERIFIED</span><p>Qatar access is not verified. No Qatari source has been opened for this claim.</p><p className="data-note">Qatari source to add · Year not yet verified</p></div></div><p>Each row is checked separately. A yes in one row does not mean a yes in the others.</p></section>;
}