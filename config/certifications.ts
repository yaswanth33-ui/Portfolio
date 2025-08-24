export interface Certification {
  title: string;
  issuer: string;
  date?: string; // optional completion date
  credentialId?: string;
  url?: string; // verification or course link
  blurb?: string; // short one-line impact or focus
}

export const certifications: Certification[] = [
  {
    title: 'Developing AI Applications with Python and Flask',
    issuer: 'IBM',
    blurb: 'Built and deployed AI microservices with Flask, integrating model inference endpoints.'
  },
  {
    title: 'Applied AI Lab',
    issuer: 'WorldQuant University',
    blurb: 'Project-based applied AI workflows emphasizing experimentation & reproducibility.'
  }
];

export type CertificationsConfig = typeof certifications;
