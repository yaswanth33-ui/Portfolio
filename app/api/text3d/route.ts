import { NextResponse } from 'next/server';

// Text -> 3D procedural generation placeholder endpoint.
// Accepts JSON: { prompt: string }
// Returns a lightweight param set the client can use to render a primitive shape.
// If a Hugging Face 3D model (HF_TEXT3D_MODEL) is configured & accessible, we attempt a call
// but still fall back immediately to deterministic procedural params to keep UX snappy.

type Shape = 'box' | 'sphere' | 'torus' | 'icosahedron';

function hashPrompt(prompt: string): number {
  let h = 0;
  for (let i = 0; i < prompt.length; i++) h = (h * 31 + prompt.charCodeAt(i)) >>> 0;
  return h >>> 0;
}

function pickShape(h: number): Shape {
  const shapes: Shape[] = ['box','sphere','torus','icosahedron'];
  return shapes[h % shapes.length];
}

function hashColor(h: number): string {
  // Generate a visually pleasing color (avoid extremes) in HSL then convert to hex.
  const hue = h % 360;
  const s = 55 + (h % 40); // 55-94
  const l = 40 + (h % 20); // 40-59
  return hslToHex(hue, s/100, l/100);
}

function hslToHex(h: number, s: number, l: number) {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

export async function POST(req: Request) {
  try {
    if (!(req.headers.get('content-type') || '').includes('application/json')) {
      return NextResponse.json({ ok:false, error:'expected application/json' }, { status: 400 });
    }
  const { prompt, image } = await req.json().catch(() => ({}));
  if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({ ok:false, error:'missing prompt' }, { status: 400 });
    }

    const h = hashPrompt(prompt.trim());
    const shape = pickShape(h);
    let color = hashColor(h ^ 0x9e3779b1);
    let texture: string | undefined;
    if (image && typeof image === 'string' && image.length < 5_000_000) { // sanity size cap (~5MB string)
      texture = image;
      // derive a color from image string hash for determinism
      const ih = hashPrompt(image.slice(0, 2000));
      color = hashColor(ih ^ h);
    }
    // detail level for icosahedron / subdivisions etc.
    const detail = (h % 3) + 0; // 0-2
    const twist = ((h >>> 5) % 8) / 8; // 0-0.875
    const wobble = ((h >>> 11) % 6) / 60 + 0.02; // 0.02 - ~0.12

    // Optional: attempt remote HF 3D model call (non-blocking / best-effort)
    const HF_API = process.env.HF_API_KEY;
    const HF_TEXT3D_MODEL = process.env.HF_TEXT3D_MODEL; // e.g., openai/shap-e (placeholder)
    let remote: any = null;
    let warning: string | undefined;
    if (HF_API && HF_TEXT3D_MODEL) {
      try {
        const controller = new AbortController();
        const t = setTimeout(() => controller.abort(), 3500); // fail fast for UX
        const hfRes = await fetch(`https://api-inference.huggingface.co/models/${HF_TEXT3D_MODEL}`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${HF_API}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ inputs: prompt }),
          signal: controller.signal
        });
        clearTimeout(t);
        if (hfRes.ok) {
          // We don't parse large 3D assets here; just note success.
          remote = { status: 'success' };
        } else {
          warning = `hf-status-${hfRes.status}`;
        }
      } catch (e:any) {
        warning = 'hf-timeout-or-error';
      }
    }

  return NextResponse.json({ ok:true, prompt, shape, color, detail, twist, wobble, remote, warning, texture });
  } catch (err:any) {
    return NextResponse.json({ ok:false, error:String(err?.message||err) }, { status:500 });
  }
}
