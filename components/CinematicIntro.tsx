'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import useReducedMotion from '@/hooks/useReducedMotion';

interface CinematicIntroProps {
  onComplete: () => void;
}

function getIntroSeen(): boolean {
  try {
    return sessionStorage.getItem('intro_seen') === 'true';
  } catch {
    return true; // treat as seen — skip intro on storage error
  }
}

export default function CinematicIntro({ onComplete }: CinematicIntroProps) {
  const reducedMotion = useReducedMotion();
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion) {
      onComplete();
      return;
    }

    const chars = overlayRef.current?.querySelectorAll<HTMLElement>('.cinematic-char');
    if (!chars || chars.length === 0) {
      onComplete();
      return;
    }

    const tl = gsap.timeline();

    // Reveal each character — total stagger ≤ 1.5s
    tl.fromTo(
      chars,
      { opacity: 0, y: '0.15em' },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: 'power3.out',
        stagger: 0.08,
        onStart: () => {
          // Write session flag as reveal begins
          try {
            sessionStorage.setItem('intro_seen', 'true');
          } catch { /* ignore */ }
        },
      }
    );

    // Hold for a beat, then fade overlay out
    tl.to(overlayRef.current, {
      opacity: 0,
      duration: 0.5,
      ease: 'power2.inOut',
      delay: 0.3,
      onComplete: () => {
        if (overlayRef.current) {
          overlayRef.current.style.display = 'none';
        }
        onComplete();
      },
    });

    return () => {
      tl.kill();
    };
  }, [reducedMotion, onComplete]);

  if (reducedMotion) return null;

  return (
    <div className="cinematic-overlay" ref={overlayRef} role="status" aria-live="polite">
      <div className="cinematic-word">
        {'JEEVAN'.split('').map((char, i) => (
          <span key={i} className="cinematic-char">{char}</span>
        ))}
      </div>
      <span className="sr-only">JEEVAN</span>
    </div>
  );
}
