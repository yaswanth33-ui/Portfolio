import { NextResponse } from 'next/server';

// Image -> 3D Fusion endpoint (distinct from /api/text3d)
// Accepts JSON: { prompt?: string, image: string (data URL OR raw base64), options?: { detail?: number } }
// Returns procedural 3D parameters + echoes texture. Attempts optional HF 3D model if configured.

type Shape = 'box' | 'sphere' | 'torus' | 'icosahedron';

function hash(str: string) {
  let h = 0; for (let i=0;i<str.length;i++) h = (h*33 + str.charCodeAt(i)) >>> 0; return h>>>0;
}
function pickShape(h: number): Shape { return ['box','sphere','torus','icosahedron'][h % 4] as Shape; }
function hslToHex(h:number,s:number,l:number){
  const a=s*Math.min(l,1-l);const f=(n:number)=>{const k=(n+h/30)%12;const c=l-a*Math.max(Math.min(k-3,9-k,1),-1);return Math.round(255*c).toString(16).padStart(2,'0');};
  return `#${f(0)}${f(8)}${f(4)}`;
}
function deriveColor(prompt: string|undefined, image: string){
  const slice = image.slice(0,1500)+(prompt||'');
  const h = hash(slice);
  const hue = h % 360; const s = 55 + (h % 40); const l = 42 + (h % 16);
  return hslToHex(hue,s/100,l/100);
}

export async function POST(req: Request){
  try {
    if(!(req.headers.get('content-type')||'').includes('application/json')){
      return NextResponse.json({ ok:false, error:'expected application/json' }, { status:400 });
    }
    const { prompt = '', image, options = {} } = await req.json().catch(()=>({})); // prompt optional
    if(!image || typeof image !== 'string'){
      return NextResponse.json({ ok:false, error:'missing image (data URL)' }, { status:400 });
    }
    // Accept either data URL or raw base64 (assume PNG if raw)
    let imageDataUrl = image;
    if(!/^data:image\//i.test(image)) {
      const base64Snippet = image.replace(/\s+/g,'').slice(0,100);
      if(!/^[A-Za-z0-9+/=]+$/.test(base64Snippet)) {
        return NextResponse.json({ ok:false, error:'image must be data URL or base64' }, { status:400 });
      }
      imageDataUrl = `data:image/png;base64,${image}`;
    }
    if(imageDataUrl.length > 5_000_000){
      return NextResponse.json({ ok:false, error:'image too large (>5MB string)' }, { status:413 });
    }
    const base = (prompt||'').trim();
    const h = hash(imageDataUrl + base);
    const shape = pickShape(h ^ 0x9e3779b1);
    const color = deriveColor(base, imageDataUrl);
    const detail = typeof options.detail === 'number' ? Math.min(3, Math.max(0, options.detail)) : (h % 3);
    const twist = ((h>>>7) % 8)/8;
    const wobble = ((h>>>13)%6)/60 + 0.03;

    // Optional HF 3D model call
    const HF_API = process.env.HF_API_KEY;
    const HF_IMAGE3D_MODEL = process.env.HF_IMAGE3D_MODEL || process.env.HF_TEXT3D_MODEL; // reuse if dedicated not set
    let remote: any = null; let warning: string | undefined;
    if(HF_API && HF_IMAGE3D_MODEL){
      try {
        const controller = new AbortController();
        const to = setTimeout(()=>controller.abort(), 4000);
        const hfRes = await fetch(`https://api-inference.huggingface.co/models/${HF_IMAGE3D_MODEL}`, {
          method:'POST',
          headers:{ Authorization:`Bearer ${HF_API}`,'Content-Type':'application/json' },
          body: JSON.stringify({ inputs: base || 'image to 3d', parameters:{ guidance_scale: 3 } }),
          signal: controller.signal
        });
        clearTimeout(to);
        if(hfRes.ok){
          remote = { status:'success' };
        } else {
          warning = `hf-status-${hfRes.status}`;
        }
      } catch(e:any){ warning = 'hf-timeout-or-error'; }
    }

  return NextResponse.json({ ok:true, mode:'image3d', prompt: base, shape, color, detail, twist, wobble, texture: imageDataUrl, remote, warning });
  } catch(err:any){
    return NextResponse.json({ ok:false, error:String(err?.message||err) }, { status:500 });
  }
}
