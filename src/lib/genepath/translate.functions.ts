import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const names: Record<string, string> = { hi: "Hindi", ar: "Arabic", fr: "French", ru: "Russian" };

export const translateTexts = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ lang: z.enum(["hi", "ar", "fr", "ru"]), texts: z.array(z.string().max(2000)).max(80) }).parse(d))
  .handler(async ({ data }) => {
    const { streamResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
    const instructions = `Translate each string in the JSON array into ${names[data.lang]} for families reading a public genetics research website. Return only a JSON object {"t": [...]} with the same number of strings in the same order. Keep unchanged: gene names (CFTR, PAH, SMN1, DMD), accession numbers, chromosome positions, numbers, dates, counts, URLs, source and organisation names, product names (GENEPATH, ClawBio, ClinVar, MedlinePlus), and ClinVar classification labels (Pathogenic, Likely pathogenic, Uncertain significance, Likely benign, Benign). After each translated medical term, add the English term in brackets, for example "متغير (variant)". Do not add or remove meaning.`;
    try {
      const stream = await streamResponse({ model: "openai/gpt-6-astra", instructions, input: [{ role: "user", content: JSON.stringify(data.texts) }], text: { format: { type: "json_schema", name: "translations", strict: true, schema: { type: "object", additionalProperties: false, required: ["t"], properties: { t: { type: "array", items: { type: "string" } } } } } } });
      let out = "";
      for await (const ev of stream) if (ev.type === "response.output_text.delta") out += ev.delta;
      const t = (JSON.parse(out) as { t: string[] }).t;
      return { t: t.length === data.texts.length ? t : data.texts, error: null as string | null };
    } catch (e) {
      console.error("translate failed", e instanceof GatewayError ? e.code : e);
      return { t: data.texts, error: "Translation unavailable" };
    }
  });
