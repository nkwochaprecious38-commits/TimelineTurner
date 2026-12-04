import { NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseServer } from '@/lib/supabase/server';
const S = z.object({ kind: z.enum(['demo', 'contact', 'newsletter']).default('demo'), name: z.string().trim().min(1).max(120), email: z.string().trim().email().max(200), company: z.string().max(160).optional(), company_type: z.string().max(60).optional(), message: z.string().max(2000).optional() });
export async function POST(req: Request) {
  const p = S.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: 'Please check the form fields.' }, { status: 400 });
  const sb = await supabaseServer();
  const { error } = await sb.from('tlt_leads').insert(p.data);
  if (error) return NextResponse.json({ error: 'Could not send right now. Please try again.' }, { status: 500 });
  return NextResponse.json({ ok: true });
}
