import { NextResponse } from 'next/server';

// Vision Question Answering endpoint
// Accepts JSON: { image: dataURL(base64), question: string }
// Uses HF VQA model if available, fallback heuristic returns simple labels.

function parseDataUrl(dataUrl: string){
  const m = /^data:(image\/(?:png|jpeg|jpg|webp));base64,(.+)$/i.exec(dataUrl);
  if(!m) return null; return { mime: m[1], b64: m[2] };
}

export async function POST(req: Request){
  try {
    if(!(req.headers.get('content-type')||'').includes('application/json')){
      return NextResponse.json({ ok:false, error:'expected application/json' }, { status:400 });
    }
    const { image, question } = await req.json().catch(()=>({}));
    if(!image || typeof image!=='string' || !question || typeof question!=='string'){
      return NextResponse.json({ ok:false, error:'missing image/question' }, { status:400 });
    }
    const parsed = parseDataUrl(image);
    if(!parsed){
      return NextResponse.json({ ok:false, error:'image must be data URL (png/jpeg/webp)' }, { status:400 });
    }
    if(image.length > 6_000_000){
      return NextResponse.json({ ok:false, error:'image too large (>6MB string)' }, { status:413 });
    }

  // Safe non-null base64 (we returned above if parsed is null)
  const baseImageB64 = parsed.b64;

  const HF_API = process.env.HF_API_KEY;
  const PRIMARY_MODEL = process.env.HF_VISION_QA_MODEL || 'Salesforce/blip-vqa-base';
  const FALLBACK_MODEL = process.env.HF_VISION_QA_FALLBACK_MODEL || 'dandelin/vilt-b32-finetuned-vqa';

    if(!HF_API){
      return NextResponse.json({ ok:false, error:'No API key available for vision QA model.', model:'none', method:'none', reason:'no-api-key' }, { status: 503 });
    }

        async function callModel(model: string, abortMs: number, variant: 'dataurl'|'base64'){
          const controller = new AbortController();
          const to = setTimeout(()=>controller.abort(), abortMs);
          const imgPayload = variant==='dataurl'? image : baseImageB64; // remove prefix for second attempt
          const payload = { inputs: { question, image: imgPayload } };
          const res = await fetch(`https://api-inference.huggingface.co/models/${model}`, {
            method:'POST',
            headers:{ Authorization:`Bearer ${HF_API}`, 'Content-Type':'application/json', Accept:'application/json' },
            body: JSON.stringify(payload),
            signal: controller.signal
          }).catch(e=> ({ ok:false, status:0, json: async()=>({ error:String(e) }) } as any));
          clearTimeout(to);
          return res;
        }

        // Try up to two payload variants for primary model
        let res = await callModel(PRIMARY_MODEL, 18000, 'dataurl');
        let variantUsed: 'dataurl' | 'base64' = 'dataurl';
        if(!res.ok || res.status===503){
          // retry with pure base64 (some models prefer raw base64 string)
          const res2 = await callModel(PRIMARY_MODEL, 18000, 'base64');
          if(res2.ok) { res = res2; variantUsed = 'base64'; }
        }
    let usedModel = PRIMARY_MODEL;
    let attempt = 1;
    let status = res.status;
    // Poll logic for loading queues (HF returns 503 w/ loading message) before switching model
    const MAX_POLL = 2;
    if(!res.ok && status === 503){
      try {
        const body = await res.json().catch(()=>null);
        if(body && /loading/i.test(JSON.stringify(body))){
          for(let i=0;i<MAX_POLL;i++){
            await new Promise(r=>setTimeout(r, 2000 + i*1000));
            const retry = await callModel(usedModel, 12000, variantUsed);
            if(retry.ok){ res = retry; status = retry.status; break; }
          }
        }
      } catch {}
    }

    if(!res.ok && [0,408,429,500,502,503,524].includes(status) && FALLBACK_MODEL && FALLBACK_MODEL !== PRIMARY_MODEL){
      const res2 = await callModel(FALLBACK_MODEL, 18000, 'dataurl');
      if(res2.ok){ res = res2; usedModel = FALLBACK_MODEL; attempt = 2; status = res2.status; variantUsed = 'dataurl'; }
      else {
        status = res2.status; res = res2; usedModel = FALLBACK_MODEL; attempt = 2;
        if(!res.ok){
          const res3 = await callModel(FALLBACK_MODEL, 18000, 'base64');
          if(res3.ok){ res = res3; status = res3.status; variantUsed = 'base64'; }
        }
      }
    }

    // If we have a successful HF response, parse and return it.
    if(res.ok){
      const data: any = await res.json().catch(()=>null);
      let answer: string | undefined;
      if(Array.isArray(data)){
        if(data[0]?.generated_text) answer = data[0].generated_text;
        else if(data[0]?.answer) answer = data[0].answer;
      }
      if(!answer && data?.answer) answer = data.answer;
      if(!answer && data?.generated_text) answer = data.generated_text;
      if(!answer) answer = '(no answer)';
      return NextResponse.json({ ok:true, answer, model: usedModel, attempt, variant: variantUsed });
    }

  // Final fallback: explicit error if all model attempts failed.
  return NextResponse.json({ ok:false, error:'Vision QA model failed to answer.', model: usedModel, attempt, warning:`hf-status-${status}`, method:'none', reason:'model-error', variant: variantUsed }, { status: 502 });
  } catch(err:any){
    return NextResponse.json({ ok:true, answer:'(fallback) Error performing VQA.', model:'error', warning:'exception', error:String(err?.message||err), reason:'exception' });
  }
}
