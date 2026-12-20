export type PublicationType = 'journal' | 'conference';
export type PublicationStatus = 'published' | 'under-review' | 'in-preparation';

export interface Publication {
  /** Matches the numbering in the CV (J = journal, R = under review, C = conference, M = in preparation). */
  id: string;
  title: string;
  authors: string[];
  venue: string;
  /** Short venue label used in compact references. */
  venueShort?: string;
  year?: number;
  type: PublicationType;
  status: PublicationStatus;
  /** Volume, pages or article number. */
  details?: string;
  doi?: string;
  preprint?: string;
  code?: string;
  firstAuthor?: boolean;
}

/** Name variants rendered in bold inside author lists. */
export const selfNames = ['R. A. Shah', 'R. Shah'];

export const publications: Publication[] = [
  // Journal articles
  {
    id: 'J5',
    title: 'Self-Supervised Image Anomaly Detection Through Diverse Pseudo Anomaly Insertion',
    authors: ['R. A. Shah', 'O. Urmonov', 'H. W. Kim'],
    venue: 'IEEE Access',
    year: 2025,
    type: 'journal',
    status: 'published',
    details: 'vol. 13, pp. 115712–115734',
    doi: '10.1109/ACCESS.2025.3580864',
    code: 'https://github.com/RizwanAliQau/pail',
    firstAuthor: true,
  },
  {
    id: 'J4',
    title:
      'Patch-Shuffled Superpixel Synthetic Anomaly Insertion in Autoencoder Foreground Extracted Regions for Improved Visual Anomaly Detection',
    authors: ['Z. U. Arifeen', 'R. A. Shah', 'H. W. Kim', 'J.-W. Suh'],
    venue: 'IEEE Access',
    year: 2025,
    type: 'journal',
    status: 'published',
    doi: '10.1109/ACCESS.2025.3603201',
  },
  {
    id: 'J3',
    title: 'Two-Stage Coarse-to-Fine Image Anomaly Segmentation and Detection Model',
    authors: ['R. A. Shah', 'O. Urmonov', 'H. W. Kim'],
    venue: 'Image and Vision Computing',
    year: 2023,
    type: 'journal',
    status: 'published',
    details: 'vol. 139, 104817',
    doi: '10.1016/j.imavis.2023.104817',
    code: 'https://github.com/RizwanAliQau/tasad',
    firstAuthor: true,
  },
  {
    id: 'J2',
    title: 'A Multi-Signal Dual-Decoder Framework for Unsupervised Industrial Anomaly Detection',
    authors: ['Z. U. Arifeen', 'R. A. Shah', 'H. W. Kim', 'J.-W. Suh'],
    venue: 'Scientific Reports',
    year: 2026,
    type: 'journal',
    status: 'published',
    details: 'vol. 16, 42136',
    doi: '10.1038/s41598-026-79124-7',
  },
  {
    id: 'J1',
    title: 'FOST: Aligning Heterogeneous Clients for Consistent Federated Self-Training',
    authors: ['Z. Aziz', 'S. Sajid', 'A. Haroon', 'O. Urmonov', 'R. A. Shah', 'H. W. Kim'],
    venue: 'Journal of King Saud University – Computer and Information Sciences',
    venueShort: 'JKSU – CIS',
    year: 2026,
    type: 'journal',
    status: 'published',
    details: 'vol. 38, 1100',
    doi: '10.1007/s44443-026-01499-4',
  },

  // Journal papers under review
  {
    id: 'R2',
    title:
      'RAUDI: A Dual-Head Framework Unifying Unsupervised and Supervised Reconstruction for Industrial Anomaly Detection',
    authors: ['J. Oh', 'R. A. Shah', 'O. Urmonov', 'H. W. Kim'],
    venue: 'Image and Vision Computing',
    year: 2026,
    type: 'journal',
    status: 'under-review',
    preprint: 'https://doi.org/10.21203/rs.3.rs-10429162/v1',
  },
  {
    id: 'R1',
    title: 'CSR: Continual Subspace Refinement for One-Shot Industrial Anomaly Detection',
    authors: ['S. H. Leng', 'O. Urmonov', 'R. A. Shah', 'H. W. Kim'],
    venue: 'Scientific Reports',
    year: 2026,
    type: 'journal',
    status: 'under-review',
  },

  // Conference papers
  {
    id: 'C6',
    title: 'Multi-Class Segmentation Network for Robust Class-Specific Anomaly Detection',
    authors: ['R. A. Shah', 'O. Urmonov', 'H. W. Kim'],
    venue: 'Summer Conference of the Institute of Electronics and Information Engineers (IEIE)',
    venueShort: 'IEIE Summer Conference',
    year: 2025,
    type: 'conference',
    status: 'published',
    details: 'pp. 4155–4158',
    firstAuthor: true,
  },
  {
    id: 'C5',
    title: 'Patch-Oriented Anomaly Detection and Segmentation Model',
    authors: ['R. A. Shah', 'O. Urmonov', 'H. W. Kim'],
    venue: 'Korean Institute of Communications and Information Sciences (KICS) AI Conference',
    venueShort: 'KICS AI Conference',
    year: 2024,
    type: 'conference',
    status: 'published',
    details: 'pp. 165–166',
    firstAuthor: true,
  },
  {
    id: 'C4',
    title: 'Advanced Color Pseudo Anomaly to Enhance Learning of Convolutional Neural Network Models',
    authors: ['R. A. Shah', 'H. W. Kim'],
    venue: 'IEEE International Conference on Consumer Electronics – Asia (ICCE-Asia)',
    venueShort: 'ICCE-Asia',
    year: 2023,
    type: 'conference',
    status: 'published',
    doi: '10.1109/ICCE-ASIA59966.2023.10326338',
    firstAuthor: true,
  },
  {
    id: 'C3',
    title: 'Enhancement of Anomaly Detection Using Two-Stage Anomaly Segmentation Model',
    authors: ['R. A. Shah', 'H. W. Kim'],
    venue: '8th International Conference on Next Generation Computing (ICNGC)',
    venueShort: 'ICNGC',
    year: 2022,
    type: 'conference',
    status: 'published',
    details: 'pp. 263–265',
    firstAuthor: true,
  },
  {
    id: 'C2',
    title: 'Improving Performance of CNN-Based Vehicle Detection and Tracking by Median Algorithm',
    authors: ['R. A. Shah', 'O. Urmonov', 'H. W. Kim'],
    venue: 'IEEE International Conference on Consumer Electronics – Asia (ICCE-Asia)',
    venueShort: 'ICCE-Asia',
    year: 2021,
    type: 'conference',
    status: 'published',
    details: 'pp. 1–3',
    doi: '10.1109/ICCE-Asia53811.2021.9641942',
    firstAuthor: true,
  },
  {
    id: 'C1',
    title: 'Random Patterns Clothing Image Retrieval Using Convolutional Neural Network',
    authors: ['R. Shah', 'N. Bhatti', 'N. Akhtar', 'S. Khalil', 'I. García-Magariño'],
    venue: 'International Conference on Emerging Trends in Smart Technologies (ICETST)',
    venueShort: 'ICETST',
    year: 2020,
    type: 'conference',
    status: 'published',
    details: 'pp. 1–6',
    doi: '10.1109/ICETST49965.2020.9080687',
    firstAuthor: true,
  },

  // Manuscripts in preparation
  {
    id: 'M2',
    title: 'Exploiting Geometric Symmetries to Enhance Structural Anomaly Segmentation in Industrial Vision',
    authors: ['R. A. Shah', 'et al.'],
    venue: 'In preparation',
    type: 'journal',
    status: 'in-preparation',
    firstAuthor: true,
  },
  {
    id: 'M1',
    title: 'Multi-Channel Agnostic Self-Supervised Multi-Class Anomaly Detection for Industrial Datasets',
    authors: ['R. A. Shah', 'et al.'],
    venue: 'In preparation',
    type: 'journal',
    status: 'in-preparation',
    firstAuthor: true,
  },
  {
    id: 'M3',
    title: 'RuleBookAD: Learning Readable Rule Books for Logical Anomaly Detection',
    authors: ['R. A. Shah', 'et al.'],
    venue: 'In preparation',
    type: 'journal',
    status: 'in-preparation',
  },
];

/** Newest first; keeps CV order within the same year. */
const byYearDesc = (a: Publication, b: Publication) => (b.year ?? 0) - (a.year ?? 0);

export const journalArticles = publications
  .filter((p) => p.type === 'journal' && p.status === 'published')
  .sort(byYearDesc);
export const underReview = publications.filter((p) => p.status === 'under-review').sort(byYearDesc);
export const conferencePapers = publications
  .filter((p) => p.type === 'conference' && p.status === 'published')
  .sort(byYearDesc);
export const inPreparation = publications.filter((p) => p.status === 'in-preparation');

export const findPublication = (id: string) => publications.find((p) => p.id === id);
