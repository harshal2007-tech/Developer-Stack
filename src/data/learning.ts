// Learning paths: ordered steps through free courses and the official docs of
// catalog tools. Every step references a catalog entry, so its links are the
// verified official URLs. The notes are editorial.

export type LearningPath = {
  id: string;
  title: string;
  level: "Beginner" | "Intermediate";
  blurb: string;
  steps: { slug: string; note: string }[];
};

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: "web-foundations",
    title: "Web foundations",
    level: "Beginner",
    blurb: "HTML, CSS and JavaScript from scratch, then your first real projects.",
    steps: [
      { slug: "mdn-web-docs", note: "The reference for HTML, CSS and web APIs — keep it open while you learn." },
      { slug: "freecodecamp", note: "Free interactive curriculum with certifications and projects." },
      { slug: "javascript-info", note: "A thorough, modern JavaScript tutorial from basics to advanced." },
      { slug: "the-odin-project", note: "A full-stack path built around real projects and Git." },
      { slug: "git", note: "Version control: commit early, commit often." },
      { slug: "github", note: "Host your code and build a portfolio of repositories." },
    ],
  },
  {
    id: "frontend",
    title: "Modern frontend",
    level: "Intermediate",
    blurb: "Components, frameworks and styling for production web apps.",
    steps: [
      { slug: "react", note: "Learn components, state and hooks from the official docs." },
      { slug: "nextjs", note: "Routing, server rendering and data fetching on top of React." },
      { slug: "tailwindcss", note: "Utility-first styling that scales with your components." },
      { slug: "shadcn-ui", note: "Accessible components you copy into your project and own." },
      { slug: "playwright", note: "Test what users actually do, across browsers." },
      { slug: "roadmap-sh", note: "Check what to learn next with the frontend roadmap." },
    ],
  },
  {
    id: "backend",
    title: "Backend & APIs",
    level: "Intermediate",
    blurb: "Servers, databases and API design.",
    steps: [
      { slug: "nodejs", note: "Run JavaScript on the server." },
      { slug: "express", note: "The classic minimal web framework for Node.js." },
      { slug: "postgresql", note: "Learn SQL on the database most teams standardize on." },
      { slug: "prisma", note: "Type-safe database access and migrations." },
      { slug: "openapi", note: "Describe your API so clients and docs can be generated." },
      { slug: "fastapi", note: "Or learn APIs in Python with automatic validation and docs." },
    ],
  },
  {
    id: "ai-engineering",
    title: "AI engineering",
    level: "Intermediate",
    blurb: "From how models work to shipping LLM features and agents.",
    steps: [
      { slug: "fast-ai", note: "Practical deep learning, top-down and code-first." },
      { slug: "hugging-face-learn", note: "Free courses on LLMs, agents and the open-model ecosystem." },
      { slug: "deeplearning-ai", note: "Short courses on prompting, RAG and agents." },
      { slug: "vercel-ai-sdk", note: "Stream model responses into a TypeScript app." },
      { slug: "langchain", note: "Retrieval, tools and agent loops as composable code." },
      { slug: "model-context-protocol", note: "Connect models to tools and data through a standard protocol." },
      { slug: "ollama", note: "Run open models locally to experiment without API costs." },
    ],
  },
  {
    id: "devops",
    title: "Shipping & DevOps",
    level: "Intermediate",
    blurb: "Containers, CI/CD, deployment and observability.",
    steps: [
      { slug: "docker", note: "Package your app so it runs the same everywhere." },
      { slug: "github-actions", note: "Run tests and deploys on every push." },
      { slug: "vercel", note: "Deploy a web app with previews for every pull request." },
      { slug: "kubernetes", note: "Orchestrate containers when one server is no longer enough." },
      { slug: "opentelemetry", note: "Instrument logs, metrics and traces in a vendor-neutral way." },
      { slug: "sentry", note: "Catch production errors with stack traces." },
    ],
  },
  {
    id: "security",
    title: "Security essentials",
    level: "Intermediate",
    blurb: "The basics every developer shipping to production should know.",
    steps: [
      { slug: "owasp-cheat-sheets", note: "Concise, practical guidance on authentication, injection and more." },
      { slug: "zap", note: "Scan your running app for common vulnerabilities." },
      { slug: "gitleaks", note: "Stop secrets from being committed." },
      { slug: "dependabot", note: "Get pull requests when dependencies have security fixes." },
      { slug: "semgrep", note: "Find insecure patterns in your own code." },
    ],
  },
  {
    id: "cs",
    title: "Computer science & interviews",
    level: "Beginner",
    blurb: "Fundamentals, systems thinking and interview preparation.",
    steps: [
      { slug: "cs50", note: "Harvard's famous introduction to computer science." },
      { slug: "full-stack-open", note: "A deep, free course on modern full-stack development." },
      { slug: "system-design-primer", note: "How large systems are designed, with exercises." },
      { slug: "coding-interview-university", note: "A complete study plan for software engineering interviews." },
      { slug: "build-your-own-x", note: "Learn by rebuilding databases, Git, Docker and more from scratch." },
      { slug: "exercism", note: "Practice exercises with mentoring in dozens of languages." },
    ],
  },
  {
    id: "resources",
    title: "Free resources",
    level: "Beginner",
    blurb: "Directories and programs that unlock free tools, books and APIs.",
    steps: [
      { slug: "github-student-pack", note: "Free access to developer tools for students." },
      { slug: "free-programming-books", note: "A huge, community-maintained list of free books." },
      { slug: "public-apis", note: "Public APIs to practice with in your projects." },
      { slug: "kaggle-learn", note: "Short, hands-on data science and ML courses." },
    ],
  },
];
