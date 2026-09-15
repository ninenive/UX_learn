import { Track, SubGroup, Module, Lesson, CheckpointQuestion } from './types';

export const INITIAL_TRACKS: Track[] = [
  {
    id: 'track-1',
    title: 'Modern Full-Stack Engineering',
    slug: 'full-stack-engineering',
    description: 'Master enterprise-grade web development from React 19 and Next.js App Router to distributed PostgreSQL architectures.',
    order_index: 0,
    created_at: new Date().toISOString(),
  },
  {
    id: 'track-2',
    title: 'Adaptive UX & Design Systems',
    slug: 'adaptive-ux-design',
    description: 'Design dynamic, accessible, and high-performance multimodal user interfaces for modern web applications.',
    order_index: 1,
    created_at: new Date().toISOString(),
  },
  {
    id: 'track-3',
    title: 'Applied AI & LLM Systems',
    slug: 'applied-ai-llm',
    description: 'Build production-ready generative AI pipelines, structured schemas, RAG systems, and multimodal evaluators.',
    order_index: 2,
    created_at: new Date().toISOString(),
  }
];

export const INITIAL_SUBGROUPS: SubGroup[] = [
  {
    id: 'subgroup-1',
    track_id: 'track-1',
    title: 'Next.js App Router & Server Architecture',
    slug: 'nextjs-server-architecture',
    description: 'Deep-dive into Server Components, Server Actions, streaming SSR, and caching mechanics.',
    order_index: 0,
    created_at: new Date().toISOString(),
  },
  {
    id: 'subgroup-2',
    track_id: 'track-1',
    title: 'PostgreSQL & Realtime Data Layer',
    slug: 'postgresql-realtime-data',
    description: 'Relational data modeling, Row Level Security, indexing strategies, and event streaming.',
    order_index: 1,
    created_at: new Date().toISOString(),
  },
  {
    id: 'subgroup-3',
    track_id: 'track-2',
    title: 'Micro-Interactions & Glassmorphism Design',
    slug: 'micro-interactions-glassmorphism',
    description: 'Crafting responsive, high-fidelity interfaces with fluid CSS transitions and dynamic feedback.',
    order_index: 0,
    created_at: new Date().toISOString(),
  },
  {
    id: 'subgroup-4',
    track_id: 'track-3',
    title: 'Structured Prompt Engineering & Gemini 2.5',
    slug: 'gemini-structured-outputs',
    description: 'Deterministic JSON schema generation, low temperature inference, and checkpoint generation.',
    order_index: 0,
    created_at: new Date().toISOString(),
  }
];

export const INITIAL_MODULES: Module[] = [
  // Subgroup 1 (Next.js)
  {
    id: 'mod-1',
    sub_group_id: 'subgroup-1',
    title: 'Foundations of React Server Components (RSC)',
    slug: 'foundations-rsc',
    description: 'Explore the execution model differences between Client and Server Components, hydration boundaries, and bundle optimization.',
    difficulty: 'beginner',
    prerequisite_module_id: null,
    order_index: 0,
    created_at: new Date().toISOString(),
  },
  {
    id: 'mod-2',
    sub_group_id: 'subgroup-1',
    title: 'Streaming Hydration & Suspense Boundaries',
    slug: 'streaming-hydration-suspense',
    description: 'Implement progressive rendering with React Suspense, loading skeletons, and edge runtime streaming.',
    difficulty: 'intermediate',
    prerequisite_module_id: 'mod-1',
    order_index: 1,
    created_at: new Date().toISOString(),
  },
  {
    id: 'mod-3',
    sub_group_id: 'subgroup-1',
    title: 'Advanced Server Actions & Optimistic UI',
    slug: 'server-actions-optimistic-ui',
    description: 'Mutate database records safely with zero API boilerplate, revalidation tags, and instant optimistic rollbacks.',
    difficulty: 'advanced',
    prerequisite_module_id: 'mod-2',
    order_index: 2,
    created_at: new Date().toISOString(),
  },

  // Subgroup 3 (UX)
  {
    id: 'mod-4',
    sub_group_id: 'subgroup-3',
    title: 'Design Tokens & Glassmorphism Masterclass',
    slug: 'design-tokens-glassmorphism',
    description: 'Harmonious color palettes, frosted glass blur, responsive cards, and accessibility contrast standards.',
    difficulty: 'beginner',
    prerequisite_module_id: null,
    order_index: 0,
    created_at: new Date().toISOString(),
  },
  {
    id: 'mod-5',
    sub_group_id: 'subgroup-3',
    title: 'Interactive Assessment UX & Micro-Feedback',
    slug: 'interactive-assessment-ux',
    description: 'Design non-intrusive checkpoint overlays, gamification indicators, and immediate feedback remediations.',
    difficulty: 'intermediate',
    prerequisite_module_id: 'mod-4',
    order_index: 1,
    created_at: new Date().toISOString(),
  },

  // Subgroup 4 (AI)
  {
    id: 'mod-6',
    sub_group_id: 'subgroup-4',
    title: 'Gemini 2.5 Flash Structured JSON Pipelines',
    slug: 'gemini-structured-json',
    description: 'Leverage Google AI Studio SDK to enforce Type.OBJECT and Type.ARRAY schemas for deterministic outputs.',
    difficulty: 'intermediate',
    prerequisite_module_id: null,
    order_index: 0,
    created_at: new Date().toISOString(),
  }
];

export const INITIAL_LESSONS: Lesson[] = [
  {
    id: 'les-1',
    module_id: 'mod-1',
    title: 'Understanding the RSC Mental Model',
    content_type: 'video',
    source_url: 'https://www.youtube.com/watch?v=R5p1sB8Z578', // React Server Components explained
    extracted_text: `React Server Components (RSC) represent a paradigm shift in how React apps are rendered. Unlike traditional client-side rendering (CSR) or Server-Side Rendering (SSR) that hydrates everything on the client, RSCs execute exclusively on the server during the build or request phase. 
They output a specialized JSON-like virtual DOM stream rather than HTML or JavaScript bundles. This eliminates the client bundle size cost of heavy backend dependencies (such as markdown parsers, syntax highlighters, or direct database query clients).
Client components are designated with the 'use client' directive and handle user interactivity, event listeners (onClick), browser APIs, and state hooks (useState, useEffect). Server components can import client components, but client components cannot directly import server components (unless passed as children/slots).`,
    order_index: 0,
    created_at: new Date().toISOString(),
  },
  {
    id: 'les-2',
    module_id: 'mod-2',
    title: 'Streaming & Suspense Architecture',
    content_type: 'video',
    source_url: 'https://www.youtube.com/watch?v=PJ_Zrqp5_iE', // Next.js streaming video
    extracted_text: `Streaming allows the server to send rendered HTML chunks progressively as data becomes available, rather than waiting for the entire page to resolve. Using React Suspense boundaries, slow queries are isolated into loading states while fast UI elements are immediately painted on the screen.
When the async promise in a Server Component resolves, Next.js streams the replacement HTML and minimal inline script to replace the fallback skeleton. This drastically cuts down Time to First Byte (TTFB) and First Contentful Paint (FCP).`,
    order_index: 0,
    created_at: new Date().toISOString(),
  },
  {
    id: 'les-3',
    module_id: 'mod-4',
    title: 'Multimodal UI Systems & Glassmorphism Guidelines',
    content_type: 'pdf',
    source_url: 'https://arxiv.org/pdf/1706.03762', // Document reference or interactive viewer
    extracted_text: `Modern multimodal interfaces require fluid, non-disruptive feedback mechanisms. By utilizing backdrop filters, translucent surface cards (rgba(18, 22, 38, 0.7)), and subtle micro-borders with gradients, cognitive load is reduced. Checkpoint assessments should overlay without destroying learner context.`,
    order_index: 0,
    created_at: new Date().toISOString(),
  },
  {
    id: 'les-4',
    module_id: 'mod-6',
    title: 'Deterministic JSON Output with Gemini 2.5 Flash',
    content_type: 'video',
    source_url: 'https://www.youtube.com/watch?v=l_983Qy1u_0',
    extracted_text: `When generating educational checkpoint quizzes, hallucinations or malformed markdown schemas can break front-end parsers. Gemini 2.5 Flash supports native responseSchema via Type.OBJECT and Type.ARRAY, ensuring guaranteed valid JSON outputs at low temperature (0.2). This enables reliable dynamic question generation from unstructured transcripts.`,
    order_index: 0,
    created_at: new Date().toISOString(),
  }
];

export const INITIAL_QUESTIONS: CheckpointQuestion[] = [
  // Questions for Lesson 1 (mod-1)
  {
    id: 'q-1',
    lesson_id: 'les-1',
    trigger_type: 'timestamp_seconds',
    trigger_value: 15,
    question: 'Where do React Server Components (RSC) execute?',
    options: [
      'In the user browser during the hydration phase',
      'Exclusively on the server during build or request time',
      'Inside a client-side Web Worker thread',
      'Within the browser service worker cache'
    ],
    correct_answer_index: 1,
    explanation: 'React Server Components execute solely on the server. Their code is never bundled into the client JavaScript, drastically reducing client bundle payload.',
    created_at: new Date().toISOString(),
  },
  {
    id: 'q-2',
    lesson_id: 'les-1',
    trigger_type: 'timestamp_seconds',
    trigger_value: 45,
    question: 'Which directive must be added to a file to use React hooks like useState and browser event handlers?',
    options: [
      '"use server"',
      '"use dynamic"',
      '"use client"',
      '"use interactive"'
    ],
    correct_answer_index: 2,
    explanation: 'The "use client" directive marks the boundary between Server Components and Client Components, enabling useState, useEffect, and DOM event listeners.',
    created_at: new Date().toISOString(),
  },
  {
    id: 'q-3',
    lesson_id: 'les-1',
    trigger_type: 'timestamp_seconds',
    trigger_value: 90,
    question: 'How can a Server Component be rendered inside a Client Component?',
    options: [
      'By importing the Server Component directly into the Client file',
      'By passing the Server Component as a `children` prop or slot to the Client Component',
      'It is strictly impossible in React 19',
      'By converting the Server Component into a JSON string'
    ],
    correct_answer_index: 1,
    explanation: 'Server Components cannot be directly imported into Client Components, but can be passed as props (such as {children}) to compose them seamlessly.',
    created_at: new Date().toISOString(),
  },

  // Questions for Lesson 2 (mod-2)
  {
    id: 'q-4',
    lesson_id: 'les-2',
    trigger_type: 'timestamp_seconds',
    trigger_value: 20,
    question: 'What is the primary benefit of streaming with Suspense in Next.js App Router?',
    options: [
      'It completely removes the need for PostgreSQL database indexes',
      'It allows fast UI parts to render immediately without waiting for slow backend data queries',
      'It converts all TypeScript types to Rust at runtime',
      'It disables CSS stylesheets from loading'
    ],
    correct_answer_index: 1,
    explanation: 'Streaming isolates slow asynchronous data fetches inside Suspense boundaries, letting fast shell UI render immediately for minimal TTFB.',
    created_at: new Date().toISOString(),
  },

  // Questions for Lesson 3 (mod-4 PDF)
  {
    id: 'q-5',
    lesson_id: 'les-3',
    trigger_type: 'page_number',
    trigger_value: 1,
    question: 'What visual technique is used to maintain learning immersion during checkpoint overlays?',
    options: [
      'White flash screen redirects',
      'Backdrop blur with frosted glassmorphism overlays',
      'Full window popup alerts (alert())',
      'Dark red flashing warning borders'
    ],
    correct_answer_index: 1,
    explanation: 'Glassmorphism backdrop-blur overlays keep the underlying video or document visible while drawing focus to the active assessment modal.',
    created_at: new Date().toISOString(),
  },

  // Questions for Lesson 4 (mod-6)
  {
    id: 'q-6',
    lesson_id: 'les-4',
    trigger_type: 'timestamp_seconds',
    trigger_value: 25,
    question: 'Why is low temperature (e.g. 0.2) recommended for Gemini quiz generation?',
    options: [
      'To prevent the server from overheating',
      'To maximize randomized hallucination for creative questions',
      'To ensure strict, deterministic adherence to JSON schemas and factual accuracy',
      'To force Gemini to answer only in binary code'
    ],
    correct_answer_index: 2,
    explanation: 'A low temperature (0.2) reduces sampling entropy, ensuring deterministic adherence to JSON schemas, accurate answer indices, and high educational fidelity.',
    created_at: new Date().toISOString(),
  }
];
