import type { Metadata } from "next";
import "../styles/globals.css";
import React from 'react';
import Navbar from '@/components/Navbar';

export const metadata: Metadata = {
  title: "H. JEEVAN | JXVZ01 - Engineering, Design & Systems",
  description: "Personal portfolio of H. Jeevan (Jxvz01), an engineering student focused on building systems, exploring culture, and solving real-world problems with creative technical execution.",
  keywords: ["Jeevan H", "JXVZ01", "Systems Design", "Product Engineering", "Full Stack Developer", "Robotics", "AI Projects"]
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;0,700;1,300;1,400&family=JetBrains+Mono:wght@300;400;500;700&display=swap"
        />
      </head>
      <body>
        <header>
          <Navbar />
        </header>
        <main>
          {children}
        </main>
      </body>
    </html>
  );
}
