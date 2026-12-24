/**
 * Single source of truth for everything the site and the assistant say about
 * Umar. Every figure here comes from his resume or a project README.
 * Do not add a claim that cannot be traced to one of those.
 */

export const profile = {
  name: "Muhammad Umar Afzaal",
  title: "AI Engineer | LLMOps & Agentic Systems | Full-Stack Developer",
  /** Shown one after another in the hero. */
  roles: ["Software Engineer", "AI Engineer", "LLMOps Engineer", "Full-Stack Developer", "Mobile Engineer"],
  /** Replace the file in public/ to update the download. */
  cv: "/Muhammad-Umar-Afzaal-CV.pdf",
  location: "Lahore, Pakistan",
  email: "umarafzaal182@gmail.com",
  github: "https://github.com/muhammadumarafzaal",
  linkedin: "https://linkedin.com/in/umar-afzaal-b3a9252a6",
  intro:
    "I'm Muhammad Umar Afzaal — an AI Engineer focused on building intelligent agentic systems, scalable LLM applications, and production-ready AI solutions.",
} as const;

export type ProjectId = "isnad" | "patchpilot" | "codemind" | "clinic" | "chatverse" | "safehire";

export type Evidence =
  | { kind: "lift"; caption: string; rows: { label: string; before: number; after: number }[] }
  | { kind: "runs"; caption: string; total: number; unit: string }
  | { kind: "grading"; caption: string; records: number; chunks: number }
  | { kind: "stages"; caption: string; steps: string[] };

export interface Project {
  id: ProjectId;
  name: string;
  kind: string;
  repo: string;
  summary: string;
  results: string[];
  evidence: Evidence;
  /** The steps the system runs, in order. */
  flow: string[];
  stack: string[];
  accent: string;
}

export const projects: Project[] = [
  {
    id: "isnad",
    name: "Isnad AI",
    kind: "Multilingual agentic RAG assistant",
    repo: "https://github.com/muhammadumarafzaal/isnad-ai",
    summary:
      "Ask about hadith in English, Urdu, Roman Urdu or Arabic. A 13-node LangGraph agent finds the narrations, grades what it found, and answers only with citations it can trace.",
    results: [
      "36,068 hadith indexed as 105K vectors",
      "0% fabricated citations across 90 completed end-to-end runs",
      "MRR@10 up 37% and Hit@1 up 56% over dense retrieval",
    ],
    evidence: {
      kind: "lift",
      caption: "Dense retrieval against the shipped pipeline, 140-question benchmark",
      rows: [
        { label: "MRR@10", before: 0.318, after: 0.435 },
        { label: "Hit@1", before: 0.229, after: 0.357 },
        { label: "Roman Urdu Recall@10", before: 0.17, after: 0.69 },
      ],
    },
    flow: ["Guard", "Understand", "Retrieve", "Rerank and grade", "Generate", "Verify", "Cite"],
    stack: ["Python", "LangGraph", "FastAPI", "Qdrant", "PostgreSQL", "Redis", "Next.js", "LangSmith", "Docker"],
    accent: "#a98bff",
  },
  {
    id: "patchpilot",
    name: "PatchPilot",
    kind: "Autonomous bug-fixing agent",
    repo: "https://github.com/muhammadumarafzaal/PatchPilot",
    summary:
      "Give it a GitHub issue. It writes a test that fails, patches the code until that test passes, and opens a draft pull request once a human approves.",
    results: [
      "0% regressions and 0% test tampering",
      "Commands run in a Docker sandbox with no network",
      "9 tools exposed over the Model Context Protocol",
    ],
    evidence: {
      kind: "runs",
      caption: "Scored single-agent runs resolved, across 5 planted-bug tasks with hidden tests",
      total: 12,
      unit: "runs",
    },
    flow: ["Explore", "Plan", "Reproduce", "Edit", "Test", "Review", "Human approval", "Draft PR"],
    stack: ["Python", "LangGraph", "FastAPI", "Docker", "MCP", "React", "TypeScript", "LangSmith"],
    accent: "#37e6f5",
  },
  {
    id: "codemind",
    name: "CodeMind AI",
    kind: "Live voice coding agent, in development",
    repo: "https://github.com/muhammadumarafzaal/codemind-ai",
    summary:
      "Talk to it while you code. A supervisor sends each request to a specialist agent that reads your open file, runs code in a sandbox and proposes a change for you to approve.",
    results: [
      "A supervisor and seven specialist agents on LangGraph",
      "Nothing is saved until you accept the diff",
      "Runs Python, JavaScript, TypeScript, Java and C++",
    ],
    evidence: {
      kind: "runs",
      caption: "Sandbox isolation tests passed, run in real containers",
      total: 15,
      unit: "tests",
    },
    flow: ["Listen", "Route", "Read the code", "Run in sandbox", "Propose a diff", "Human approval"],
    stack: ["Python", "LangGraph", "LiveKit", "FastAPI", "MCP", "Next.js", "Docker", "PostgreSQL", "Redis", "Qdrant"],
    accent: "#93a8ff",
  },
  {
    id: "clinic",
    name: "ClinicAI",
    kind: "Corrective RAG clinical assistant",
    repo: "https://github.com/muhammadumarafzaal/ClinicAI-CRAG",
    summary:
      "Answers clinical questions from real transcriptions, and doubts its own search results. Every retrieved chunk is graded, and weak evidence sends it to live web search instead.",
    results: [
      "8 of 8 out-of-scope queries refused in baseline tests",
      "Numbered source citations on answers",
      "Gates for crisis messages, off-topic and incoherent questions",
    ],
    evidence: {
      kind: "grading",
      caption: "Clinical transcriptions, split into chunks the pipeline can retrieve and grade",
      records: 4966,
      chunks: 34781,
    },
    flow: ["Safety gates", "Retrieve", "Grade chunks", "Web fallback", "Generate", "Cite sources"],
    stack: ["Python", "FastAPI", "LangChain", "ChromaDB", "Hugging Face Embeddings", "Groq", "Tavily", "SQLAlchemy"],
    accent: "#7fb4ff",
  },
  {
    id: "chatverse",
    name: "ChatVerse",
    kind: "Real-time MERN chat app",
    repo: "https://github.com/muhammadumarafzaal/chatverse-realtime-chat",
    summary:
      "Private and group chat on MongoDB, Express, React and Node.js. Socket.io carries messages, typing and presence as they happen, and an AI assistant can join the conversation.",
    results: [
      "Direct messages, plus groups with admin roles",
      "Type @ai in a chat to ask the assistant",
      "JWT sign-in, bcrypt password hashing and user blocking",
    ],
    evidence: {
      kind: "stages",
      caption: "What the sender sees as each message travels",
      steps: ["Sent", "Delivered", "Seen"],
    },
    flow: ["Sign in", "Join room", "Send", "Store", "Broadcast", "Read receipt"],
    stack: ["MongoDB", "Express.js", "React", "Node.js", "Socket.io", "Mongoose", "JWT", "Gemini"],
    accent: "#c08bff",
  },
  {
    id: "safehire",
    name: "SafeHire",
    kind: "Secure recruitment portal, team of 2",
    repo: "https://github.com/muhammadumarafzaal/safehire-secdev",
    summary:
      "A hiring portal built to be attacked. Umar led the authentication and opportunity-posting modules, where a logged-out token stays dead and login attempts run out.",
    results: [
      "JWT revocation on logout",
      "Login rate limiting",
      "Tests cover XSS, SQL injection, IDOR, access control and file uploads",
    ],
    evidence: {
      kind: "runs",
      caption: "Security and integration tests passed",
      total: 44,
      unit: "tests",
    },
    flow: ["Rate limit", "Authenticate", "Check revocation", "Check role", "Validate input"],
    stack: ["React", "Node.js", "Express.js", "SQLite", "JWT", "Docker", "GitHub Actions"],
    accent: "#d3a6ff",
  },
];

const github = (repo: string) => `${profile.github}/${repo}`;

export interface Build {
  name: string;
  text: string;
  repo: string;
  live?: string;
}

export const moreBuilds: { group: string; items: Build[] }[] = [
  {
    group: "Web and full-stack",
    items: [
      {
        name: "Luxe Market",
        text: "React storefront with search, a saved cart, a wishlist and multi-step checkout.",
        repo: github("Ecommerce-app-React"),
        live: "https://ecommerce-app-react-psi.vercel.app",
      },
      {
        name: "Wealth Dashboard",
        text: "React expense tracker with charts, filters and CSV export.",
        repo: github("Expense-Tracker-ReactJs"),
        live: "https://expense-tracker-react-js-alpha.vercel.app",
      },
      {
        name: "Contact App",
        text: "Contact manager on Node.js, Express and MongoDB, with validation and pagination.",
        repo: github("ContactApp"),
      },
      {
        name: "Job Application Portal",
        text: "Three-step Express application form that saves progress in the session, so applicants can finish later.",
        repo: github("Job-Application-Portal"),
      },
    ],
  },
  {
    group: "Agents and voice",
    items: [
      {
        name: "Team MCP Hub",
        text: "Remote MCP server that gives a team's AI clients the same tools, prompts and notes, behind token sign-in.",
        repo: github("team-mcp-hub"),
      },
      {
        name: "Deep Research Agent",
        text: "Search, reader, writer and critic agents that turn a topic into a reviewed report.",
        repo: github("Deep-Research-Agent"),
      },
      {
        name: "Voice Agent",
        text: "Spoken assistant that joins AssemblyAI speech recognition, a LangChain agent and Cartesia speech.",
        repo: github("VoiceAgent"),
      },
      {
        name: "Multi-Agent Assistant Hub",
        text: "Two LangGraph patterns side by side: a supervisor with human approval, and a support state machine.",
        repo: github("multi-agent-assistant-hub"),
      },
    ],
  },
  {
    group: "Mobile",
    items: [
      {
        name: "Android app collection",
        text: "Native Android apps in Kotlin and Java: Firebase sign-in and data, REST APIs, fragments and RecyclerView lists.",
        repo: github("SMD-Practice"),
      },
    ],
  },
];

export interface Study {
  title: string;
  kind: string;
  text: string;
  repo?: string;
  report?: string;
}

/** Course research. None of it is a journal or conference publication, so don't label it as one. */
export const research: Study[] = [
  {
    title: "Reinforcement learning for information diffusion",
    kind: "Research report",
    text: "Can a Transformer policy trained with REINFORCE pick the five most influential people in a workplace network? Its results varied less between training runs than an MLP's, but neither beat simple baselines, and the report says so.",
    repo: github("Reinforcement-Learning-Transformers"),
    report: github("Reinforcement-Learning-Transformers/blob/HEAD/report.pdf"),
  },
  {
    title: "Recommendation and diffusion in a trust network",
    kind: "Research report",
    text: "Recommenders and spreading models written from scratch on Epinions data: 10,706 users and 8,945 items, with 84 unit tests behind the numbers.",
    repo: github("InformationDiffusion-SocialNetworks"),
    report: github("InformationDiffusion-SocialNetworks/blob/HEAD/report/report.pdf"),
  },
  {
    title: "Pediatric diabetes prediction",
    kind: "Paper replication",
    text: "Rebuilds a 2026 Scientific Reports method on its public datasets, then extends it with a residual network and engineered clinical features.",
    repo: github("pediatric-diabetes-ml"),
    report: github("pediatric-diabetes-ml/blob/HEAD/Improvisation_Report.md"),
  },
];

/** Add the title, description and repo here once they are settled. */
export const finalYearProject: Study = {
  title: "Final-year project",
  kind: "In progress",
  text: "The capstone of Umar's Software Engineering degree at FAST-NUCES. Work is under way.",
};

export type FieldId = "llms" | "agents" | "rag" | "langgraph" | "mcp" | "evaluation" | "llmops";

export interface Field {
  id: FieldId;
  name: string;
  text: string;
  /** Technologies drawn as satellites around the node. */
  tools: string[];
  position: [number, number, number];
}

export const fields: Field[] = [
  {
    id: "llms",
    name: "LLMs",
    text: "Hosted models through the Claude API and Groq, and open-source Llama models run locally with Ollama to rely less on paid APIs.",
    tools: ["Claude API", "Ollama", "Hugging Face", "PyTorch", "Groq"],
    position: [0, 0.1, 0],
  },
  {
    id: "agents",
    name: "Agentic AI",
    text: "Specialized agents that share state, route on conditions and call tools. Built at ExpertsCloud with LangGraph and CrewAI, and in PatchPilot.",
    tools: ["CrewAI", "LangChain", "Tool calling", "Shared state"],
    position: [2.5, 1.35, -0.5],
  },
  {
    id: "rag",
    name: "RAG",
    text: "Retrieval that checks itself. Corrective RAG and Self-RAG loops grade the evidence before an answer is written, in Isnad AI and ClinicAI.",
    tools: ["Qdrant", "ChromaDB", "Reranking", "Hybrid search", "Embeddings", "Self-RAG"],
    position: [-2.5, 1.2, 0.3],
  },
  {
    id: "langgraph",
    name: "LangGraph",
    text: "The state machine under both Isnad AI, with 13 nodes, and PatchPilot, which pauses its graph until a human approves.",
    tools: ["State schemas", "Conditional routing", "Checkpoints"],
    position: [3.1, -1.1, 0.6],
  },
  {
    id: "mcp",
    name: "MCP",
    text: "The Model Context Protocol gives any compatible client the same tools. PatchPilot exposes 9 of them, from code search to running tests.",
    tools: ["9 tools", "Sandbox", "stdio"],
    position: [0.9, 2.35, 0.9],
  },
  {
    id: "evaluation",
    name: "Evaluation",
    text: "Golden datasets, retrieval ablations, LLM-as-judge scoring and hidden-test harnesses. Each project result on this page was measured this way or by a test suite.",
    tools: ["Recall@K", "MRR", "nDCG", "LLM-as-judge", "pytest"],
    position: [-2.7, -1.25, -0.4],
  },
  {
    id: "llmops",
    name: "LLMOps",
    text: "What keeps a model useful after the demo: LangSmith tracing, request batching, caching, fallback routing, Docker and CI.",
    tools: ["LangSmith", "Docker", "GitHub Actions", "Caching", "Fallbacks"],
    position: [0.3, -2.2, 0.5],
  },
];

export const fieldLinks: [FieldId, FieldId][] = [
  ["llms", "agents"],
  ["llms", "rag"],
  ["llms", "llmops"],
  ["llms", "evaluation"],
  ["llms", "mcp"],
  ["agents", "langgraph"],
  ["agents", "mcp"],
  ["rag", "evaluation"],
  ["rag", "mcp"],
  ["evaluation", "llmops"],
  ["langgraph", "llmops"],
  ["llms", "langgraph"],
];

export const experience = [
  {
    role: "AI Engineering Intern",
    company: "ExpertsCloud",
    period: "June 2026 – August 2026",
    points: [
      "Built multi-agent orchestration systems with LangGraph and CrewAI.",
      "Coordinated specialized agents through shared state schemas and conditional routing.",
      "Integrated custom tool calling into LLM pipelines.",
      "Improved efficiency through batching, caching and fallback routing.",
      "Deployed local open-source LLMs using Ollama.",
    ],
  },
  {
    role: "Frontend Development Trainee",
    company: "Introtect Solution",
    period: "June 2023 – August 2023",
    points: [
      "Built responsive, mobile-first interfaces.",
      "Worked with HTML, CSS, JavaScript, CSS Grid and Flexbox.",
    ],
  },
] as const;

export const education = {
  degree: "Bachelor of Science in Software Engineering",
  school: "FAST National University of Computer and Emerging Sciences (FAST-NUCES)",
} as const;

export const skills = [
  { group: "AI and LLM", items: ["LangChain", "LangGraph", "CrewAI", "LangSmith", "MCP", "Hugging Face", "PyTorch", "Claude API", "Ollama"] },
  { group: "RAG and evaluation", items: ["Corrective RAG", "Self-RAG", "Hybrid Search", "Reranking", "Embeddings", "LLM-as-Judge", "Recall@K", "MRR", "nDCG"] },
  { group: "Backend", items: ["Python", "FastAPI", "Node.js", "Express.js", "Pydantic V2", "REST APIs", "WebSockets"] },
  { group: "Frontend", items: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "MERN Stack"] },
  { group: "Mobile", items: ["Kotlin", "Java", "Android", "Firebase"] },
  { group: "Databases", items: ["PostgreSQL", "MongoDB", "MySQL", "SQLite", "Redis", "Firebase", "Qdrant", "ChromaDB"] },
  { group: "Tools", items: ["Docker", "Git", "GitHub Actions", "pytest", "n8n"] },
  { group: "Languages", items: ["Python", "JavaScript", "TypeScript", "SQL", "C++", "Java", "Kotlin"] },
] as const;
