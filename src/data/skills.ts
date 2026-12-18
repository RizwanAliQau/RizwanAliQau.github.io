export interface SkillCategory {
  title: string;
  items: string[];
}

export const skillCategories: SkillCategory[] = [
  {
    title: 'Methods',
    items: [
      'Deep learning',
      'Self-supervised learning',
      'Anomaly detection and segmentation',
      'Synthetic data generation',
      'CNNs',
      'Vision Transformers',
      'Autoencoders',
    ],
  },
  {
    title: 'Frameworks',
    items: ['PyTorch', 'TensorFlow', 'OpenCV'],
  },
  {
    title: 'Languages',
    items: ['Python', 'MATLAB'],
  },
  {
    title: 'Tools',
    items: ['Linux', 'Docker', 'Git', 'LaTeX'],
  },
];
