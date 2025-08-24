export const personal = {
  name: 'Yaswanth Reddy Panem',
  shortName: 'Yaswanth',
  role: 'AI & ML Engineer',
  tagline: 'Designing reliable, explainable & human‑centric intelligent systems',
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || '',
  location: 'India',
  socials: {
    github: 'https://github.com/yaswanth33-ui',
    linkedin: 'https://www.linkedin.com/in/panem-yaswanth-reddy-801954219/',
    kaggle: 'https://www.kaggle.com/creatoryaswanth'
  },
  profileImage: '/profile.jpg',
  bio: 'AI/ML engineer specializing in computer vision, explainability, and pragmatic model deployment. Open source contributor and lifelong learner.'
};

export type PersonalConfig = typeof personal;
