export interface ExperienceEntry {
  role: string;
  organization: string;
  period: string;
  location: string;
  highlights: string[];
}

export const experience: ExperienceEntry[] = [
  {
    role: 'AI Research and Development Engineer',
    organization: 'MSIS Robotics',
    period: 'Sep 2025 – Present',
    location: 'South Korea',
    highlights: [
      'Develop and optimise deep learning models for industrial vision, defect detection and quality control.',
      'Design image-processing algorithms that remain robust under variable and challenging manufacturing conditions.',
      'Apply self-supervised learning and synthetic anomaly generation to reduce dependence on scarce defective samples.',
      'Build and curate large labelled datasets combining synthetic and real industrial images.',
      'Integrate vision systems with robots and automated manufacturing workflows alongside cross-disciplinary teams.',
    ],
  },
  {
    role: 'Lecturer, Department of Electronics',
    organization: 'Quaid-i-Azam University',
    period: '2018 – 2021',
    location: 'Islamabad, Pakistan',
    highlights: [
      'Taught Computer Vision, Digital Image Processing, Computer Programming and Applied Electronics.',
      'Designed lectures, laboratory exercises and assessments using Python, MATLAB and image-processing tools.',
      'Supervised undergraduate research and capstone projects in computer vision, machine learning and electronics.',
    ],
  },
];

export interface ProjectGroup {
  organization: string;
  /** Short label used in compact references. */
  label: string;
  period: string;
  projects: Project[];
}

export interface Project {
  title: string;
  period?: string;
  description: string;
  /** Optional animated flow video (served from /public/videos). */
  video?: { mp4: string; webm: string; poster: string; steps: string[] };
}

export const projectGroups: ProjectGroup[] = [
  {
    organization: 'MSIS Robotics',
    label: 'MSIS Robotics',
    period: '2025 – Present',
    projects: [
      {
        title: 'Robotic screw fastening for label and mobile printers',
        description:
          'Vision pipeline that locates screw-hole centres so a robot arm can fasten screws automatically.',
        video: {
          mp4: '/videos/screw-flow.mp4',
          webm: '/videos/screw-flow.webm',
          poster: '/videos/screw-flow.jpg',
          steps: ['Request', 'Capture RGB-D', 'Locate board', 'Detect holes', 'Refine centres', 'Robot coordinates', 'Fasten screws', 'Verify'],
        },
      },
      {
        title: 'Cylinder-block anomaly detection',
        description: 'Detection and localisation of dents, bubbles and chips on automotive cylinder blocks.',
        video: {
          mp4: '/videos/block-flow.mp4',
          webm: '/videos/block-flow.webm',
          poster: '/videos/block-flow.jpg',
          steps: ['Capture 5 surfaces', 'Image quality check', 'ROI mask', 'Normalise & tile', 'Detect defects', 'Post-process', 'OK / NG decision', 'Defect size'],
        },
      },
      {
        title: 'Monitor and cabinet assembly inspection',
        description: 'Detection and localisation of screw, connector and component deformation.',
        video: {
          mp4: '/videos/cabinet-flow.mp4',
          webm: '/videos/cabinet-flow.webm',
          poster: '/videos/cabinet-flow.jpg',
          steps: ['Teach poses', 'Label components', 'Train detector', 'Move & capture', 'Image quality', 'Alignment check', 'Inspect components', 'Verdict'],
        },
      },
    ],
  },
  {
    organization: 'Ph.D. research projects, Chungbuk National University',
    label: 'Ph.D. research',
    period: '2022 – 2025',
    projects: [
      {
        title: 'AI robot inspection for connector anomalies',
        period: '2024 – 2025',
        description: 'Robotic vision pipeline for real-time connector localisation and anomaly inspection.',
      },
      {
        title: 'FPCB defect inspection for electric-vehicle batteries',
        period: '2023 – 2024',
        description: 'High-precision defect detection and localisation on flexible printed circuit boards.',
      },
      {
        title: 'Malfunction detection in injection moulding',
        period: '2023 – 2024',
        description:
          'Self-supervised inspection combining detector models, template matching and colour pseudo-anomalies.',
      },
      {
        title: 'Connector assembly anomaly detection',
        period: '2023',
        description: 'Deep learning and self-supervised feature learning for assembly inspection.',
      },
      {
        title: 'Electric-vehicle battery assembly anomaly detection',
        period: '2022',
        description:
          'Generative anomaly modelling and synthetic defect generation for scarce defective samples.',
      },
    ],
  },
];

export interface EducationEntry {
  degree: string;
  institution: string;
  period: string;
  location: string;
  detailLabel: string;
  detail: string;
}

export const education: EducationEntry[] = [
  {
    degree: 'Ph.D. in Electronics Engineering',
    institution: 'Chungbuk National University',
    period: '2021 – 2025',
    location: 'Cheongju, South Korea',
    detailLabel: 'Dissertation',
    detail:
      'Self-Supervised Deep Learning Technique for Multi-Class Industrial Anomaly Detection Based on Synthetic Anomaly Insertion',
  },
  {
    degree: 'M.Phil. in Electronics',
    institution: 'Quaid-i-Azam University',
    period: '2015 – 2017',
    location: 'Islamabad, Pakistan',
    detailLabel: 'Concentration',
    detail: 'Digital image processing and pattern recognition',
  },
];

export const awards = [
  {
    period: '2021 – 2025',
    title: 'Brain Korea 21 (BK21) Graduate Fellowship',
    issuer: 'National Research Foundation of Korea',
  },
  {
    period: '2024',
    title: 'MSIS Lab Scholarship',
    issuer: 'For industry–academia technology excellence',
  },
  {
    period: '2022',
    title: 'Best Poster Award',
    issuer: '8th International Conference on Next Generation Computing',
  },
];
