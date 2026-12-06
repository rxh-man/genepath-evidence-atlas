// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const request = vi.hoisted(() => vi.fn());
vi.mock("../lib/genepath/translate.functions", () => ({ translateTexts: request }));
let translatePage: typeof import("../lib/genepath/page-translator").translatePage;
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(async () => {
  vi.resetModules();
  request.mockReset();
  document.body.replaceChildren();
  ({ translatePage } = await import("../lib/genepath/page-translator"));
});
afterEach(() => translatePage("en"));

function addText(text: string) {
  const node = document.createTextNode(text);
  document.body.append(node);
  return node;
}

describe("Page translation request lifecycle", () => {
  it("processes content arriving while the first translation is pending", async () => {
    let finish: ((value: { t: string[]; error: null }) => void) | undefined;
    request.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve; }));
    request.mockResolvedValue({ t: ["famille"], error: null });
    addText("Home");
    translatePage("fr");
    addText("Family");
    await flush();
    finish?.({ t: ["accueil"], error: null });
    await vi.waitFor(() => expect(request).toHaveBeenCalledTimes(2));
    expect(request.mock.calls[1]?.[0].data.texts).toEqual(["Family"]);
  });

  it("ignores a stale response after the language changes", async () => {
    let finish: ((value: { t: string[]; error: null }) => void) | undefined;
    request.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve; }));
    request.mockResolvedValue({ t: ["عائلة"], error: null });
    addText("Family");
    translatePage("fr");
    translatePage("ar");
    finish?.({ t: ["famille"], error: null });
    await vi.waitFor(() => expect(request).toHaveBeenCalledTimes(2));
    expect(request.mock.calls[1]?.[0].data).toEqual({ lang: "ar", texts: ["Family"] });
  });

  it("does not cache a failed translation as successful English", async () => {
    request.mockResolvedValueOnce({ t: ["Family"], error: "Translation unavailable" });
    request.mockResolvedValueOnce({ t: ["famille"], error: null });
    addText("Family");
    translatePage("fr");
    await flush();
    translatePage("fr");
    await vi.waitFor(() => expect(request).toHaveBeenCalledTimes(2));
    expect(request.mock.calls[1]?.[0].data.texts).toEqual(["Family"]);
  });

  it("uses original English rather than a previous translation when switching", async () => {
    request.mockImplementation(({ data }: { data: { lang: string; texts: string[] } }) =>
      Promise.resolve({ t: data.texts.map(() => data.lang === "fr" ? "famille" : "عائلة"), error: null }));
    addText("Family");
    translatePage("fr");
    await flush();
    translatePage("ar");
    await vi.waitFor(() => expect(request).toHaveBeenCalledTimes(2));
    expect(request.mock.calls[1]?.[0].data.texts).toEqual(["Family"]);
  });
});