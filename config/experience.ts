export interface ExperienceEntry {
  role: string;
  org: string;
  period: string;
  location?: string;
  summary: string;
  achievements: string[]; // bullet points – replace placeholder metrics with real resume values
  badges?: string[];
}

export const experienceTimeline: ExperienceEntry[] = [
  {
    role: 'Technical Support Intern',
    org: 'L4G Solutions',
    period: 'Jun 2024 – Nov 2024',
    location: 'Remote / India',
    summary: 'Delivered real‑time platform & access support for learners in the Google Generative AI course, ensuring smooth lab and portal usage with rapid issue triage.',
    achievements: [
      'Resolved 100+ learner support queries across access, environment and platform issues (Cloud Skills Boost).',
      'Maintained high learner satisfaction through fast turnaround and clear remediation guidance.',
      'Collaborated with facilitators & engineering to diagnose backend / provisioning faults, shortening resolution loops.',
      'Streamlined internal troubleshooting notes improving consistency & first‑contact resolution.'
    ],
    badges: ['Support Engineering', 'Generative AI Enablement', 'Customer Success']
  },
  {
    role: 'Open Source Contributor',
    org: 'Community / Personal Repos',
    period: '2023',
    location: 'Remote',
    summary: 'Contributed tools and examples around explainability, EDA automation and retrieval experimentation.',
    achievements: [
      'Published EDA automation agent generating exploratory stats & charts with minimal prompts.',
      'Extended Grad‑CAM usage examples across multiple vision architectures.',
      'Iterated on embedding + retrieval prototypes for semantic query experiments.',
      'Documented workflows improving onboarding clarity for new collaborators.'
    ],
    badges: ['Explainability', 'Agents', 'Retrieval']
  }
];
