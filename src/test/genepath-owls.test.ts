import { describe, expect, it } from "vitest";
import knowledge from "../../public/data/cf_knowledge.json";
import { OWLS, owlLine, owlStatus, GATES, routeQuestion, PDF_SECTIONS, sampleLabel, PERSONAL_REPLY, CARE_TEAM_REPLY, NO_ANSWER, type Knowledge } from "@/lib/genepath/addendum-rules";
import { buildPdf } from "@/components/genepath/addendum";

const items = (knowledge as Knowledge[]).filter((i) => i.status !== "Verified");
describe("addendum rules", () => {
  it("names the seven owls with their skills", () => {
    expect(OWLS.map((o) => `${o.name}:${o.skill}`)).toEqual(["Mariam:GENEPATH case builder", "Nour:variant-annotation", "Layla:clinical-variant-reporter", "Omar:clinpgx", "Huda:pubmed-summariser", "Yusuf:GENEPATH checker", "Zain:GENEPATH writer"]);
    expect(owlLine(OWLS[2])).toBe("Layla is software step clinical-variant-reporter, version 0.1.0, MIT.");
  });
  it("labels execution honestly", () => {
    expect(owlStatus("nour", true, true)).toBe("Not run");
    expect(owlStatus("omar", true, true)).toBe("Recorded cache read");
    expect(owlStatus("layla", false, false)).toBe("Withheld");
    expect(owlStatus("zain", true, false)).toBe("Withheld");
  });
  it("has the same four ordered checks as clinical review", () => expect(GATES).toEqual(["Classification checked", "Three medicine facts checked", "Family wording checked for forbidden terms", "Ready for family sharing"]));
  it("formats the simulated-input provenance label", () => expect(sampleLabel(36, 101, "VCV1")).toBe("Simulated input, built from a public record · accession VCV1"));
  it("routes parent questions", () => {
    expect(routeQuestion("My son is called Ali, born on 1/2/2025", items, "all", "all").text).toBe(PERSONAL_REPLY);
    expect(routeQuestion("What dose should he take?", items, "all", "all").text).toBe(CARE_TEAM_REPLY);
    const r = routeQuestion("What is a sweat test?", items, "all", "all");
    expect(r.text).toBe(NO_ANSWER);
    expect(r.question).toBeTruthy();
    expect(routeQuestion("What is a sweat test?", [{ ...items[4]!, status: "Verified", licence: "CC BY", source_url: "https://x", source_year: "2025" }], "all", "all").kind).toBe("answer");
  });
  it("writes every PDF section in order", () => {
    const pdf = buildPdf(PDF_SECTIONS.map((t) => ({ title: t, lines: ["x"] })), "Research prototype");
    let at = 0;
    for (const t of PDF_SECTIONS) { const i = pdf.indexOf(t, at); expect(i).toBeGreaterThan(-1); at = i; }
    expect(pdf.startsWith("%PDF-1.4")).toBe(true);
    expect(pdf).toContain("Research prototype - page 1 of");
  });
});
