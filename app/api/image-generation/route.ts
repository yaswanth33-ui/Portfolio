import { NextResponse } from 'next/server';

// Text-to-image generation endpoint
// Accepts JSON: { prompt: string }

const FALLBACK_MODEL = 'stabilityai/sd-turbo';

function svgPlaceholder(lines: string[], accent: string = '#ff2fb9'): string {
  const body = lines.map((l, i) => `<text x='50%' y='${48 + i * 10}%' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='${i===0?24:14}' fill='url(#g)'>${l}</text>`).join('');
  return `<svg xmlns='http://www.w3.org/2000/svg' width='512' height='512' viewBox='0 0 512 512'>`+
    `<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='${accent}'/><stop offset='100%' stop-color='#00eaff'/></linearGradient></defs>`+
    `<rect width='512' height='512' rx='32' fill='#111'/>`+
    `<rect x='8' y='8' width='496' height='496' rx='28' fill='none' stroke='url(#g)' stroke-width='4' stroke-dasharray='12 10'/>`+
    body +
    `</svg>`;
}

export async function POST(req: Request) {
  try {
    if (!(req.headers.get('content-type') || '').toLowerCase().includes('application/json')) {
      return NextResponse.json({ ok: false, error: 'expected application/json' }, { status: 400 });
    }
    const { prompt } = await req.json().catch(() => ({}));
    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({ ok: false, error: 'missing prompt' }, { status: 400 });
    }

    const HF_API = process.env.HF_API_KEY;
    const chosen = process.env.HF_IMAGE_MODEL || 'runwayml/stable-diffusion-v1-5';

    if (!HF_API) {
      const svg = svgPlaceholder(['No HF_API_KEY', 'Set in .env.local']);
      return NextResponse.json({ ok: true, image: `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`, warning: 'missing-api-key' });
    }

    const attempt = async (m: string) => fetch(`https://api-inference.huggingface.co/models/${m}` , {
      method: 'POST',
      headers: { Authorization: `Bearer ${HF_API}`, Accept: 'image/png', 'Content-Type': 'application/json' },
      body: JSON.stringify({ inputs: prompt })
    });

    let res = await attempt(chosen);
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      if (res.status === 401 || res.status === 403) {
        const svg = svgPlaceholder(['Access Denied', 'Check HF key']);
        return NextResponse.json({ ok: true, image: `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`, warning: 'hf-permission', hf_status: res.status });
      }
      if ([429,503,524,408].includes(res.status) || /loading/i.test(text)) {
        if (chosen !== FALLBACK_MODEL) {
          const fb = await attempt(FALLBACK_MODEL);
          if (fb.ok) {
            const ab2 = await fb.arrayBuffer();
            const b642 = Buffer.from(ab2).toString('base64');
            return NextResponse.json({ ok: true, image: `data:image/png;base64,${b642}`, warning: `fallback-from-${chosen}` });
          }
        }
      }
      const svg = svgPlaceholder(['Generation Failed', `Status ${res.status}`]);
      return NextResponse.json({ ok: true, image: `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`, warning: 'hf-error', hf_status: res.status });
    }

    const ab = await res.arrayBuffer();
    const b64 = Buffer.from(ab).toString('base64');
    return NextResponse.json({ ok: true, image: `data:image/png;base64,${b64}` });
  } catch (err: any) {
    const svg = svgPlaceholder(['Unexpected Error', 'See server logs']);
    return NextResponse.json({ ok: true, image: `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`, warning: 'exception', error: String(err?.message || err) });
  }
}
