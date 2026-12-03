'use client';

export interface Project {
  id: string;
  title: string;
  description: string;
  stack: string[];
  github: string;
  live: string;
  image: string;
  imageAlt: string;
  year: string;
  role: string;
}

interface ProjectPanelProps {
  project: Project;
  index: number;
}

// ASCII art schematics — index 0 = Anonymous Reporting Platform (security/encryption theme)
// index 1 = Underrated Mysore (map/coordinate theme)
const ASCII_SCHEMATICS: string[] = [
  // Security / encryption / data-flow — Anonymous Reporting Platform
  `  ┌──────────────────┐
  │  CLIENT  [AES-256] │
  └────────┬─────────┘
           │  ◄ encrypted payload
  ┌────────▼─────────┐
  │   TUNNEL  [TLS]  │
  └────────┬─────────┘
           │
  ┌────────▼─────────┐
  │  SERVER  [ANON]  │
  │  ░░░id stripped░ │
  └──────────────────┘`,

  // Map / coordinate grid — Underrated Mysore
  `  N 12°18'  E 76°39'
  ┌────┬────┬────┐
  │    │  ★ │    │  ← Mysore Palace
  ├────┼────┼────┤
  │ ◉  │    │    │  ← Chamundi Hill
  ├────┼────┼────┤
  │    │    │  ◈ │  ← Brindavan
  └────┴────┴────┘
  scale: 1 : 50 000
  projection: WGS 84`,
];

export default function ProjectPanel({ project, index }: ProjectPanelProps) {
  const label = `[ ${String(index + 1).padStart(2, '0')} / 02 ]`;
  const ascii = ASCII_SCHEMATICS[index] ?? ASCII_SCHEMATICS[0];

  return (
    <article className="project-panel" data-panel-id={project.id}>
      {/* Image — left column */}
      <div className="project-panel-image">
        <img src={project.image} alt={project.imageAlt} loading="lazy" />
      </div>

      {/* Info — right column */}
      <div className="project-panel-info">
        <p className="label">{label}</p>

        <h2 data-gsap>{project.title}</h2>

        <p data-gsap>{project.description}</p>

        <ul className="project-stack-list" data-gsap>
          {project.stack.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>

        <div className="project-links" data-gsap>
          <a
            href={project.github}
            target="_blank"
            rel="noreferrer"
            className="link-accent"
          >
            GitHub ↗
          </a>
          <a
            href={project.live}
            target="_blank"
            rel="noreferrer"
            className="link-accent"
          >
            Live Site ↗
          </a>
        </div>

        <pre className="ascii-art" aria-hidden="true">{ascii}</pre>
      </div>
    </article>
  );
}
