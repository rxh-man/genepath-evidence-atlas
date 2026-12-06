import { describe, expect, it } from "vitest";
import result from "@/lib/genepath/profiles/result_A.json";
import knowledge from "../../public/data/cf_knowledge.json";
import { CARE_TEAM_REPLY, GATES, NO_ANSWER, routeQuestion, cfTopics, familyChapters, sourcedFact, type Knowledge } from "@/lib/genepath/addendum-rules";
import { classificationRuleRows } from "@/lib/genepath/classification-rules";
import { DATASET_BREAKDOWN, DATASET_HEADLINE, REVIEW_CHECKS } from "@/lib/genepath/cf-rules";
import { filterStories, storyInputFor, storyInputs } from "@/lib/genepath/simulated-inputs";

const items = knowledge as Knowledge[];

describe("targeted public-record corrections", () => {
  it("uses the requested shared snapshot headline and breakdown", () => {
    expect(DATASET_HEADLINE).toBe("18,900+ public ClinVar records (four genes, GRCh38 snapshot, release 2026-11-30)");
    expect(DATASET_BREAKDOWN).toBe("101 evidence stories and 91 complete simulated inputs are smaller working collections; 18,583 snapshot rows have usable position and allele fields.");
  });

  it("offers all 101 stories and keeps 91 complete inputs without inventing ten incomplete inputs", () => {
    expect(storyInputs).toHaveLength(101);
    expect(storyInputs.filter((story) => story.input)).toHaveLength(91);
    expect(storyInputs.filter((story) => story.unavailableReason)).toHaveLength(10);
    const fixedDmd = storyInputFor("VCV005043371.1");
    expect(fixedDmd?.input).toBeNull();
    expect(fixedDmd?.unavailableReason).toContain("reference allele, alternate allele");
  });

  it("shows only sourced CF facts in groups of two to four", () => {
    const topics = cfTopics(items);
    expect(topics).toHaveLength(8);
    expect(topics.flatMap((topic) => topic.facts)).toHaveLength(30);
    expect(topics.every((topic) => topic.facts.length >= 2 && topic.facts.length <= 4)).toBe(true);
    expect(topics.flatMap((topic) => topic.facts).every(sourcedFact)).toBe(true);
  });

  it("provides six sourced family chapters with two to four facts each", () => {
    const chapters = familyChapters(items);
    expect(chapters.map((chapter) => chapter.id)).toEqual(["condition", "gene", "inheritance", "testing", "treatment", "life"]);
    expect(chapters.flatMap((chapter) => chapter.facts)).toHaveLength(22);
    expect(chapters.every((chapter) => chapter.facts.length >= 2 && chapter.facts.length <= 4)).toBe(true);
    expect(chapters.flatMap((chapter) => chapter.facts).every(sourcedFact)).toBe(true);
    expect(familyChapters(items.map((item) => ({ ...item, source_url: "" })))).toEqual([]);
  });

  it("searches accessions and filters conditions without adding records", () => {
    expect(filterStories("", "all")).toHaveLength(101);
    expect(filterStories("VCV005043371.1", "all").map((story) => story.sample.accession)).toEqual(["VCV005043371.1"]);
    const pah = filterStories("PAH", "Phenylketonuria");
    expect(pah.length).toBeGreaterThan(0);
    expect(pah.every((story) => story.sample.gene === "PAH" && story.sample.condition === "Phenylketonuria")).toBe(true);
    expect(filterStories("CFTR", "Phenylketonuria")).toEqual([]);
  });

  it("withholds a fact without a link or dated verification", () => {
    const fact = items[0];
    if (!fact) throw new Error("Missing source fixture");
    expect(sourcedFact({ ...fact, source_url: "" })).toBe(false);
    expect(sourcedFact({ ...fact, accessed: "" })).toBe(false);
    expect(sourcedFact({ ...fact, status: "Awaiting source" })).toBe(false);
    expect(cfTopics([{ ...fact, source_url: "" }])).toEqual([]);
  });

  it("links general CF answers to the same checked source as CF learning", () => {
    const answer = routeQuestion("What does the CFTR gene do?", items, "all", "all");
    const sources = cfTopics(items).flatMap((topic) => topic.facts.map((fact) => fact.source_url));
    expect(answer.kind).toBe("answer");
    expect(answer.items.length).toBeGreaterThan(0);
    expect(answer.items.every((fact) => sources.includes(fact.source_url))).toBe(true);
  });

  it("uses the same four check names for review and story gates", () => {
    expect(GATES).toEqual(REVIEW_CHECKS);
    expect(REVIEW_CHECKS).toHaveLength(4);
  });

  it("shows supplied source rules as met and unsupported independent evidence as withheld", () => {
    const rows = classificationRuleRows(result);
    expect(rows.find((row) => row.rule === "ClinVar classification is supplied")?.status).toBe("met");
    expect(rows.find((row) => row.rule === "ClinVar review status is supplied")?.status).toBe("met");
    expect(rows.find((row) => row.rule === "Engine criterion PM2")?.status).toBe("withheld");
    expect(rows.find((row) => row.rule === "Independent population-frequency evidence")?.status).toBe("withheld");
    expect(rows.every((row) => row.reason.length > 0)).toBe(true);
  });

  it("does not answer newborn screening with an unrelated lung passage", () => {
    const answer = routeQuestion("What does a newborn screening result for CF mean?", items, "all", "all");
    expect(answer.kind).toBe("none");
    expect(answer.text).toBe(NO_ANSWER);
    expect(answer.text).toBe("No matching verified passage yet");
    expect(answer.closestSource?.source_url).toBeTruthy();
    expect(answer.items).toEqual([]);
  });

  it("keeps the personal-dosing care-team refusal", () => {
    expect(routeQuestion("What dose should he take?", items, "all", "all").text).toBe(CARE_TEAM_REPLY);
    expect(CARE_TEAM_REPLY).toContain("This needs your care team");
  });
});
