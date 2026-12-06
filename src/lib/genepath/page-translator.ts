import { translateTexts } from "./translate.functions";
import type { Lang } from "./i18n";

const SKIP = "script,style,code,pre,textarea,[data-no-translate],.lang-switch option";
const ATTRS = ["placeholder", "title", "aria-label", "alt"];
type Original = { source: string; written: string };
type Entry = { source: string; write: (translation: string) => void };
const originals = new WeakMap<Text, Original>();
const attrOriginals = new WeakMap<Element, Map<string, Original>>();
const cache: Partial<Record<Lang, Map<string, string>>> = {};
let observer: MutationObserver | null = null;
let current: Lang = "en";
let generation = 0;
let running = false;
let dirty = false;
let failed = false;
const isEnglish = () => current === "en";

function original(previous: Original | undefined, value: string): Original {
  return previous && previous.written === value ? previous : { source: value, written: value };
}

/** Capture the latest React text, including charts, menus and later-opened chapters. */
function entries(): Entry[] {
  const out: Entry[] = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    if (!node.parentElement || node.parentElement.closest(SKIP)) continue;
    const value = node.nodeValue ?? "";
    const item = original(originals.get(node), value);
    originals.set(node, item);
    if (!/\p{L}{2}/u.test(item.source)) continue;
    out.push({ source: item.source.trim(), write: (translation) => {
      if (!node.isConnected || node.nodeValue !== item.written) return;
      const next = item.source.replace(item.source.trim(), translation);
      if (next !== node.nodeValue) node.nodeValue = next;
      item.written = next;
    } });
  }
  document.body.querySelectorAll("[placeholder],[title],[aria-label],[alt]").forEach((element) => {
    if (element.closest(SKIP)) return;
    const stored = attrOriginals.get(element) ?? new Map<string, Original>();
    attrOriginals.set(element, stored);
    for (const name of ATTRS) {
      const value = element.getAttribute(name);
      if (!value) continue;
      const item = original(stored.get(name), value);
      stored.set(name, item);
      if (!/\p{L}{2}/u.test(item.source)) continue;
      out.push({ source: item.source.trim(), write: (translation) => {
        if (!element.isConnected || element.getAttribute(name) !== item.written) return;
        const next = item.source.replace(item.source.trim(), translation);
        if (next !== element.getAttribute(name)) element.setAttribute(name, next);
        item.written = next;
      } });
    }
  });
  return out;
}

function write(list: Entry[], map: Map<string, string>) {
  for (const item of list) {
    const translation = map.get(item.source);
    if (translation !== undefined) item.write(translation);
  }
  // Discard only our own synchronous writes, never disconnect during a request.
  observer?.takeRecords();
}

async function drain() {
  if (running || failed || current === "en") return;
  running = true;
  try {
    while (dirty && !isEnglish() && !failed) {
      dirty = false;
      const lang = current;
      const run = generation;
      const map = cache[lang] ?? new Map<string, string>();
      cache[lang] = map;
      const list = entries();
      write(list, map);
      const missing = [...new Set(list.map((item) => item.source))].filter((text) => !map.has(text));
      for (let i = 0; i < missing.length; i += 60) {
        if (run !== generation) break;
        const batch = missing.slice(i, i + 60);
        const result = await translateTexts({ data: { lang, texts: batch } });
        if (run !== generation) break;
        if (result.error || result.t.length !== batch.length) {
          failed = true;
          document.documentElement.dataset["translationState"] = "error";
          console.warn("Page translation unavailable; select the language again to retry.");
          break;
        }
        batch.forEach((text, index) => {
          const translation = result.t[index];
          if (translation !== undefined) map.set(text, translation);
        });
        write(entries(), map);
      }
      if (run === generation && !failed && !dirty) {
        document.documentElement.dataset["translationState"] = "complete";
      }
    }
  } catch {
    failed = true;
    document.documentElement.dataset["translationState"] = "error";
    console.warn("Page translation unavailable; select the language again to retry.");
  } finally {
    running = false;
    if (dirty && !failed && !isEnglish()) void drain();
  }
}

export function translatePage(lang: Lang) {
  generation += 1;
  current = lang;
  failed = false;
  observer?.disconnect();
  // Restore source text before switching languages; never translate a previous translation.
  for (const item of entries()) item.write(item.source);
  if (lang === "en") {
    dirty = false;
    document.documentElement.dataset["translationState"] = "complete";
    return;
  }
  observer ??= new MutationObserver(() => {
    dirty = true;
    if (!failed) {
      document.documentElement.dataset["translationState"] = "loading";
      void drain();
    }
  });
  observer.observe(document.body, {
    childList: true, subtree: true, characterData: true,
    attributes: true, attributeFilter: ATTRS,
  });
  document.documentElement.dataset["translationState"] = "loading";
  dirty = true;
  void drain();
}