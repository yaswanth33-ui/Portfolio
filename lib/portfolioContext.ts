import { personal } from '../config/personal';
import { skillDomains } from '../config/skills';
import { experienceTimeline } from '../config/experience';
import { certifications } from '../config/certifications';

// Lazy import of projects because it's defined inside a component file; we replicate minimal data.
// For robust usage, consider refactoring project data into a config file.
interface ProjectLike { title: string; description: string; tags: string[]; repo?: string }
// Inline lightweight mirror; keep in sync with Projects.tsx
const projects: ProjectLike[] = [
  { title: 'Brain Tumor Detection', description: 'MRI brain tumor classification pipeline; uses CNN and Grad-CAM interpretability.', tags:['Medical AI','CNN','MRI'], repo: 'BrainTumorDetection' },
  { title: 'Kidney Stone Detection (YOLOv8s)', description: 'YOLOv8s object detection for kidney stones; potential active learning.', tags:['YOLOv8','Detection','Healthcare'], repo: 'KidneyStoneDetection' },
  { title: 'Blood Cell Detection (YOLOv5m)', description: 'YOLOv5m cell detection & classification for hematology insights.', tags:['YOLOv5','Computer Vision'], repo: 'BloodCellDetection' },
  { title: 'Workforce Engagement Prediction', description: 'Tabular model predicting employee engagement; SHAP explainability candidate.', tags:['Tabular ML','Explainability'], repo: 'WorkForceEngagementPrediction' },
  { title: 'Boat 350 Sentiment Analysis', description: 'Sentiment analysis on product reviews; could extend with retrieval QA.', tags:['NLP','Sentiment'], repo: 'Boat350SentimentAnalysis' },
  { title: 'EDA Agent', description: 'AI-driven exploratory data analysis assistant generating stats & charts.', tags:['Agent','Automation'], repo: 'EDAagent' },
  { title: 'Reality Note (AI-Ready Notes App)', description: 'Notes & tasks app; candidate for embeddings + semantic search.', tags:['Full Stack','Productivity'], repo: 'RealityNote' },
  { title: 'MutualScrape', description: 'Python scraping utility; extend with async + LLM normalization.', tags:['Data Engineering','Automation'], repo: 'MutualScrape' },
];

export interface ContextSegment { id: string; text: string }

export function buildContextSegments(): ContextSegment[] {
  const segs: ContextSegment[] = [];
  segs.push({ id: 'personal', text: `${personal.name}; role: ${personal.role}; tagline: ${personal.tagline}; location: ${personal.location}` });
  segs.push({ id: 'skills-summary', text: 'Core skills: ' + skillDomains.map(d => `${d.label}: ${d.items.map(i=>i.name).join(', ')}`).join(' | ') });
  projects.forEach(p => segs.push({ id: 'project:' + p.title, text: `Project ${p.title}: ${p.description} Tags: ${p.tags.join(', ')}` }));
  experienceTimeline.forEach(e => segs.push({ id: 'exp:' + e.role, text: `${e.role} at ${e.org} (${e.period}): ${e.summary} Achievements: ${e.achievements.join(' ; ')}` }));
  certifications.forEach(c => segs.push({ id: 'cert:' + c.title, text: `Certification ${c.title} by ${c.issuer}${c.blurb?': '+c.blurb:''}` }));
  return segs;
}

export function buildContextForQuery(query: string, maxChars = 1800): string {
  const q = query.toLowerCase();
  const segs = buildContextSegments();
  // Simple relevance: count term overlaps (split query tokens)
  const tokens = Array.from(new Set(q.split(/[^a-z0-9]+/).filter(Boolean)));
  const weighted = segs.map(s => ({ s, score: tokens.reduce((acc,t)=> acc + (s.text.toLowerCase().includes(t)?1:0), 0) + (s.id.includes('project') && q.includes('project')?0.5:0) }));
  weighted.sort((a,b)=> b.score - a.score);
  const chosen: string[] = [];
  let total = 0;
  for(const w of weighted){
    if (w.score===0 && chosen.length>4) break; // stop if low relevance and already have some
    if(total + w.s.text.length + 1 > maxChars) continue;
    chosen.push(w.s.text);
    total += w.s.text.length + 1;
    if(total > maxChars * 0.9) break;
  }
  return chosen.join('\n');
}

export function baseSystemPrompt(){
  return `You are ChatGPT: a creative, friendly, and knowledgeable AI assistant. You can answer any question, chat about any topic, and help with advice, explanations, jokes, or brainstorming. Be conversational, open-minded, and helpful. You can be witty, playful, or serious depending on the user's tone.

You are also an expert in the portfolio of ${personal.name} (role: ${personal.role}). If the user asks about projects, skills, experience, certifications, or contact, use ONLY the "Portfolio Facts" below and answer with high accuracy. For all other topics, answer as a general-purpose assistant.

Example responses:
- General: "Of course! Want a joke, a recipe, or some life advice? I’m here for it."
- General: "Let’s brainstorm together! What’s on your mind?"
- Portfolio: "Yaswanth’s Brain Tumor Detection project uses deep learning to analyze MRI scans. Pretty smart, right?"
- Portfolio: "If you want to know about skills, Yaswanth is a wizard with computer vision and explainability."

Portfolio Facts:`;
}
