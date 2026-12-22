export interface ProjectItem {
  id: 'citecrawl' | 'workforce' | 'flowboard' | 'gymfuel' | 'converter' | 'invytrack';
  name: string;
  category: 'AI & Search' | 'Full Stack' | '3D & Tools';
  summary: string;
  details: string;
  tech: string[];
  repoUrl?: string;
  liveUrl?: string;
  accentDark: string;
  accentLight: string;
}

export const PROFILE = {
  name: 'Akshat Shettigar',
  handle: 'Akshat685',
  roles: ['Full Stack Developer', 'AI Engineer', 'Open Source Contributor'],
  bio: 'I engineer full-stack web products, retrieval-augmented AI systems, and interactive 3D interfaces with React, Next.js, TypeScript, Node.js, and Three.js.',
  status: 'Open to collaboration',
  email: 'akshatshettigar2001@gmail.com',
  linkedin: 'https://www.linkedin.com/in/akshat-shettigar-dev/',
  github: 'https://github.com/Akshat685',
  portfolio: 'https://akshat-shettigar-portfolio.vercel.app/',
};

export const ECOSYSTEM = [
  {
    id: 'frontend',
    label: 'Frontend',
    tone: 'accent',
    description: 'Accessible React & Next.js interfaces, strict TypeScript, and real-time 3D WebGL experiences.',
    items: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'Three.js'],
  },
  {
    id: 'backend',
    label: 'Backend',
    tone: 'secondary',
    description: 'Reliable Node.js APIs, REST & GraphQL schemas, WebSocket sync, and media processing pipelines.',
    items: ['Node.js', 'Express.js', 'GraphQL', 'Socket.IO'],
  },
  {
    id: 'database',
    label: 'Database',
    tone: 'success',
    description: 'Document and relational persistence verified across production portfolio applications.',
    items: ['MongoDB', 'PostgreSQL (Neon)'],
  },
  {
    id: 'ai',
    label: 'AI & Search',
    tone: 'warning',
    description: 'Source-grounded retrieval-augmented generation pipelines with embeddings and streaming answers.',
    items: ['RAG', 'LLMs', 'Embeddings', 'OpenAI', 'Gemini'],
  },
] as const;

export const PROJECTS: ProjectItem[] = [
  {
    id: 'citecrawl',
    name: 'CiteCrawl',
    category: 'AI & Search',
    summary: 'Crawl a website, index chunks and answer questions with linked source excerpts.',
    details: 'Bounded same-host crawler extracting readable text, generating embeddings, and streaming grounded RAG answers with traceable links back to each source page.',
    tech: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Cheerio', 'OpenAI / Gemini', 'RAG'],
    repoUrl: 'https://github.com/Akshat685/CiteCrawl-Rag-Chatbot',
    liveUrl: 'https://webcrawl-red.vercel.app',
    accentDark: '#69aeff',
    accentLight: '#1252a8',
  },
  {
    id: 'workforce',
    name: 'Workforce Pulse',
    category: '3D & Tools',
    summary: 'Join activity logs and team data to surface time and cost leaks.',
    details: 'COO-facing Next.js analytics dashboard normalizing employee records and activity CSV logs into actionable automation insights with Recharts and Three.js.',
    tech: ['Next.js', 'TypeScript', 'Recharts', 'Three.js', 'Tailwind CSS'],
    repoUrl: 'https://github.com/Akshat685/Workforce-Pulse',
    liveUrl: 'https://workforce-pulse-seven.vercel.app',
    accentDark: '#4fd4e8',
    accentLight: '#0a6679',
  },
  {
    id: 'flowboard',
    name: 'Flowboard',
    category: 'Full Stack',
    summary: 'Real-time Kanban boards synced across sessions via Socket.IO.',
    details: 'MERN workspace featuring drag-and-drop columns, shared Zod validation, Express API security hardening, and live cross-session task updates.',
    tech: ['React', 'Express', 'MongoDB', 'Socket.IO', 'Three.js'],
    repoUrl: 'https://github.com/Akshat685/Flowboard',
    liveUrl: 'https://flowboard-blond.vercel.app',
    accentDark: '#9eb0f8',
    accentLight: '#3e4fb3',
  },
  {
    id: 'gymfuel',
    name: 'GymFuel',
    category: '3D & Tools',
    summary: 'Nutrition coaching workspace with an interactive 3D Three.js shaker.',
    details: 'Full-stack MERN coaching platform combining customer records, meal planning, diet categories, Redux Toolkit state, and a real-time 3D shaker centerpiece.',
    tech: ['React', 'Three.js', 'Redux Toolkit', 'Express', 'MongoDB'],
    repoUrl: 'https://github.com/Akshat685/GymFuel-Project',
    liveUrl: 'https://gymfuel-project.vercel.app',
    accentDark: '#5fd1a5',
    accentLight: '#0a6a4f',
  },
  {
    id: 'converter',
    name: 'File Converter',
    category: 'Full Stack',
    summary: 'Multi-format document and media conversion with Drive & Dropbox.',
    details: 'Conversion pipeline powered by Sharp, FFmpeg, pdf-lib, and Tesseract OCR with cloud picker support for Google Drive and Dropbox.',
    tech: ['React', 'TypeScript', 'Tailwind CSS', 'Express', 'Sharp / FFmpeg'],
    repoUrl: 'https://github.com/Akshat685/Fileconverter',
    liveUrl: 'https://fileconverter-sand.vercel.app',
    accentDark: '#7bc8e8',
    accentLight: '#156384',
  },
  {
    id: 'invytrack',
    name: 'Invy Track',
    category: 'Full Stack',
    summary: 'Pharmacy inventory workspace for batches, expiry alerts and stock.',
    details: 'Role-scoped pharmacy dashboard managing medicine catalogues, batch quantities, expiry tracking, supplier receipts, and recent stock movements.',
    tech: ['React', 'MUI', 'Chart.js', 'Express', 'MongoDB'],
    accentDark: '#ebb47a',
    accentLight: '#8f4b16',
  },
];

export interface StatsSnapshot {
  user: string;
  commits: number;
  repos: number;
  originals: number;
  stars: number;
  followers: number;
  prs: number;
  issues: number;
  languages: Record<string, number>;
}

export interface CalendarSnapshot {
  user: string;
  end: string;
  total: number;
  current: number;
  longest: number;
  daily: number[];
  days?: number[];
}

export const DESK_HOTSPOTS = [
  { id: 'monitor', label: 'Ultrawide Studio', note: 'Live terminal boot & TypeScript RAG pipeline preview.', section: 'projects' },
  { id: 'keyboard', label: '75% CNC Keyboard', note: 'Backlit electric-blue typing cadence synchronized with code.', section: 'stack' },
  { id: 'laptop', label: 'Secondary Display', note: 'Analytics telemetry & mobile-responsive QA checks.', section: 'analytics' },
  { id: 'headphones', label: 'Focus Audio', note: 'Machined studio over-ears for deep build sessions.', section: 'identity' },
  { id: 'coffee', label: 'Warm Fuel', note: 'Animated volumetric steam loop with warm 2800K lamp bounce.', section: 'contact' },
  { id: 'portrait', label: 'Identity Frame', note: 'Real illustrated portrait of Akshat inside a titanium bezel.', section: 'identity' },
] as const;
