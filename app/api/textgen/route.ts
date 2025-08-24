import { NextResponse } from 'next/server';

// Text generation endpoint
// Accepts JSON: { prompt: string, max_new_tokens?: number }
// Uses Hugging Face Inference; falls back to a lightweight heuristic continuation.

// Support multiple env var naming conventions (your .env uses HF_TEXT_GENERATION_MODEL)
const PRIMARY_MODEL = process.env.HF_TEXT_GENERATION_MODEL || process.env.HF_TEXTGEN_MODEL || 'mistralai/Mistral-7B-Instruct-v0.3';
const SECONDARY_MODEL = process.env.HF_TEXT_GENERATION_FALLBACK_MODEL || process.env.HF_TEXTGEN_FALLBACK_MODEL || 'HuggingFaceH4/zephyr-7b-beta';

interface FallbackOpts { elaborate?: boolean; }
function lightweightFallback(originalPrompt: string, opts: FallbackOpts = {}): string {
  const base = originalPrompt.trim();
  const q = base.toLowerCase();
  // Rich topic-aware branches
  if(q.includes('quantum computing')){
    return `Quantum Computing (Simple Explanation)\n\n1. Core Idea\nInstead of bits that are either 0 or 1, quantum computers use qubits which can be in a blend (superposition) of 0 and 1 until measured.\n\n2. Why Qubits Are Special\n- Superposition: A qubit holds a probability spread over states, letting many possibilities be explored at once.\n- Entanglement: Qubits can become linked so that changing or measuring one affects the other instantly (correlated outcomes).\n- Interference: Quantum phases can amplify correct computational paths and cancel wrong ones.\n\n3. Simple Analogy\nImagine trying every path in a maze simultaneously, then interfering to keep only promising exits. Classical computers walk paths one after another; quantum tries a structured "many at once" approach.\n\n4. What It’s Good For (Research / Potential)\n- Factoring & cryptanalysis (Shor’s algorithm)\n- Searching large spaces (Grover’s speedup)\n- Optimization & scheduling (quantum-inspired heuristics)\n- Simulating molecules & materials (native quantum behavior)\n\n5. Current Limitations\n- Qubits are fragile (noise / decoherence)\n- Error correction is very resource hungry\n- Algorithms are still specialized and scarce\n\n6. Today’s Reality\nMost devices are small / noisy (NISQ era). Hybrid workflows combine classical pre/post-processing with quantum subroutines.\n\n7. Quick Summary\nQuantum computers leverage superposition, entanglement and interference to explore computational spaces differently—not universally faster, but powerful for certain structured problems.`;
  }
  if(q === 'rag' || (q.includes('retrieval') && q.includes('generation'))){
    return `RAG (Retrieval-Augmented Generation)\n\nPurpose\nGround model outputs in up-to-date or domain-specific sources to reduce hallucination.\n\nPipeline\n1. Embed query -> vector\n2. Retrieve top-k chunks (vector / hybrid search)\n3. Assemble context window (citations, metadata)\n4. LM generates answer constrained to context\n5. Optional post-checks (filters, scoring, citation validation)\n\nDesign Choices\n- Chunk size & overlap affect recall vs noise\n- Embedding model: semantic quality vs latency\n- Retrieval: pure vector vs hybrid lexical+vector\n- Context formatting: delimiters, section headers, source tags\n- Guardrails: refusal triggers, attribution enforcement\n\nCommon Pitfalls\n- Context overflow / truncation\n- Irrelevant chunks from poor embeddings\n- Missing source attribution\n- Latency stacking (sequential retrieval + generation)\n\nMini Prompt Template\nSYSTEM: Ground your answer only in provided context. If absent, say you don't know.\nCONTEXT:\n<chunks>...\nQUESTION: <user question>\n\nBenefit\nFast knowledge updates by re-indexing instead of re-training.`;
  }
  if(base.length < 12) return base + ' is an interesting topic—add more detail for a deeper answer.';
  if(opts.elaborate){
    // Structured generic elaboration
    return `Detailed Explanation Framework\n\nTopic\n${base}\n\n1. Overview\nProvide a concise definition and core purpose.\n\n2. Key Components\nList the main building blocks or phases involved.\n\n3. Process / Flow\nDescribe how the components interact step-by-step.\n\n4. Benefits\nExplain concrete advantages (speed, accuracy, cost, usability).\n\n5. Limitations / Trade-offs\nOutline constraints, typical failure modes, edge cases.\n\n6. Best Practices\nGuidelines that improve reliability, performance or maintainability.\n\n7. Example\nGive a small illustrative scenario or pseudo-flow.\n\n8. Summary\nReinforce the essence in one or two crisp sentences.`;
  }
  // Concise generic fallback
  const genericOpeners = ['Overview','Summary','Key points','Notable aspects'];
  const seed = Array.from(base).reduce((a,c)=> (a*33 + c.charCodeAt(0))>>>0, 0);
  const opener = genericOpeners[seed % genericOpeners.length];
  return `${opener}: ${base}. Clarify audience, scope or constraints for a more tailored, in-depth answer.`;
}

export async function POST(req: Request) {
  try {
    if(!(req.headers.get('content-type')||'').includes('application/json')){
      return NextResponse.json({ ok:false, error:'expected application/json' }, { status:400 });
    }
  const { prompt, max_new_tokens = 512, temperature = 0.7, elaborate = false } = await req.json().catch(()=>({}));
    if(!prompt || typeof prompt !== 'string'){
      return NextResponse.json({ ok:false, error:'missing prompt' }, { status:400 });
    }
  const originalPrompt = prompt.trim();
  let trimmed = originalPrompt;
    if(elaborate){
      // Light instruction layer to encourage richer detail without leaking original prompt mid-output.
      trimmed = `Provide a thorough, structured and richly detailed explanation. Use clear sections when helpful.\n\nPrompt: ${trimmed}`;
    }
    const HF_API = process.env.HF_API_KEY;
    if(!HF_API){
  return NextResponse.json({ ok:true, output: lightweightFallback(originalPrompt, { elaborate }), warning:'no-api-key', model:'local-fallback' });
    }

    const doAttempt = async (model: string, signal: AbortSignal) => {
      return fetch(`https://api-inference.huggingface.co/models/${model}`, {
        method:'POST',
        headers:{ Authorization:`Bearer ${HF_API}`, 'Content-Type':'application/json', Accept:'application/json' },
  body: JSON.stringify({ inputs: trimmed, parameters:{ max_new_tokens: Math.min(1024, Math.max(8, max_new_tokens)), temperature: Math.min(1, Math.max(0, temperature)), return_full_text:false } }),
        signal
      }).catch(e=> ({ ok:false, status:0, json: async()=>({ error:String(e) }) } as any));
    };

    // Primary attempt (longer timeout)
    const controller1 = new AbortController();
    const to1 = setTimeout(()=> controller1.abort(), 15000);
    let res = await doAttempt(PRIMARY_MODEL, controller1.signal);
    clearTimeout(to1);

    let usedModel = PRIMARY_MODEL;
    let attempt = 1;
    let lastStatus = res.status;
    let lastBody: any = null;

    const shouldRetry = (status: number, body: any) => {
      if(status === 0) return true; // network/abort
      if([429,503,524,408].includes(status)) return true;
      if(typeof body === 'object' && body && /loading|queued/i.test(JSON.stringify(body))) return true;
      return false;
    };

    if(!res.ok){
      try { lastBody = await res.json().catch(()=>null); } catch {}
      if(SECONDARY_MODEL && SECONDARY_MODEL !== PRIMARY_MODEL && shouldRetry(lastStatus, lastBody)){
        const controller2 = new AbortController();
        const to2 = setTimeout(()=> controller2.abort(), 15000);
        const res2 = await doAttempt(SECONDARY_MODEL, controller2.signal);
        clearTimeout(to2);
        if(res2.ok){
          res = res2; usedModel = SECONDARY_MODEL; attempt = 2; lastStatus = res2.status; lastBody = null;
        } else {
          try { lastBody = await res2.json().catch(()=>null); } catch {}
          res = res2; usedModel = SECONDARY_MODEL; attempt = 2; lastStatus = res2.status;
        }
      }
    }

    if(res.ok){
      let data: any = await res.json().catch(()=>null);
      let output: string | null = null;
      // HF patterns
      if(Array.isArray(data) && data[0]?.generated_text){
        output = data[0].generated_text as string;
      } else if(data?.generated_text){
        output = data.generated_text as string;
      } else if(Array.isArray(data) && data[0]?.generated_text === undefined && typeof data[0] === 'string'){
        output = data[0];
      } else if(typeof data === 'string') {
        output = data;
      }
      if(output){
        // Remove echoed prompt robustly
        if(output.startsWith(trimmed)) output = output.slice(trimmed.length);
        // Some models add leading newlines/spaces
        output = output.replace(/^\s+/, '');
        // If still too short, fallback
    if(output.length < 4) output = lightweightFallback(originalPrompt, { elaborate });
      } else {
    output = lightweightFallback(originalPrompt, { elaborate });
      }
      return NextResponse.json({ ok:true, output, model: usedModel, attempt });
    }

    // Failure path -> heuristic
  return NextResponse.json({ ok:true, output: lightweightFallback(originalPrompt, { elaborate }), warning:`hf-status-${lastStatus}`, model: usedModel, attempt, debug: lastBody });
  } catch (err:any) {
  return NextResponse.json({ ok:true, output: lightweightFallback('', { elaborate: false }) , warning:'exception', error:String(err?.message||err) });
  }
}
