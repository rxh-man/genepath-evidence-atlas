import { translateTexts } from "./translate.functions";
import type { Lang } from "./i18n";

const SKIP = "script,style,code,pre,textarea,input,select,option,svg,[data-no-translate]";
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
  for (const n of list) { const o = originals.get(n)!; const t = map.get(o.trim()); if (t) n.nodeValue = o.replace(o.trim(), t); }
  observe();
}
function observe() {
  if (current === "en") return;
  observer ??= new MutationObserver((ms) => { const added: Text[] = []; ms.forEach((m) => m.addedNodes.forEach((a) => added.push(...(a.nodeType === 3 ? nodes(a.parentNode!).filter((x) => x === a) : nodes(a))))); if (added.length) void apply(added, current); });
  observer.observe(document.body, { childList: true, subtree: true, characterData: false });
}

export function translatePage(lang: Lang) {
  current = lang;
  observer?.disconnect();
  if (lang === "en") { nodes(document.body).forEach((n) => { const o = originals.get(n); if (o) n.nodeValue = o; }); return; }
  void apply(nodes(document.body), lang);
}
