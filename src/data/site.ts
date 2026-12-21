import type { FlowVideo } from './experience';

export const site = {
  name: 'Rizwan Ali Shah',
  postNominal: 'Ph.D.',
  initials: 'RAS',
  title: 'Rizwan Ali Shah, Ph.D. — AI Research & Development Engineer',
  description:
    'AI research and development engineer specialising in industrial computer vision and visual anomaly detection. Ph.D. in Electronics Engineering, Chungbuk National University.',
  url: 'https://rizwanaliqau.github.io',
  role: 'AI Research and Development Engineer',
  organization: 'MSIS Robotics',
  tagline: 'Industrial computer vision and visual anomaly detection',
  location: 'South Korea',
  email: 'rizwanali@cbnu.ac.kr',
  cvPath: '/Rizwan_Ali_Shah_CV.pdf',
  // Optional headshot served from /public, e.g. '/headshot.jpg'. Leave empty to hide.
  photo: '',
  updated: 'December 2026',
  lead:
    'I design self-supervised inspection models that find industrial defects when real defective samples are scarce, and I ship those methods as production robot-vision systems.',
  profile: [
    'I am an AI researcher and engineer specialising in deep learning for industrial visual inspection. My Ph.D. research developed self-supervised, multi-class anomaly detection that is trained without real defective samples, using synthetic anomaly insertion.',
    'I now build production robot-vision and defect-inspection systems at MSIS Robotics. My work appears in Image and Vision Computing, IEEE Access, Scientific Reports and the Journal of King Saud University – Computer and Information Sciences, and I taught computer vision and image processing at university level for three years.',
  ],
  links: {
    // Paste your Google Scholar profile URL here to show the Scholar link.
    scholar: '',
    github: 'https://github.com/RizwanAliQau',
    linkedin: 'https://www.linkedin.com/in/rizwan-ali-3a0820148',
  },
  // Update these from Google Scholar when they change.
  metrics: {
    citations: 51,
    hIndex: 4,
    asOf: 'Dec 2026',
  },
  researchInterests: [
    'Visual anomaly detection and segmentation',
    'Self-supervised and unsupervised learning',
    'Synthetic anomaly generation',
    'Multi-class and few-shot anomaly detection',
    'Continual and federated learning',
    'Robotic vision for automated manufacturing',
  ],
};

export interface SoftwareProject {
  name: string;
  summary: string;
  href: string;
  language: string;
  paperId?: string;
  video?: FlowVideo;
}

export const software: SoftwareProject[] = [
  {
    name: 'PAI-Lib',
    summary:
      'Pseudo-anomaly insertion library that generates synthetic defects and segmentation masks for self-supervised industrial inspection.',
    href: 'https://github.com/RizwanAliQau/pail',
    language: 'Python',
    paperId: 'J5',
    video: {
      mp4: '/videos/pail-flow.mp4',
      webm: '/videos/pail-flow.webm',
      poster: '/videos/pail-flow.jpg',
      steps: ['Normal image', 'Source-free methods', 'Source-based methods', 'Blend the defect', 'Image + mask', 'Diverse defects', 'Train the model', 'Detect & segment'],
    },
  },
  {
    name: 'TASAD',
    summary:
      'Two-stage coarse-to-fine anomaly segmentation model for localising industrial defects at pixel level.',
    href: 'https://github.com/RizwanAliQau/tasad',
    language: 'Python',
    paperId: 'J3',
    video: {
      mp4: '/videos/tasad-flow.mp4',
      webm: '/videos/tasad-flow.webm',
      poster: '/videos/tasad-flow.jpg',
      steps: ['Normal training image', 'Synthetic anomaly', 'CAS: coarse mask', 'Threshold + median', 'SLIC superpixels', 'Crop candidates', 'FAS: fine mask', 'Fuse + score'],
    },
  },
];

export interface ResearchTheme {
  title: string;
  summary: string;
  /** Publication ids from publications.ts */
  papers?: string[];
  /** Project titles from experience.ts, for themes backed by industrial work */
  projects?: string[];
  /** In-page link shown under the theme */
  link?: { href: string; label: string };
}

export const researchThemes: ResearchTheme[] = [
  {
    title: 'Synthetic anomaly insertion',
    summary:
      'Training anomaly detectors without real defective samples by inserting diverse, realistic pseudo-anomalies into normal images, from colour perturbations to patch-shuffled superpixels placed inside foreground regions.',
    papers: ['J5', 'J4', 'C4'],
  },
  {
    title: 'Anomaly detection and segmentation models',
    summary:
      'Architectures that localise defects at pixel level: coarse-to-fine two-stage segmentation, multi-signal dual-decoder networks, and dual-head reconstruction that unifies unsupervised and supervised learning.',
    papers: ['J3', 'J2', 'R2'],
  },
  {
    title: 'Continual, few-shot and federated learning',
    summary:
      'Extending anomaly detection to settings where data arrives over time, labelled examples are scarce, or data stays on separate clients: one-shot continual subspace refinement and federated self-training.',
    papers: ['R1', 'J1'],
  },
  {
    title: 'Robotic vision for manufacturing',
    summary:
      'Turning research into production robot-vision and defect-inspection systems: guiding robot arms, and detecting and localising defects on parts and assemblies.',
    projects: [
      'Robotic screw fastening for label and mobile printers',
      'Cylinder-block anomaly detection',
      'FPCB defect inspection for electric-vehicle batteries',
    ],
    link: { href: '#projects', label: 'All industrial projects' },
  },
];
