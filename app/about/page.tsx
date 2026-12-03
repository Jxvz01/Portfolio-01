'use client';

import React, { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import useReducedMotion from '@/hooks/useReducedMotion';

interface FocusArea {
  title: string;
  body: string;
}

const FOCUS_AREAS: FocusArea[] = [
  {
    title: 'Privacy-First Systems',
    body: 'I built the Anonymous Reporting Platform after thinking about what happens when someone knows something dangerous and has no safe way to say it. The engineering problem is: how do you strip metadata without stripping usability? The answer involved zero-knowledge design and careful UX tradeoffs.'
  },
  {
    title: 'Maps as Civic Tools',
    body: 'Underrated Mysore started as a personal frustration with generic travel content. I used Leaflet and community knowledge to build something that actually reflects the city — the lanes behind Devaraja Market, the coffee shop near the palace that only locals know. Data as local memory.'
  },
  {
    title: 'Engineering Under Constraints',
    body: "As a student at JSSSTU, most of my work is built with no budget, no team, and a lot of late nights. That constraint sharpens the design instinct. When you can't buy your way out of a problem, you think more carefully about the architecture."
  }
];

export default function About() {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    gsap.registerPlugin(ScrollTrigger);

    const elements = gsap.utils.toArray<HTMLElement>('[data-gsap]');

    elements.forEach((el, i) => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          delay: i * 0.12,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        }
      );
    });

    return () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, [reducedMotion]);

  return (
    <main>
      {/* INTRO SECTION */}
      <section className="about-intro">
        <div className="about-grid">
          <div className="about-text" data-gsap>
            <p className="label">[ JXVZ01 // JSSSTU ]</p>
            <h1>
              I build things
              <br />
              I&rsquo;d actually want
              <br />
              to exist.
            </h1>
            <p className="about-lead">
              Not &ldquo;solutions&rdquo; &mdash; things. The Anonymous Reporting Platform because
              whistleblowers deserve better infrastructure. Underrated Mysore because every
              city&rsquo;s real story is in its gaps. I&rsquo;m an engineering student who ships.
            </p>
          </div>
          <div className="about-portrait" data-gsap>
            <img
              src="/jeevan_portrait.png"
              alt="Jeevan H — engineer, builder, founder"
              style={{ filter: 'grayscale(1) contrast(1.2)' }}
            />
            <pre className="ascii-art" aria-hidden="true">{`  ┌───────────────┐
  │  H. JEEVAN    │
  │  ───────────  │
  │  ENG STUDENT  │
  │  BUILDER      │
  │  JSSSTU 2026  │
  └───────────────┘`}</pre>
          </div>
        </div>
      </section>

      {/* FOCUS AREAS SECTION */}
      <section className="about-focus">
        <p className="label" data-gsap>[ HOW I THINK ]</p>
        <div className="focus-areas">
          {FOCUS_AREAS.map((area, i) => (
            <div className="focus-area" key={i} data-gsap>
              <h3>{area.title}</h3>
              <p>{area.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CLOSING CTA */}
      <section className="about-cta" data-gsap>
        <h2>Got a problem worth solving?</h2>
        <a href="/contact" className="link-accent">Talk to me →</a>
      </section>

      <footer className="site-footer">
        <span>JXVZ01 · {new Date().getFullYear()}</span>
        <span>ABOUT</span>
      </footer>

      <style>{`
        .about-intro {
          padding-top: 10rem;
        }
        .about-intro .about-grid {
          display: grid;
          grid-template-columns: 1.4fr 1fr;
          gap: 6rem;
          align-items: start;
        }
        .about-intro h1 {
          font-size: clamp(3rem, 7vw, 9rem);
          line-height: 1;
          margin: 1.5rem 0;
        }
        .about-lead {
          font-size: var(--text-body-lg);
          opacity: 0.78;
          max-width: 55ch;
          margin-top: 2rem;
        }
        .about-portrait {
          position: relative;
        }
        .about-portrait img {
          width: 100%;
          display: block;
          object-fit: cover;
        }
        .about-portrait .ascii-art {
          position: absolute;
          bottom: 1rem;
          left: 1rem;
          font-size: 0.6rem;
          opacity: 0.15;
        }
        .about-focus {
          padding: 8rem 6vw;
        }
        .focus-areas {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 3rem;
          margin-top: 3rem;
        }
        .focus-area {
          border-top: 1px solid var(--border);
          padding-top: 2rem;
        }
        .focus-area h3 {
          font-size: 1.1rem;
          font-family: var(--font-mono);
          font-weight: 500;
          letter-spacing: var(--ls-mono);
          color: var(--accent);
          margin-bottom: 1rem;
        }
        .focus-area p {
          font-size: var(--text-body);
          line-height: 1.8;
        }
        .about-cta {
          padding: 8rem 6vw;
          border-top: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .about-cta h2 {
          font-size: var(--text-h2);
          font-weight: 300;
          max-width: 60%;
        }
        @media (max-width: 1023px) {
          .about-intro .about-grid { grid-template-columns: 1fr; gap: 3rem; }
          .focus-areas { grid-template-columns: 1fr; }
          .about-cta { flex-direction: column; gap: 2rem; align-items: flex-start; }
          .about-cta h2 { max-width: 100%; }
        }
      `}</style>
    </main>
  );
}
