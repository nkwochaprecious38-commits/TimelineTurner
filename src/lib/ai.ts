import { z } from 'zod';

export const BriefingSchema = z.object({
  headline: z.string().min(5).max(200),
  summary: z.string().min(20).max(1200),
  risks: z.array(z.object({ title: z.string().max(120), why: z.string().max(400), severity: z.enum(['low', 'medium', 'high']) })).max(6),
  actions: z.array(z.object({ title: z.string().max(120), detail: z.string().max(400) })).max(6),
  clientNote: z.string().max(700),
});
export type Briefing = z.infer<typeof BriefingSchema>;

const responseSchema = {
  type: 'OBJECT',
  properties: {
    headline: { type: 'STRING' }, summary: { type: 'STRING' },
    risks: { type: 'ARRAY', items: { type: 'OBJECT', properties: { title: { type: 'STRING' }, why: { type: 'STRING' }, severity: { type: 'STRING', enum: ['low', 'medium', 'high'] } }, required: ['title', 'why', 'severity'] } },
    actions: { type: 'ARRAY', items: { type: 'OBJECT', properties: { title: { type: 'STRING' }, detail: { type: 'STRING' } }, required: ['title', 'detail'] } },
    clientNote: { type: 'STRING' },
  },
  required: ['headline', 'summary', 'risks', 'actions', 'clientNote'],
};

export const aiConfigured = () => !!process.env.GEMINI_API_KEY;

/** The model only narrates numbers computed by the deterministic engine; it never calculates them. */
export async function briefing(context: unknown): Promise<{ ok: true; data: Briefing } | { ok: false; error: string }> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return { ok: false, error: 'AI is not configured on this deployment (GEMINI_API_KEY missing).' };
  const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
  const prompt = `You are a delivery-planning analyst for a creative/digital agency. Using ONLY the JSON facts below (all numbers were computed by a deterministic scheduler — do not recalculate or invent numbers), write a concise briefing for the agency's project lead. Be specific: cite task IDs/names. "clientNote" is a short, honest, client-safe status paragraph.\n\nFACTS:\n${JSON.stringify(context)}`;
  try {
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 25000);
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST', signal: ctl.signal,
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { temperature: 0.3, responseMimeType: 'application/json', responseSchema } }),
    });
    clearTimeout(to);
    if (!res.ok) return { ok: false, error: `AI provider returned ${res.status}.` };
    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return { ok: false, error: 'AI returned an empty response.' };
    const parsed = BriefingSchema.safeParse(JSON.parse(text));
    if (!parsed.success) return { ok: false, error: 'AI response failed validation.' };
    return { ok: true, data: parsed.data };
  } catch (e) {
    return { ok: false, error: e instanceof Error && e.name === 'AbortError' ? 'AI request timed out.' : 'AI request failed.' };
  }
}
