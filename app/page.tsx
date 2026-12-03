'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import useReducedMotion from '@/hooks/useReducedMotion';
import CinematicIntro from '@/components/CinematicIntro';
import MarqueeStrip from '@/components/MarqueeStrip';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/* ─── Data Types ─────────────────────────────────────────── */

interface HomeProject {
  slug: string;
  title: string;
  shortDesc: string;
  image: string;
  imageAlt: string;
}

interface DomainItem {
  label: string;
  text: string;
}

/* ─── Data ───────────────────────────────────────────────── */

const HOME_PROJECTS: HomeProject[] = [
  {
    slug: 'anonymous-reporting',
    title: 'ANONYMOUS REPORTING PLATFORM',
    shortDesc: 'Zero-knowledge whistleblower infrastructure. Built on Next.js + Supabase.',
    image: '/anonymous-reporting.png',
    imageAlt: 'Anonymous Reporting Platform — secure whistleblower system',
  },
  {
    slug: 'underrated-mysore',
    title: 'UNDERRATED MYSORE',
    shortDesc: 'Interactive map of hidden Mysore. React + Leaflet + local knowledge.',
    image: '/underrated-mysore.png',
    imageAlt: 'Underrated Mysore — curated city exploration platform',
  },
];

const DOMAINS: DomainItem[] = [
  { label: '01', text: 'Privacy-First Systems' },
  { label: '02', text: 'Applied AI Products' },
  { label: '03', text: 'Civic & Cultural Technology' },
  { label: '04', text: 'Rapid Prototyping' },
  { label: '05', text: 'System Design' },
];

/* ─── sessionStorage helper ──────────────────────────────── */

function getIntroSeen(): boolean {
  try {
    return sessionStorage.getItem('intro_seen') === 'true';
  } catch {
    return true;
  }
}

/* ─── Component ──────────────────────────────────────────── */

export default function Home() {
  const reducedMotion = useReducedMotion();
  const [showIntro, setShowIntro] = useState(false);

  /* Determine on the client whether to show intro (avoids SSR mismatch) */
  useEffect(() => {
    if (!getIntroSeen() && !reducedMotion) {
      setShowIntro(true);
    }
  }, [reducedMotion]);

  const handleIntroComplete = () => {
    setShowIntro(false);
    document.getElementById('hero-heading')?.focus();
  };

  /* ── GSAP animations ── */
  useEffect(() => {
    if (reducedMotion) return;

    // Hero text + metadata entrance
    gsap.fromTo(
      '[data-gsap="hero"]',
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 1.0, ease: 'power3.out', stagger: 0.2, delay: 0.1 }
    );

    // Parallax: portrait moves at 2× the rate of text on scroll
    const heroSection = document.getElementById('hero-section');
    if (heroSection) {
      gsap.to('.hero-text-col', {
        y: -60,
        ease: 'none',
        scrollTrigger: {
          trigger: heroSection,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to('.hero-portrait-img', {
        y: -120,
        ease: 'none',
        scrollTrigger: {
          trigger: heroSection,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }

    // Statement section: ScrollTrigger reveal
    const statementEl = document.querySelector('#statement [data-gsap]');
    if (statementEl) {
      gsap.fromTo(
        statementEl,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '#statement',
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        }
      );
    }

    // Domain items: stagger reveal
    const domainItems = document.querySelectorAll('.domain-item[data-gsap]');
    if (domainItems.length > 0) {
      gsap.fromTo(
        domainItems,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          ease: 'power2.out',
          stagger: 0.12,
          scrollTrigger: {
            trigger: '#domains',
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        }
      );
    }

    setTimeout(() => ScrollTrigger.refresh(), 500);
  }, [reducedMotion]);

  return (
    <main>
      {showIntro && <CinematicIntro onComplete={handleIntroComplete} />}

      {/* ── HERO ── */}
      <section className="hero" id="hero-section">
        {/* ASCII art background */}
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 0, pointerEvents: 'none' }}>
          <pre className="ascii-art" aria-hidden="true">{`  ┌─────────────────────────────────┐
  │  JXVZ01 :: SYSTEM ACTIVE        │
  │  ───────────────────────────    │
  │  > load identity.sh             │
  │  > scan: builder, engineer      │
  │  > status: [ BUILDING ]         │
  │  ───────────────────────────    │
  │  lat: 12.97  lng: 77.59         │
  └─────────────────────────────────┘`}</pre>
        </div>

        {/* Left text column */}
        <div className="hero-text-col" style={{ position: 'relative', zIndex: 2 }}>
          <h1
            id="hero-heading"
            tabIndex={-1}
            data-gsap="hero"
            style={{ fontSize: 'var(--text-h1)', lineHeight: 1, marginBottom: '1.5rem' }}
          >
            JEEVAN
          </h1>

          <p className="terminal-tag" data-gsap="hero">
            12.9716° N, 77.5946° E — BENGALURU
          </p>

          <span className="label" data-gsap="hero" style={{ display: 'block', marginTop: '0.75rem', marginBottom: '2rem' }}>
            JXVZ01 // ENG STUDENT // BUILDER
          </span>

          <p data-gsap="hero" style={{ maxWidth: '480px' }}>
            Built anonymous reporting for whistleblowers. Mapped the unmapped parts of Mysore.
          </p>
        </div>

        {/* Right portrait column */}
        <div className="hero-portrait" style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', position: 'relative', zIndex: 1 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/jeevan_portrait.png"
            alt="Jeevan H — engineer and builder"
            className="hero-portrait-img"
            data-gsap="hero"
            style={{
              maxWidth: '38vw',
              width: '100%',
              height: 'auto',
              objectFit: 'cover',
              filter: 'grayscale(0.4) contrast(1.1)',
              display: 'block',
            }}
          />
        </div>
      </section>

      {/* ── MARQUEE ── */}
      <div className="marquee-track-wrapper">
        <MarqueeStrip text="ENGINEER · BUILDER · FOUNDER · ENGINEER · BUILDER · FOUNDER" speed={22} />
      </div>

      {/* ── SELECTED WORK ── */}
      <section id="selected-work">
        <p className="label">[ SELECTED WORK ]</p>

        <div className="home-projects-grid">
          {HOME_PROJECTS.map((project) => (
            <a href="/work" key={project.slug} className="home-project-card">
              <div className="home-project-image">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={project.image} alt={project.imageAlt} />
              </div>
              <div className="home-project-info">
                <h3>{project.title}</h3>
                <p>{project.shortDesc}</p>
              </div>
            </a>
          ))}
        </div>

        <a href="/work" className="link-accent">View all work →</a>
      </section>

      {/* ── STATEMENT ── */}
      <section id="statement">
        <h2
          data-gsap
          style={{
            textAlign: 'center',
            maxWidth: '900px',
            margin: '0 auto',
            fontSize: 'var(--text-h2)',
          }}
        >
          Systems that protect people.<br />Products that outlast trends.
        </h2>
      </section>

      {/* ── DOMAINS ── */}
      <section id="domains">
        <p className="label">[ CURRENTLY EXPLORING ]</p>

        <div className="domains-list">
          {DOMAINS.map((item) => (
            <div key={item.label} className="domain-item" data-gsap>
              <span className="label">{item.label}</span>
              <span className="domain-text">{item.text}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section id="cta">
        <a href="/contact" className="link-accent">Start a conversation →</a>
      </section>

      {/* ── FOOTER ── */}
      <footer className="site-footer">
        <span>JXVZ01 · {new Date().getFullYear()}</span>
        <span>BUILDER</span>
      </footer>

      {/* ── SCOPED STYLES ── */}
      <style>{`
        .hero {
          padding-top: 6rem; /* clear fixed navbar */
        }
        .home-projects-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 2rem;
          margin: 3rem 0;
        }
        .home-project-card {
          display: block;
          color: inherit;
          position: relative;
          overflow: hidden;
          border: 1px solid var(--border);
          border-radius: 4px;
          transition: border-color 0.3s;
        }
        .home-project-card:hover {
          border-color: var(--accent);
        }
        .home-project-image {
          width: 100%;
          aspect-ratio: 16/9;
          overflow: hidden;
        }
        .home-project-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          filter: grayscale(0.3);
          transition: filter 0.4s, transform 0.4s;
        }
        .home-project-card:hover .home-project-image img {
          filter: grayscale(0);
          transform: scale(1.03);
        }
        .home-project-info {
          padding: 1.5rem;
        }
        .domain-item {
          display: flex;
          align-items: baseline;
          gap: 1.5rem;
          padding: 1rem 0;
          border-bottom: 1px solid var(--border);
        }
        .domain-text {
          font-family: var(--font-display);
          font-size: var(--text-h3);
          font-weight: 300;
          color: var(--text);
          letter-spacing: var(--ls-display-lg);
        }
        @media (max-width: 767px) {
          .home-projects-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </main>
  );
}
