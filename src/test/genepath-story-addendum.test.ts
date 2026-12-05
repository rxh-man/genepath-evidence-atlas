import { describe, it, expect } from "vitest";
import { routeQuestion, NO_ANSWER, PERSONAL_REPLY, type Knowledge } from "@/lib/genepath/addendum-rules";
import { HOME_STEPS, libraryLine, suggestionsFor } from "@/lib/genepath/story-rules";
import lib from "@/lib/genepath/library-count.json";
import kb from "../../public/data/cf_knowledge.json";

const items = kb as Knowledge[];
describe("ask drawer", () => {
  it("answers only from Verified items with sources", () => {
    const r = routeQuestion("What does the CFTR gene do?", items, "all", "all");
    expect(r.kind).toBe("answer");
    expect(r.items.every((i) => i.status === "Verified" && i.source_url)).toBe(true);
  });
  it("refuses personal details", () => expect(routeQuestion("My son's name is Ali, born on 01/02/2020", items, "all", "all").text).toBe(PERSONAL_REPLY));
  it("falls back when nothing verified matches", () => expect(routeQuestion("zzzz qqqq", items, "all", "all").text).toBe(NO_ANSWER));
  it("changes suggestions by page", () => expect(suggestionsFor("/evidence")).not.toEqual(suggestionsFor("/family")));
});
describe("home and library", () => {
  it("has five steps in order", () => expect(HOME_STEPS.map((s) => s[0])).toEqual(["Read the letters", "Find the spot", "Check the public records", "A doctor checks it", "The family gets a story"]));
  it("library count equals pipeline output", () => {
    expect(lib.records).toBe(Object.values(lib.byGene).reduce((a, b) => a + b, 0));
    expect(lib.usable + lib.excluded.reduce((a, e) => a + e.count, 0)).toBe(lib.records);
    expect(libraryLine(lib.records)).toContain(`${lib.records} public records`);
  });
});
