export interface SkillItem { name: string; level: number; group: string }
export interface SkillDomain { key: string; label: string; items: SkillItem[] }

// NOTE: Levels are provisional; adjust to match exact resume proficiency.
export const skillDomains: SkillDomain[] = [
  {
    key: 'Programming',
    label: 'Programming',
    items: [
  // Strong Python usage across ALL repos (vision, NLP, automation)
  { name: 'Python', level: 93, group: 'Core' },
  { name: 'SQL', level: 84, group: 'Core' },
  { name: 'R', level: 56, group: 'Core' },
  { name: 'Java', level: 60, group: 'Core' },
  // TypeScript present in RealityNote (full‑stack note app)
  { name: 'TypeScript / JS', level: 70, group: 'Core' },
  { name: 'Angular', level: 58, group: 'Frontend' },
  { name: 'React / Next.js', level: 68, group: 'Frontend' },
  

    ]
  },
  {
    key: 'ML',
    label: 'ML & Analytics',
    items: [
  { name: 'Supervised / Ensemble', level: 88, group: 'Foundations' }, // WorkforceEngagementPrediction
  { name: 'Feature Engineering', level: 90, group: 'Foundations' },
  { name: 'Model Evaluation & Metrics', level: 87, group: 'Foundations' },
  { name: 'Explainability (SHAP)', level: 78, group: 'Foundations' },
  { name: 'Agentic EDA (Automation)', level: 74, group: 'Foundations' } // EDAagent
    ]
  },
  {
    key: 'Deep Learning',
    label: 'Deep Learning & Vision',
    items: [
  // Multiple dedicated CV repos (BrainTumorDetection, KidneyStoneDetection, BloodCellDetection)
  { name: 'CNNs & Transfer Learning', level: 90, group: 'Vision' },
  { name: 'YOLOv5/v8 Detection', level: 88, group: 'Vision' },
  { name: 'Grad-CAM', level: 75, group: 'Vision' },
  { name: 'Regularization & Optimization', level: 76, group: 'Vision' }
    ]
  },
  {
    key: 'NLP',
    label: 'NLP & LLM',
    items: [
  { name: 'Sentiment / Text Classification', level: 82, group: 'LLM / NLP' }, // Boat350SentimentAnalysis
      { name: 'Prompt Engineering', level: 73, group: 'LLM / NLP' },
      { name: 'Embeddings / Retrieval', level: 70, group: 'LLM / NLP' },
      { name: 'Transformers / BERT', level: 66, group: 'LLM / NLP' }
    ]
  },
  {
    key: 'Data',
    label: 'Data Engineering',
    items: [
  { name: 'ETL Pipelines', level: 82, group: 'Pipelines' },
  { name: 'Data Cleaning & Validation', level: 80, group: 'Pipelines' },
  { name: 'Automation / Scheduling', level: 70, group: 'Pipelines' }, // MutualScrape, EDAagent
  { name: 'Web Scraping (BeautifulSoup/Requests)', level: 72, group: 'Pipelines' }, // MutualScrape
  { name: 'API Integration', level: 72, group: 'Pipelines' }
    ]
  },
  {
    key: 'MLOps',
    label: 'MLOps & Deployment',
    items: [
  // Adjusted downward per request to reflect moderate proficiency emphasis
  { name: 'FastAPI Serving', level: 72, group: 'Ops' },
  { name: 'Docker & Containers', level: 65, group: 'Ops' },
  { name: 'Versioning (Git/DVC)', level: 70, group: 'Ops' },
  { name: 'Monitoring & Drift', level: 60, group: 'Ops' }
    ]
  },
  {
    key: 'Frameworks',
    label: 'Frameworks / Libraries',
    items: [
  { name: 'PyTorch', level: 90, group: 'Libraries' }, // majority CV repos
  { name: 'TensorFlow / Keras', level: 70, group: 'Libraries' },
  { name: 'scikit-learn', level: 86, group: 'Libraries' },
  { name: 'OpenCV', level: 74, group: 'Libraries' }
    ]
  },
  {
    key: 'Productivity',
    label: 'Tools & Productivity',
    items: [
      { name: 'Jupyter / Experimentation', level: 90, group: 'Collaboration' },
      { name: 'Git / GitHub', level: 85, group: 'Collaboration' },
      { name: 'Documentation / Notion', level: 74, group: 'Collaboration' },
      { name: 'Agile Practices', level: 68, group: 'Collaboration' }
    ]
  }
];

export const skillTabs = skillDomains.map(d => d.key) as (typeof skillDomains[number]['key'])[];