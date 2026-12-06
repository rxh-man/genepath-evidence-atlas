import { describe, expect, it } from "vitest";
import result from "@/lib/genepath/profiles/result_A.json";
import knowledge from "../../public/data/cf_knowledge.json";
import { CARE_TEAM_REPLY, GATES, NO_ANSWER, routeQuestion, type Knowledge } from "@/lib/genepath/addendum-rules";
import { classificationRuleRows } from "@/lib/genepath/classification-rules";
import { DATASET_BREAKDOWN, DATASET_HEADLINE, LIBRARY_SELECTION_RULE, REVIEW_CHECKS } from "@/lib/genepath/cf-rules";
import { storyInputFor, storyInputs } from "@/lib/genepath/simulated-inputs";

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
    expect(storyInputFor("VCV005043371.1")?.unavailableReason).toContain("no complete GRCh38 coordinate and allele fields");
  });

  it("states the actual 25-per-gene rule and added first DMD record", () => {
    expect(LIBRARY_SELECTION_RULE).toBe("The saved pipeline takes the first 25 records per gene in saved ClinVar API order that match the exact gene, have a germline classification and at least one review star, then adds the fixed first DMD record excluded by that filter.");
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
