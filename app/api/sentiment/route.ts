import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const text = String(body?.text ?? '');

    // sentiment package is an installed dependency (AFINN-based, small)
    // Using a direct import here is fine because it's a server-side dependency
    // and present in package.json.
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const Sentiment = (await import('sentiment')).default || (await import('sentiment'));
    const s = new Sentiment();
    const out = s.analyze(text || '');

    // Normalize score roughly into [0,1] where -5 -> 0, 0 -> 0.5, +5 -> 1
    const normalized = Math.min(1, Math.max(0, (out.score + 5) / 10));
    const label = normalized < 0.33 ? 'Negative' : normalized < 0.66 ? 'Neutral' : 'Positive';

    return NextResponse.json({ ok: true, score: normalized, label, raw: out });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: String(err?.message || err) }, { status: 500 });
  }
}
