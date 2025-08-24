import { NextResponse } from 'next/server';

function splitSentences(text: string) {
  return text.match(/[^.!?]+[.!?]?/g) || [text];
}

function tokenize(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
}

export async function POST(req: Request) {
  try {
    const { text = '', maxSentences = 3 } = await req.json();
    const sents = splitSentences(String(text || '')).map(s => s.trim()).filter(Boolean);

    // If text is short, return it directly
    if (sents.length <= Number(maxSentences)) {
      return NextResponse.json({ ok: true, summary: sents.join(' ') });
    }

    // If Hugging Face API key is present, prefer abstractive model
  const HF_API = process.env.HF_API_KEY;
  const HF_SUMMARY_MODEL = process.env.HF_SUMMARY_MODEL || 'facebook/bart-large-cnn';
    let hfError: string | null = null;
    if (HF_API) {
      try {
        const hfRes = await fetch(`https://api-inference.huggingface.co/models/${HF_SUMMARY_MODEL}`, { method: 'POST', headers: { Authorization: `Bearer ${HF_API}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ inputs: text }) });
        if (hfRes.ok) {
          const out = await hfRes.json();
          // HF summarization often returns [{ summary_text: '...' }]
          if (Array.isArray(out) && out[0]?.summary_text) return NextResponse.json({ ok: true, summary: out[0].summary_text, raw: out });
          if (out?.summary_text) return NextResponse.json({ ok: true, summary: out.summary_text, raw: out });
        } else {
          hfError = `hf-status:${hfRes.status}`;
        }
      } catch (hfErr) {
        try { hfError = typeof hfErr === 'string' ? hfErr : JSON.stringify(hfErr); } catch { hfError = String(hfErr); }
      }
    }

    const tf: Record<string, number> = {};
    const tokensAll = tokenize(text);
    for (const w of tokensAll) tf[w] = (tf[w] || 0) + 1;

    // score sentences: term-frequency sum, length normalization, and position bias
    const scored = sents.map((s, i) => {
      const toks = tokenize(s);
      // base score = sum of tf weights
      const base = toks.reduce((acc, t) => acc + (tf[t] || 0), 0);
      const lengthNorm = Math.sqrt(Math.max(1, toks.length));
      const positionBias = 1 + (1 - i / Math.max(1, sents.length - 1)) * 0.15; // earlier sentences slightly boosted
      const shortPenalty = toks.length < 3 ? 0.5 : 1; // ignore extremely short fragments
      const score = (base / lengthNorm) * positionBias * shortPenalty;
      return { i, s, score };
    }).filter(x => x.score > 0).sort((a,b) => b.score - a.score).slice(0, Number(maxSentences)).sort((a,b) => a.i - b.i);

    const summary = scored.map(x => x.s).join(' ');
  return NextResponse.json({ ok: true, summary });
  } catch (err: any) {
    return NextResponse.json({ ok:false, error: String(err?.message || err) }, { status: 500 });
  }
}
