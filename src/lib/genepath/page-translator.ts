import { translateTexts } from "./translate.functions";
import type { Lang } from "./i18n";

const SKIP = "script,style,code,pre,textarea,[data-no-translate]";
const written = new WeakMap<Text, string>();
const originals = new WeakMap<Text, string>();
const cache: Record<string, Map<string, string>> = {};
let observer: MutationObserver | null = null;
let current: Lang = "en";

function nodes(root: Node): Text[] {
  const out: Text[] = [];
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => {
    const p = n.parentElement; const s = n.nodeValue?.trim() ?? "";
    if (!p || p.closest(SKIP) || s.length < 2 || !/\p{L}{2}/u.test(s)) return NodeFilter.FILTER_REJECT;
    return NodeFilter.FILTER_ACCEPT;
  } });
  while (w.nextNode()) out.push(w.currentNode as Text);
  return out;
}

async function apply(list: Text[], lang: Lang) {
  const map = (cache[lang] ??= new Map());
  list.forEach((n) => { if (!originals.has(n)) originals.set(n, n.nodeValue ?? ""); });
  const missing = [...new Set(list.map((n) => originals.get(n)!.trim()).filter((s) => !map.has(s)))];
  for (let i = 0; i < missing.length; i += 60) {
    const batch = missing.slice(i, i + 60);
    const r = await translateTexts({ data: { lang: lang as "hi", texts: batch } });
    batch.forEach((s, j) => map.set(s, r.t[j] ?? s));
    if (current !== lang) return;
    write(list, lang);
  }
  write(list, lang);
}
function write(list: Text[], lang: Lang) {
  const map = cache[lang]!;
  observer?.disconnect();
  for (const n of list) { const o = originals.get(n)!; const t = map.get(o.trim()); if (t) { n.nodeValue = o.replace(o.trim(), t); written.set(n, n.nodeValue); } }
  attrs(lang);
  observe();
}
function observe() {
  if (current === "en") return;
  observer ??= new MutationObserver((ms) => {
    const added = new Set<Text>();
    ms.forEach((m) => {
      if (m.type === "characterData" && m.target.nodeType === 3) { const n = m.target as Text; if (written.get(n) !== n.nodeValue) { originals.set(n, n.nodeValue ?? ""); added.add(n); } }
      m.addedNodes.forEach((a) => { if (a.nodeType === 3) { if (a.parentNode) nodes(a.parentNode).filter((x) => x === a).forEach((x) => added.add(x)); } else nodes(a).forEach((x) => added.add(x)); });
    });
    if (added.size) void apply([...added], current);
  });
  observer.observe(document.body, { childList: true, subtree: true, characterData: true });
}

export function translatePage(lang: Lang) {
  current = lang;
  observer?.disconnect();
  if (lang === "en") { nodes(document.body).forEach((n) => { const o = originals.get(n); if (o) n.nodeValue = o; }); restoreAttrs(); return; }
  void apply(nodes(document.body), lang);
}

const ATTRS = ["placeholder", "title", "aria-label"];
const attrOriginals = new WeakMap<Element, Record<string, string>>();
function attrs(lang: Lang) {
  const map = cache[lang]; if (!map) return;
  const want: string[] = [];
  document.body.querySelectorAll("[placeholder],[title],[aria-label]").forEach((el) => {
    if (el.closest("[data-no-translate]")) return;
    const o = attrOriginals.get(el) ?? {}; attrOriginals.set(el, o);
    for (const a of ATTRS) { const v = el.getAttribute(a); if (!v) continue; o[a] ??= v; const t = map.get(o[a]!); if (t) el.setAttribute(a, t); else if (/\p{L}{2}/u.test(o[a]!)) want.push(o[a]!); }
  });
  const miss = [...new Set(want)].filter((x) => !map.has(x)).slice(0, 60);
  if (miss.length) void translateTexts({ data: { lang: lang as "hi", texts: miss } }).then((r) => { miss.forEach((s, i) => map.set(s, r.t[i] ?? s)); if (current === lang) attrs(lang); });
}
function restoreAttrs() { document.body.querySelectorAll("[placeholder],[title],[aria-label]").forEach((el) => { const o = attrOriginals.get(el); if (o) for (const a in o) el.setAttribute(a, o[a]!); }); }
