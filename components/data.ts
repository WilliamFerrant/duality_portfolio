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
  problem: string;
  contribution: string;
  challenge: string;
  visual: "workspace" | "mobile" | "operations" | "infrastructure";
};

export const projects: Project[] = [
  {
    number: "01",
    name: "Manage Me Senpai",
    summary: "A focused workspace for turning tasks into a clear, manageable rhythm.",
    role: "Fullstack development",
    technologies: ["Next.js", "TypeScript", "Database"],
    problem:
      "Personal task management often becomes noisy before the work becomes clearer.",
    contribution:
      "Product structure, interface implementation, and the fullstack connection between the workspace and its data.",
    challenge:
      "Keeping common actions immediate while preserving enough structure for larger projects and longer workflows.",
    visual: "workspace",
  },
  {
    number: "02",
    name: "ZenTracker",
    summary: "A calmer way to follow progress without losing sight of the work.",
    role: "Product engineering",
    technologies: ["React", "Node.js", "APIs"],
    problem:
      "Progress tracking should help people notice patterns, not demand constant attention.",
    contribution:
      "Interface design, client-side state, and the APIs that support daily tracking.",
    challenge:
      "Balancing a calm surface with clear feedback when data is missing, changing, or being synchronized.",
    visual: "mobile",
  },
  {
    number: "03",
    name: "ForgeTracker",
    summary: "Operational software shaped around durable workflows and useful signals.",
    role: "Fullstack development",
    technologies: ["TypeScript", "Databases", "Docker"],
    problem:
      "Operational activity is difficult to reason about when every event, source, and state looks the same.",
    contribution:
      "Data-flow design, typed application logic, and deployment-minded backend engineering.",
    challenge:
      "Representing active, waiting, and completed work consistently from the interface down to stored data.",
    visual: "operations",
  },
  {
    number: "04",
    name: "Homelab",
    summary: "A private infrastructure environment for learning, experimentation, and systems thinking.",
    role: "Infrastructure",
    technologies: ["Docker", "Networking", "Automation"],
    problem:
      "A home infrastructure becomes useful only when services are understandable, observable, and recoverable.",
    contribution:
      "Service architecture, container orchestration, network planning, and repeatable automation.",
    challenge:
      "Making independent services work as one maintained system without hiding failure paths.",
    visual: "infrastructure",
  },
];
