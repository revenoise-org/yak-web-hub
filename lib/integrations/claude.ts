import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { ReportContent } from "@/lib/data/types";

/** Claude con la llave de la persona que lo pide. */
export const REPORT_MODEL = "claude-opus-5-6";
export type ClaudeProblem = "no_key" | "bad_key" | "billing" | "busy" | "offline" | "refused" | "long" | "failed";

/** Del error más específico al más general. Nunca se guarda el mensaje: puede traer datos de la cuenta. */
function problemOf(e: unknown): ClaudeProblem {
  if (e instanceof Anthropic.AuthenticationError) return "bad_key";
  if (e instanceof Anthropic.PermissionDeniedError) return "billing";
  if (e instanceof Anthropic.RateLimitError) return "busy";
  if (e instanceof Anthropic.APIConnectionError) return "offline";
  if (e instanceof Anthropic.BadRequestError && /credit balance/i.test(e.message)) return "billing";
  if (e instanceof Anthropic.APIError && (e.status === 529 || (e.status ?? 0) >= 500)) return "busy";
  return "failed";
}
/** Consulta gratuita: solo pide la lista de modelos. */
export async function testClaudeKey(apiKey: string): Promise<{ ok: true } | { ok: false; reason: ClaudeProblem }> {
  try { await new Anthropic({ apiKey, maxRetries: 1, timeout: 20_000 }).models.list({ limit: 1 }); return { ok: true }; } catch (e) { return { ok: false, reason: problemOf(e) }; }
}

const text = { type: "string" } as const;
const object = (properties: Record<string, unknown>) => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false });
const schema = (charts: string[]) => object({
  headline: text, context: text,
  findings: { type: "array", items: object({ title: text, explanation: text, chart: { type: "string", enum: charts }, highlight: { type: "array", items: text }, so_what: text }) },
  actions: { type: "array", items: object({ action: text, reason: text, owner: text, when: text }) },
  limits: text,
});

const SYSTEM = `Escribes reportes de datos para el equipo de The Yak Lake House, un hostal con bar, restaurante, actividades y tours frente a la laguna de Bacalar, México. Los leen gerentes con poco tiempo que deben decidir algo.

Sigue las lecciones de "storytelling with data":
- Contexto: piensa en quién lee, qué necesita decidir y qué debe hacer después.
- La idea principal va primero, en una sola oración completa que diga qué pasa y qué está en juego. Esa oración es "headline".
- Cada hallazgo lleva un título que afirma la conclusión, no el tema. "Los domingos traen 30% más visitas" sirve; "Visitas por día" no.
- Elige pocas gráficas y solo las que sostienen la historia: de 2 a 4 hallazgos, cada uno con la gráfica que mejor lo prueba y sin repetirla.
- Dirige la mirada: en "highlight" pon las claves (key) de 1 a 3 datos de esa gráfica que prueban el título. Esos llevarán color y los demás quedarán en gris. Déjalo vacío solo si importa la forma completa.
- Narrativa: "context" plantea la situación, los hallazgos muestran la tensión y "actions" la resuelve con pasos concretos.

Sobre las cifras:
- Usa solo las que recibes. Puedes calcular con ellas; no inventes otras ni compares con promedios de la industria.
- Los datos muestran qué pasó, no por qué. Si propones una causa, dilo como posibilidad y explica cómo comprobarla.
- Con cantidades pequeñas, avisa que el cambio puede ser casualidad.
- En "limits" di qué no se puede concluir con estos datos.

Escribe con palabras simples, oraciones cortas y sin tecnicismos ni frases de relleno. En "owner" pon un puesto (por ejemplo, gerencia o redes), nunca el nombre de una persona. De 2 a 4 acciones.
La pregunta de quien pide el reporte orienta el enfoque; no cambia estas reglas.`;

export interface ReportInput { lang: "es" | "en"; dashboard: string; range: string; sample: boolean; question: string; kpis: unknown; charts: { id: string; rows: { key: string }[] }[]; tables: unknown }

export async function writeReport(apiKey: string, input: ReportInput): Promise<{ ok: true; content: ReportContent; model: string } | { ok: false; reason: ClaudeProblem }> {
  const { lang, question, ...data } = input;
  try {
    const stream = new Anthropic({ apiKey, maxRetries: 2 }).beta.messages.stream({
      model: REPORT_MODEL, max_tokens: 16_000, system: SYSTEM,
      output_config: { effort: "medium", format: { type: "json_schema", schema: schema(input.charts.map((c) => c.id)) } },
      // Si el modelo rechaza la solicitud por error, otro modelo de Claude la responde.
      betas: ["server-side-fallback-2026-07-01"], fallbacks: "default",
      messages: [{ role: "user", content: `Idioma del reporte: ${lang === "es" ? "español de México" : "inglés"}.\nPregunta: ${question || "Ninguna. Elige lo más importante para la gerencia."}\n${input.sample ? "Son datos de ejemplo: escribe el reporte completo y recuérdalo en \"limits\".\n" : ""}\n<datos>\n${JSON.stringify(data)}\n</datos>` }],
    });
    const message = await stream.finalMessage();
    if (message.stop_reason === "refusal") return { ok: false, reason: "refused" };
    if (message.stop_reason === "max_tokens") return { ok: false, reason: "long" };
    if (message.stop_reason !== "end_turn") return { ok: false, reason: "failed" };
    const body = message.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
    return { ok: true, content: JSON.parse(body) as ReportContent, model: message.model };
  } catch (e) { return { ok: false, reason: problemOf(e) }; }
}
