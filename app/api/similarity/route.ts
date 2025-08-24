import { NextResponse } from 'next/server';

// Text similarity endpoint
// Accepts JSON: { text1: string, text2: string }
// Uses embedding model if HF_API_KEY + HF_SIMILARITY_MODEL present; otherwise falls back to token overlap score.

function tokenize(s: string){
  return s.toLowerCase().replace(/[^a-z0-9\s]/g,' ').split(/\s+/).filter(Boolean);
}
function overlapScore(a: string, b: string){
  const ta = tokenize(a); const tb = tokenize(b);
  if(!ta.length || !tb.length) return 0;
  const setB = new Set(tb);
  let match = 0; for(const t of ta) if(setB.has(t)) match++;
  return match / Math.max(ta.length, tb.length);
}

export async function POST(req: Request){
  try {
    if(!(req.headers.get('content-type')||'').includes('application/json')){
      return NextResponse.json({ ok:false, error:'expected application/json' }, { status:400 });
    }
    const { text1, text2 } = await req.json().catch(()=>({}));
    if(!text1 || !text2 || typeof text1!=='string' || typeof text2!=='string'){
      return NextResponse.json({ ok:false, error:'missing text1/text2' }, { status:400 });
    }

    const HF_API = process.env.HF_API_KEY;
    const MODEL = process.env.HF_SIMILARITY_MODEL || 'sentence-transformers/all-MiniLM-L6-v2';

    if(!HF_API){
      return NextResponse.json({ ok:true, score: overlapScore(text1, text2), method:'fallback', model:'token-overlap' });
    }

    // Hugging Face Embedding Inference
    const controller = new AbortController();
    const to = setTimeout(()=>controller.abort(), 8000);
    const res = await fetch(`https://api-inference.huggingface.co/feature-extraction/${MODEL}`, {
      method:'POST',
      headers:{ Authorization:`Bearer ${HF_API}`, 'Content-Type':'application/json' },
      body: JSON.stringify({ inputs: [text1, text2] }),
      signal: controller.signal
    }).catch(e=> ({ ok:false, status:0, json: async()=>({ error:String(e) }) } as any));
    clearTimeout(to);

    if(res.ok){
      let data: any = await res.json().catch(()=>null);
      if(Array.isArray(data) && data.length===2 && Array.isArray(data[0]) && Array.isArray(data[1])){
        const v1: number[] = data[0];
        const v2: number[] = data[1];
        const dot = v1.reduce((s,n,i)=> s + n * (v2[i]||0), 0);
        const n1 = Math.sqrt(v1.reduce((s,n)=> s + n*n, 0)) || 1;
        const n2 = Math.sqrt(v2.reduce((s,n)=> s + n*n, 0)) || 1;
        const score = dot / (n1 * n2);
        return NextResponse.json({ ok:true, score, method:'hf', model: MODEL });
      }
      return NextResponse.json({ ok:true, score: overlapScore(text1, text2), method:'fallback', model:'token-overlap', warning:'unexpected-hf-shape' });
    }

    return NextResponse.json({ ok:true, score: overlapScore(text1, text2), method:'fallback', model:'token-overlap', warning:`hf-status-${res.status}` });
  } catch(err:any){
    return NextResponse.json({ ok:true, score:0, method:'error', model:'token-overlap', warning:'exception', error:String(err?.message||err) });
  }
}
