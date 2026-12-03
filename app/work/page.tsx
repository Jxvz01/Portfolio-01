'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import useReducedMotion from '@/hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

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

const PROJECTS: Project[] = [
  {
    id: 'anonymous-reporting',
    title: 'ANONYMOUS REPORTING PLATFORM',
    description:
      'A zero-knowledge whistleblower infrastructure where reporters can submit encrypted evidence without leaving metadata trails. Built to give people a safe channel when institutions fail them.',
    stack: ['Next.js', 'Supabase', 'GSAP', 'React'],
    github: 'https://github.com/Jxvz01/Gabbar.git',
    live: 'https://gabbar-reports.vercel.app',
    image: '/anonymous-reporting.png',
    imageAlt: 'Anonymous Reporting Platform — whistleblower security system interface',
    year: '2024',
    role: 'Full-stack developer, system architect',
  },
  {
    id: 'underrated-mysore',
    title: 'UNDERRATED MYSORE',
    description:
      'An interactive platform that maps the overlooked parts of Mysore — the lanes, the chai spots, the heritage walls that never make it into guidebooks. Local knowledge, made navigable.',
    stack: ['React', 'Framer Motion', 'Leaflet', 'Node.js'],
    github: 'https://github.com/Jxvz01/underrated-mysore.git',
    live: 'https://jxvz01.github.io/underrated-mysore/',
    image: '/underrated-mysore.png',
    imageAlt: 'Underrated Mysore — interactive city exploration map',
    year: '2024',
    role: 'Developer, curator',
  },
];

const ASCII_ART: Record<string, string> = {
  'anonymous-reporting': `  ┌──[ ENCRYPTED ]──────────┐
  │  reporter → ███████     │
  │  metadata: stripped     │
  │  identity: null         │
  │  status: SECURE         │
  └─────────────────────────┘`,
  'underrated-mysore': `  ·  · · · ◉ Mysore ·  ·  ·
  ·  · ─────────────── · ·
  ·  · N 12.29°         · ·
  ·  · E 76.63°  🗺      · ·
  ·  · · · · · · · · · · ·`,
};

export default function Work() {
  const spreadRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    const panels = spreadRef.current?.querySelectorAll<HTMLElement>('.project-panel');
    if (!panels) return;

    const triggers: ScrollTrigger[] = [];

    panels.forEach((panel) => {
      const els = panel.querySelectorAll<HTMLElement>('[data-gsap]');
      if (!els.length) return;

      gsap.set(els, { opacity: 0, y: 40 });

      const st = ScrollTrigger.create({
        trigger: panel,
        start: 'top 80%',
        onEnter: () => {
          gsap.to(els, {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power3.out',
            stagger: 0.1,
          });
        },
        once: true,
      });

      triggers.push(st);
    });

    return () => {
      triggers.forEach((t) => t.kill());
    };
  }, [reducedMotion]);

  return (
    <main>
      {/* Page header */}
      <section className="work-header">
        <p className="label">[ SELECTED WORK // 02 PROJECTS ]</p>
        <h1>Work.</h1>
        <p>Two systems. Built from scratch. Both still running.</p>
      </section>

      {/* Project panels */}
      <div className="project-spread" ref={spreadRef}>
        {PROJECTS.map((project, index) => (
          <article
            className="project-panel"
            key={project.id}
            data-panel-id={project.id}
          >
            <div className="project-panel-image">
              <img
                src={project.image}
                alt={project.imageAlt}
                loading={index === 0 ? 'eager' : 'lazy'}
              />
            </div>

            <div className="project-panel-info">
              <p className="label" data-gsap>
                [ {project.year} // {project.role.toUpperCase()} ]
              </p>

              <h2 data-gsap>{project.title}</h2>

              <p data-gsap className="project-desc">
                {project.description}
              </p>

              <ul className="project-stack-list" data-gsap>
                {project.stack.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>

              <pre className="ascii-art" aria-hidden="true">
                {ASCII_ART[project.id]}
              </pre>

              <div className="project-links" data-gsap>
                <a
                  href={project.github}
                  target="_blank"
                  rel="noreferrer"
                  className="link-accent"
                >
                  GitHub Repository ↗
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
            </div>
          </article>
        ))}
      </div>

      {/* CTA */}
      <section className="work-cta">
        <p>Building something that needs this kind of thinking?</p>
        <a href="/contact" className="link-accent">
          Get in touch →
        </a>
      </section>

      <footer className="site-footer">
        <span>JXVZ01 · {new Date().getFullYear()}</span>
        <span>02 PROJECTS</span>
      </footer>

      <style jsx global>{`
        .work-header {
          padding: 10rem 6vw 4rem;
        }
        .work-header h1 {
          font-size: clamp(5rem, 12vw, 14rem);
          line-height: 0.95;
          margin: 1rem 0;
        }
        .project-panel {
          display: grid;
          grid-template-columns: 1fr 1fr;
          min-height: 100vh;
          align-items: center;
          padding: 0 6vw;
          gap: 4rem;
          border-top: 1px solid var(--border);
        }
        .project-panel:nth-child(even) {
          direction: rtl;
        }
        .project-panel:nth-child(even) > * {
          direction: ltr;
        }
        .project-panel-image {
          overflow: hidden;
          position: relative;
          aspect-ratio: 4 / 3;
        }
        .project-panel-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          filter: grayscale(0.2);
          transition: filter 0.6s;
        }
        .project-panel:hover .project-panel-image img {
          filter: grayscale(0);
        }
        .project-panel-info {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }
        .project-desc {
          opacity: 0.78;
          max-width: 50ch;
        }
        .work-cta {
          padding: 8rem 6vw;
          text-align: center;
        }
        @media (max-width: 1023px) {
          .project-panel {
            grid-template-columns: 1fr;
            min-height: auto;
            padding: 4rem 6vw;
          }
          .project-panel:nth-child(even) {
            direction: ltr;
          }
        }
      `}</style>
    </main>
  );
}
