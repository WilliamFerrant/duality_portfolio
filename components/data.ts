export const capabilities = {
  frontend: ["React", "Next.js", "TypeScript", "UI/UX", "Design Systems"],
  backend: ["APIs", "Databases", "Node.js", "Rust", "Docker", "Infrastructure"],
};

export type Project = {
  number: string;
  name: string;
  summary: string;
  role: string;
  technologies: string[];
  detail: string;
  tone: "paper" | "ink";
};

export const projects: Project[] = [
  {
    number: "01",
    name: "Manage Me Senpai",
    summary: "A focused workspace for turning tasks into a clear, manageable rhythm.",
    role: "Fullstack development",
    technologies: ["Next.js", "TypeScript", "Database"],
    detail:
      "A project overview, interface decisions, and technical architecture can be added here as the case study develops.",
    tone: "paper",
  },
  {
    number: "02",
    name: "ZenTracker",
    summary: "A calmer way to follow progress without losing sight of the work.",
    role: "Product engineering",
    technologies: ["React", "Node.js", "APIs"],
    detail:
      "Case study content and real product captures are intentionally left as a placeholder until approved material is available.",
    tone: "ink",
  },
  {
    number: "03",
    name: "ForgeTracker",
    summary: "Operational software shaped around durable workflows and useful signals.",
    role: "Fullstack development",
    technologies: ["TypeScript", "Databases", "Docker"],
    detail:
      "This space is reserved for the project narrative, implementation notes, and a representative visual.",
    tone: "paper",
  },
  {
    number: "04",
    name: "Homelab",
    summary: "A private infrastructure environment for learning, experimentation, and systems thinking.",
    role: "Infrastructure",
    technologies: ["Docker", "Networking", "Automation"],
    detail:
      "Architecture diagrams and documented services can replace this editorial placeholder when the material is ready.",
    tone: "ink",
  },
];
