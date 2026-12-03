'use client';

import React from 'react';

interface MarqueeStripProps {
  text: string;
  speed?: number; // animation duration in seconds, default 20
}

export default function MarqueeStrip({ text, speed = 20 }: MarqueeStripProps) {
  return (
    <div className="marquee-track" aria-hidden="true">
      <div
        className="marquee-inner"
        style={{ animationDuration: `${speed}s` }}
      >
        <span>{text}</span>
        <span>{text}</span>
      </div>
    </div>
  );
}
