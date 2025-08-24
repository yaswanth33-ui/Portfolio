import { NextRequest } from 'next/server';
import { baseSystemPrompt, buildContextForQuery } from '../../../lib/portfolioContext';

const MODEL = process.env.HF_ASSIST_MODEL || 'HuggingFaceH4/zephyr-7b-beta';
const HF_KEY = process.env.HF_API_KEY;

interface ChatMessage { role: 'user' | 'assistant' | 'system'; content: string }

export async function POST(req: NextRequest){
  try {
    const body = await req.json();
  const messages: ChatMessage[] = body.messages?.slice?.(-18) || []; // keep a little more for summarization
  const priorSummary: string | undefined = body.summary || '';
    const user = messages.filter(m=>m.role==='user').slice(-1)[0];
    if(!user) return Response.json({ error: 'No user message' }, { status: 400 });

    const context = buildContextForQuery(user.content, 1800);
    const system = baseSystemPrompt();
  const convo = messages.filter(m=>m.role!=='system').map(m=>`${m.role.toUpperCase()}: ${m.content}`).join('\n');
  const summaryBlock = priorSummary ? `\nConversation summary (compressed facts to retain context):\n${priorSummary}\n` : '';
  const prompt = `${system}\n${summaryBlock}\nContext:\n${context}\n\nConversation so far (latest turns):\n${convo}\n\nAssistant:`;

    if(!HF_KEY){
      // Fallback heuristic answer
      return Response.json({ reply: heuristicAnswer(user.content, context) });
    }

    const hfResp = await fetch(`https://api-inference.huggingface.co/models/${MODEL}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${HF_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: { max_new_tokens: 180, temperature: 0.6, top_p: 0.9, repetition_penalty: 1.1, stop: ['\nUSER:','\nAssistant:','\nASSISTANT:'] }
      })
    });

    if(!hfResp.ok){
      const errText = await hfResp.text();
      return Response.json({ reply: heuristicAnswer(user.content, context), warning: `Model call failed: ${hfResp.status} ${errText}` }, { status: 200 });
    }
    const data = await hfResp.json();
    let text = '';
    if(Array.isArray(data)){
      text = data[0]?.generated_text || '';
      if(text.includes('Assistant:')){
        text = text.split(/Assistant:/i).pop() || text;
      }
    } else if(typeof data === 'object'){ text = (data as any).generated_text || JSON.stringify(data); }
    text = postProcess(text);
    if(!text.trim()) text = heuristicAnswer(user.content, context);
  // Heuristic updated summary if conversation getting long
  const updatedSummary = buildUpdatedSummary(priorSummary, messages);
  return Response.json({ reply: text, summary: updatedSummary });
  } catch (e:any){
    return Response.json({ error: 'assist_internal_error', detail: e?.message }, { status: 500 });
  }
}

function postProcess(t: string){
  return t.replace(/<\|endoftext\|>/g,'').trim();
}

function heuristicAnswer(query: string, context: string){
  const lower = query.toLowerCase();
  if(lower.includes('contact')) return 'You can reach Yaswanth via email or LinkedIn (see Contact section).';
  if(lower.includes('skill')) return 'Yaswanth specializes in computer vision, explainability (SHAP, Grad-CAM), NLP, and practical ML deployment.';
  if(lower.includes('project')){
    const lines = context.split('\n').filter(l=>l.startsWith('Project'));
    return 'Some featured projects: ' + lines.slice(0,4).map(l=>l.replace('Project ','').split(':')[0]).join(', ') + '. Want details on any of these?';
  }
  if(['yes','yeah','yep','sure','ok','okay'].some(w=>lower.trim()===w)){
    const lines = context.split('\n').filter(l=>l.startsWith('Project'));
    if(lines.length) return `Great! Which project would you like to know more about? Here are some options: ${lines.slice(0,4).map(l=>l.replace('Project ','').split(':')[0]).join(', ')}.`;
    return "Awesome! What would you like to chat about? You can ask about projects, skills, experience, or anything else.";
  }
  // General fallback: friendly, portfolio-aware
  return `Hey! I’m your AI assistant. I can chat about anything, but I’m especially knowledgeable about Yaswanth’s portfolio—AI/ML engineering, computer vision, NLP, explainability, and practical deployment. Ask about a project, skill, or experience for more details, or just chat!`;
}

// Build / update rolling summary (deterministic heuristic, no extra model call)
function buildUpdatedSummary(previous: string | undefined, messages: ChatMessage[]): string | undefined {
  if(messages.length < 10 && !previous) return previous; // not enough to summarize yet
  // Take latest 6 messages (trimmed) and merge with previous key facts (first 400 chars)
  const latest = messages.slice(-6).map(m=>`${m.role==='user'?'Q':'A'}:${m.content}`.replace(/\s+/g,' ').trim().slice(0,180));
  const prevKey = (previous||'').split(/\n/).filter(l=>l.startsWith('P:')||l.startsWith('Q:')||l.startsWith('A:')).slice(-6); // keep recent from previous
  const merged = [...prevKey, ...latest];
  // Deduplicate similar starts
  const seen = new Set<string>();
  const cleaned: string[] = [];
  for(const line of merged.reverse()) { // reverse to prioritize newest
    const sig = line.slice(0,50);
    if(seen.has(sig)) continue; seen.add(sig); cleaned.push(line);
    if(cleaned.length>18) break;
  }
  const summary = cleaned.reverse().join('\n');
  return summary.slice(0,1200);
}
