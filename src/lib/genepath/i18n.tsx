import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "hi" | "ar" | "fr" | "ru";
/** reviewedBy stays empty until a qualified reviewer approves the language. */
export const languages: { code: Lang; name: string; dir: "ltr" | "rtl"; reviewedBy: string; reviewedOn: string }[] = [
  { code: "en", name: "English", dir: "ltr", reviewedBy: "", reviewedOn: "" },
  { code: "hi", name: "हिन्दी", dir: "ltr", reviewedBy: "", reviewedOn: "" },
  { code: "ar", name: "العربية", dir: "rtl", reviewedBy: "", reviewedOn: "" },
  { code: "fr", name: "Français", dir: "ltr", reviewedBy: "", reviewedOn: "" },
  { code: "ru", name: "Русский", dir: "ltr", reviewedBy: "", reviewedOn: "" },
];
export const isReviewed = (l: Lang) => l === "en" || !!languages.find((x) => x.code === l)?.reviewedBy;

type Dict = Record<string, string>;
const en: Dict = {
  "nav.upload": "Start input", "nav.story": "Story", "nav.samples": "Samples", "nav.run": "Walkthrough", "nav.evidence": "Evidence", "nav.clinician": "For clinicians", "nav.family": "Family view",
  "banner": "Research prototype. Built from public genetic records. No patient data is used.",
  "badge": "Machine draft, not reviewed", "reviewedBy": "Reviewed by", "language": "Language",
  "footer.device": "Research prototype, not a medical device.",
  "cf.title": "Understanding CF, step by step.", "cf.desc": "General information from checked public sources. How it applies to a child is a conversation with their care team.",
  "ask.title": "Ask a general CF question.", "ask.desc": "Answers come from the verified sources listed. This is not medical advice.",
  "ask.fallback": "Answer shown in English. Ask your care team to explain it in your language.",
  "pitch.lang.title": "Read it in your language",
  "pitch.lang.text": "The family story is available in five languages (English, हिन्दी, العربية, Français, Русский); translated text is a machine draft, not reviewed, and English source labels stay beside every medical statement.",
};
const t: Record<Exclude<Lang, "en">, Dict> = {
  hi: { "nav.upload": "इनपुट शुरू करें", "nav.story": "कहानी", "nav.samples": "नमूने", "nav.run": "चरण-दर-चरण", "nav.evidence": "साक्ष्य (evidence)", "nav.clinician": "चिकित्सकों के लिए", "nav.family": "परिवार दृश्य",
    "banner": "शोध प्रोटोटाइप। सार्वजनिक आनुवंशिक रिकॉर्ड से बना। किसी रोगी का डेटा उपयोग नहीं होता।", "badge": "मशीन मसौदा, समीक्षा नहीं हुई", "reviewedBy": "समीक्षक", "language": "भाषा",
    "footer.device": "शोध प्रोटोटाइप, चिकित्सा उपकरण नहीं।",
    "cf.title": "सिस्टिक फाइब्रोसिस (cystic fibrosis) को चरण-दर-चरण समझें।", "cf.desc": "जाँचे गए सार्वजनिक स्रोतों से सामान्य जानकारी। यह बच्चे पर कैसे लागू होता है, यह उनकी देखभाल टीम से बातचीत का विषय है।",
    "ask.title": "CF के बारे में एक सामान्य प्रश्न पूछें।", "ask.desc": "उत्तर सूचीबद्ध सत्यापित स्रोतों से आते हैं। यह चिकित्सा सलाह नहीं है।" },
  ar: { "nav.upload": "ابدأ الإدخال", "nav.story": "القصة", "nav.samples": "العينات", "nav.run": "خطوة بخطوة", "nav.evidence": "الأدلة (evidence)", "nav.clinician": "للأطباء", "nav.family": "عرض العائلة",
    "banner": "نموذج بحثي أولي. مبني من سجلات جينية عامة. لا تُستخدم بيانات أي مريض.", "badge": "مسودة آلية، لم تُراجع", "reviewedBy": "راجعه", "language": "اللغة",
    "footer.device": "نموذج بحثي أولي، وليس جهازًا طبيًا.",
    "cf.title": "فهم التليف الكيسي (cystic fibrosis) خطوة بخطوة.", "cf.desc": "معلومات عامة من مصادر عامة تم التحقق منها. أما كيف تنطبق على الطفل، فذلك حديث مع فريق الرعاية.",
    "ask.title": "اطرح سؤالًا عامًا عن التليف الكيسي.", "ask.desc": "تأتي الإجابات من المصادر الموثقة المدرجة. هذه ليست نصيحة طبية." },
  fr: { "nav.upload": "Commencer", "nav.story": "Histoire", "nav.samples": "Échantillons", "nav.run": "Parcours", "nav.evidence": "Preuves (evidence)", "nav.clinician": "Pour les cliniciens", "nav.family": "Vue famille",
    "banner": "Prototype de recherche. Construit à partir de dossiers génétiques publics. Aucune donnée de patient n'est utilisée.", "badge": "Brouillon automatique, non relu", "reviewedBy": "Relu par", "language": "Langue",
    "footer.device": "Prototype de recherche, pas un dispositif médical.",
    "cf.title": "Comprendre la mucoviscidose (cystic fibrosis), étape par étape.", "cf.desc": "Informations générales issues de sources publiques vérifiées. Leur application à un enfant se discute avec son équipe soignante.",
    "ask.title": "Posez une question générale sur la mucoviscidose.", "ask.desc": "Les réponses proviennent des sources vérifiées listées. Ce n'est pas un avis médical." },
  ru: { "nav.upload": "Начать ввод", "nav.story": "История", "nav.samples": "Образцы", "nav.run": "Пошагово", "nav.evidence": "Доказательства (evidence)", "nav.clinician": "Для врачей", "nav.family": "Для семьи",
    "banner": "Исследовательский прототип. Создан на основе публичных генетических записей. Данные пациентов не используются.", "badge": "Машинный черновик, не проверен", "reviewedBy": "Проверил", "language": "Язык",
    "footer.device": "Исследовательский прототип, не медицинское изделие.",
    "cf.title": "Муковисцидоз (cystic fibrosis): шаг за шагом.", "cf.desc": "Общая информация из проверенных публичных источников. Как это относится к ребёнку, обсуждается с его медицинской командой.",
    "ask.title": "Задайте общий вопрос о муковисцидозе.", "ask.desc": "Ответы берутся из перечисленных проверенных источников. Это не медицинская консультация." },
};
/** Missing strings fall back to English. */
export const translate = (lang: Lang, key: string) => (lang === "en" ? undefined : t[lang][key]) ?? en[key] ?? key;

/** Guess a question's language from its script or common words. */
export function detectLang(text: string): Lang {
  if (/[\u0600-\u06FF]/.test(text)) return "ar";
  if (/[\u0900-\u097F]/.test(text)) return "hi";
  if (/[\u0400-\u04FF]/.test(text)) return "ru";
  if (/[éèêàçù]|\b(qu|est|les|des|une|mon|enfant)\b/i.test(text)) return "fr";
  return "en";
}

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: "en", setLang: () => {} });
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => { const s = localStorage.getItem("genepath-lang"); if (languages.some((l) => l.code === s)) setLang(s as Lang); }, []);
  useEffect(() => {
    localStorage.setItem("genepath-lang", lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = languages.find((l) => l.code === lang)!.dir;
    void import("./page-translator").then((m) => m.translatePage(lang));
  }, [lang]);
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}
export function useLang() { const c = useContext(Ctx); return { ...c, t: (k: string) => translate(c.lang, k) }; }

export function LanguageSwitcher() {
  const { lang, setLang, t } = useLang();
  return <label className="lang-switch"><span className="sr-only">{t("language")}</span>
    <select aria-label={t("language")} value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
      {languages.map((l) => <option key={l.code} value={l.code}>{l.name} ({l.code.toUpperCase()})</option>)}
    </select></label>;
}

export function TranslationBadge() {
  const { lang, t } = useLang();
  if (lang === "en") return null;
  const l = languages.find((x) => x.code === lang)!;
  return <p className="translation-badge">{l.reviewedBy ? `${t("reviewedBy")}: ${l.reviewedBy}, ${l.reviewedOn}` : t("badge")}</p>;
}
