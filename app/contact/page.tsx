'use client';

import React from 'react';

export default function Contact() {
  return (
    <main>
      <section className="contact-statement">
        <pre className="ascii-art contact-ascii" aria-hidden="true">
{`┌────────────────────────────────────────────────────┐
│  JXVZ01 :: OPEN FOR TRANSMISSION                   │
│  ──────────────────────────────────────────────    │
│  > channel: thejxxuu@gmail.com                      │
│  > signal: ACTIVE                                   │
│  > response_time: fast                              │
│  ──────────────────────────────────────────────    │
│  if (you.haveIdea && it.mattersToYou) {            │
│    send();                                          │
│  }                                                  │
└────────────────────────────────────────────────────┘`}
        </pre>

        <h1>Let&apos;s make something<br/>that hasn&apos;t existed yet.</h1>

        <a
          href="mailto:thejxxuu@gmail.com"
          className="contact-email"
        >
          thejxxuu@gmail.com
        </a>

        <ul className="contact-socials">
          <li><a href="https://github.com/Jxvz01" target="_blank" rel="noreferrer">GitHub</a></li>
          <li><a href="https://www.linkedin.com/in/jeevan-h-" target="_blank" rel="noreferrer">LinkedIn</a></li>
          <li><a href="https://www.instagram.com/__.jxvz01" target="_blank" rel="noreferrer">Instagram</a></li>
        </ul>
      </section>

      <footer className="site-footer">
        <span>JXVZ01 · {new Date().getFullYear()}</span>
        <span>BUILDER</span>
      </footer>

      <style jsx global>{`
        .contact-ascii {
          position: absolute;
          top: 2rem;
          right: 6vw;
          font-size: 0.7rem;
          line-height: 1.4;
          opacity: 0.06;
        }
        .contact-statement {
          position: relative;
          overflow: hidden;
        }
        .contact-statement h1 {
          font-size: clamp(3.5rem, 7vw, 10rem);
          font-weight: 300;
          line-height: 1;
          letter-spacing: -0.03em;
          position: relative;
          z-index: 1;
          margin-bottom: var(--space-5);
        }
        @media (max-width: 767px) {
          .contact-socials {
            flex-direction: column;
            gap: 1rem;
          }
          .contact-socials a {
            min-height: 44px;
            display: flex;
            align-items: center;
          }
        }
      `}</style>
    </main>
  );
}
