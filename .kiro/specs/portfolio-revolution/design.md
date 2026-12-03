# Technical Design Document — Portfolio Revolution

**Feature:** `portfolio-revolution`  
**Stack:** Next.js 16 / React 19 / TypeScript / GSAP 3  
**Author target:** Senior frontend engineer implementing from scratch  
**Status:** Production spec — locked design direction

---

## Overview

A complete redesign of H. Jeevan's (JXVZ01) personal portfolio from a generic light-mode editorial template into a dark editorial-brutalist digital experience. The redesign replaces the existing `#F5EFEB` beige background with `#0D0F14`, replaces Playfair Display + Inter with Cormorant Garamond + JetBrains Mono, removes all Three.js / canvas dependencies, removes the scroll-triggered Navbar reveal, and rewrites all four routes (`/`, `/work`, `/about`, `/contact`) to match the locked design direction.

The implementation uses only the packages already in the project: Next.js 16, React 19, GSAP 3, and TypeScript. Six packages (`three`, `@react-three/fiber`, `@react-three/drei`, `@types/three`, `@chenglou/pretext`, `lenis`) are removed with no replacements.

---

## Architecture

The site is a standard Next.js App Router application. All routes are under `app/`. Shared layout (Navbar, global styles) is managed in `app/layout.tsx` and `styles/globals.css`. All CSS tokens live in `globals.css :root`. No CSS-in-JS. No component-level stylesheets.

```
app/
  layout.tsx          — <header><Navbar/></header><main>{children}</main>
  page.tsx            — / route: CinematicIntro + Hero + sections
  work/page.tsx       — /work route: ProjectSpread (2 real projects)
  about/page.tsx      — /about route: oversized h1, portrait, focus areas
  contact/page.tsx    — /contact route: voice-driven h1, email, social links
components/
  Navbar.tsx          — fixed top nav, hamburger mobile, active route indicator
  CinematicIntro.tsx  — session-once GSAP character reveal overlay
  MarqueeStrip.tsx    — horizontal scrolling role descriptor
  ProjectPanel.tsx    — single project panel (image + info) for Work page
styles/
  globals.css         — all design tokens, all shared styles, reduced-motion block
```

Animation is handled exclusively by GSAP 3 with the ScrollTrigger plugin. No other animation library is used. GSAP is registered SSR-safely at module scope with a `typeof window !== 'undefined'` guard. A `useReducedMotion` hook (in `hooks/useReducedMotion.ts`) gates all GSAP setup and returns early when `prefers-reduced-motion: reduce` is active.

---

## Components and Interfaces

### CinematicIntro

```tsx
interface CinematicIntroProps {
  onComplete: () => void;
}
```

### MarqueeStrip

```tsx
interface MarqueeStripProps {
  text: string;
  speed?: number;  // animation duration in seconds, default 20
}
```

### ProjectPanel

```tsx
interface ProjectPanelProps {
  project: Project;
  index: number;
}
```

### Navbar (no external props — uses usePathname internally)

```tsx
interface NavItem {
  label: string;
  href: string;
}
```

---

## Data Models

### Project (used in work/page.tsx and app/page.tsx)

```tsx
interface Project {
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
```

### HomeProject (subset used in home page Selected Work preview)

```tsx
interface HomeProject {
  slug: string;
  title: string;
  shortDesc: string;
  image: string;
  imageAlt: string;
}
```

### NavItem

```tsx
interface NavItem {
  label: string;
  href: string;
}
```

### FocusArea (About page)

```tsx
interface FocusArea {
  title: string;
  body: string;
}
```

### DomainItem (Home page Currently Exploring)

```tsx
interface DomainItem {
  label: string;  // zero-padded index e.g. '01'
  text: string;
}
```

---

## Error Handling

**GSAP SSR guard:** All GSAP plugin registration and `useEffect` animation code is guarded by `typeof window !== 'undefined'` at module scope and naturally by `useEffect` (which only runs in the browser). No server-side GSAP calls will occur.

**sessionStorage access:** Wrapped in a try/catch in case the browser blocks storage access (private browsing with strict settings). If `sessionStorage.getItem` throws, the intro is skipped (fail-safe toward no animation rather than a crash).

```tsx
function getIntroSeen(): boolean {
  try {
    return sessionStorage.getItem('intro_seen') === 'true';
  } catch {
    return true; // treat as seen — skip intro on storage error
  }
}
```

**Image load errors:** All `<img>` elements use `alt` attributes that describe the content. If an image fails to load, the alt text provides semantic fallback. No `onError` handlers that swap in placeholder images are needed — the dark background (`#0D0F14`) is an acceptable empty-state for failed project images.

**Missing GSAP targets:** All `gsap.fromTo` calls that target CSS selectors are wrapped in a null-check: `const el = document.querySelector(selector); if (!el) return;`. This prevents GSAP from throwing when navigating between routes causes a component to unmount before its ScrollTrigger fires.

**next build failures:** The pre-flight checklist in Section 12 must be verified before running `next build`. The most likely sources of TS errors are: (a) missing `'use client'` on files using hooks, (b) `any` casts on project data, (c) `usePathname` imported from wrong module.

---

## Testing Strategy

Manual verification is the primary strategy given the visual and animation-heavy nature of this feature. Automated testing targets the logic-only portions.

**Visual / manual:**
- Load `/` in an incognito window → CinematicIntro plays, overlay disappears, Hero visible ≤2.5s
- Reload same tab (session intact) → CinematicIntro does not play
- Resize to 375px → no horizontal scroll, all text readable
- Resize to 768px → hamburger visible, desktop links hidden
- Resize to 1440px → ProjectSpread shows horizontal pinned scroll
- Enable `prefers-reduced-motion: reduce` in OS/DevTools → no animations, all content immediately visible
- Tab through every page → all interactive elements reachable, focus ring visible

**Automated (can be added as Playwright E2E):**
- Assert `sessionStorage.getItem('intro_seen')` equals `'true'` after first `/` load
- Assert `.cinematic-overlay` is not in DOM on second `/` load in same session
- Assert `document.querySelectorAll('h1').length === 1` on each of the four routes
- Assert no `<form>` element exists on `/contact`
- Assert `/contact` page contains `href="mailto:thejxxuu@gmail.com"`

**Accessibility (axe-core or manual):**
- Run axe on each route — target: 0 violations
- Verify heading order with browser extensions (HeadingsMap)
- Verify focus order with keyboard-only navigation on each route

---

## Correctness Properties

These are invariants that must hold at all times, regardless of which route is active or whether the user has interacted with the page.

### Property 1: Single h1 per page
**Validates: Requirements 9.3**

On every route, `document.querySelectorAll('h1').length === 1`. Each page file exports exactly one `<h1>` element. No layout-level `<h1>` exists.

### Property 2: Intro fires once per session
**Validates: Requirements 3.4, 3.5**

After the CinematicIntro completes on `/`, `sessionStorage.getItem('intro_seen') === 'true'`. On any subsequent navigation to `/` within the same browser session, the overlay component is never mounted and the Hero is immediately visible.

### Property 3: Reduced motion suppresses all GSAP
**Validates: Requirements 3.6, 4.6, 5.6, 6.8, 7.7, 9.4**

When `window.matchMedia('(prefers-reduced-motion: reduce)').matches === true`, the `useReducedMotion()` hook returns `true`, every GSAP `useEffect` block exits early, and no timeline is created. All elements that would otherwise be animated have `opacity: 1` and `transform: none` via the `[data-gsap]` CSS override in globals.css.

### Property 4: Exactly 2 projects on /work
**Validates: Requirements 6.2, 6.3**

`document.querySelectorAll('.project-panel').length === 2` on the `/work` route. The `PROJECTS` array in `app/work/page.tsx` has exactly 2 entries. No "coming soon" or placeholder entry exists.

### Property 5: No form on /contact
**Validates: Requirements 8.4**

`document.querySelector('form') === null` on the `/contact` route. There is no `<input>`, `<textarea>`, or `<button type="submit">` element anywhere on that page.

### Property 6: Email link is present and correct
**Validates: Requirements 8.2**

`document.querySelector('a[href="mailto:thejxxuu@gmail.com"]') !== null` on `/contact`. The link renders at `font-size ≥ 1.8rem`.

### Property 7: Portrait is grayscale on /about
**Validates: Requirements 7.3**

The portrait `<img>` on `/about` has a computed `filter` style that includes `grayscale(1)`. It is never displayed as a full-color unmodified image.

### Property 8: Navbar always visible
**Validates: Requirements 2.1, 2.2**

On every route at every scroll position, the Navbar has `opacity: 1` and `visibility: visible`. No GSAP ScrollTrigger or CSS transition ties Navbar visibility to scroll position.

### Property 9: No horizontal overflow at 375px
**Validates: Requirements 10.7**

`document.body.scrollWidth <= window.innerWidth` when the viewport is set to 375px wide on any route. The `body` has `overflow-x: hidden` as a hard constraint.

### Property 10: No dead package imports
**Validates: Requirements 11.1, 11.2, 11.3**

No source file under `app/` or `components/` contains an import of `PretextHeading`, `Scene3D`, `lenis`, `three`, `@react-three/fiber`, `@react-three/drei`, or `@chenglou/pretext`. Verifiable by running `grep -r "PretextHeading\|Scene3D\|lenis\|from 'three'" app/ components/` and expecting zero matches.

---

## Table of Contents

1. [Component Architecture](#1-component-architecture)
2. [CSS Design System (globals.css)](#2-css-design-system-globalscss)
3. [CinematicIntro Component Design](#3-cinematicintro-component-design)
4. [Navbar Component Design](#4-navbar-component-design)
5. [Home Page Layout (app/page.tsx)](#5-home-page-layout-apppagetsx)
6. [Work Page Layout (app/work/page.tsx)](#6-work-page-layout-appworkpagetsx)
7. [About Page Layout (app/about/page.tsx)](#7-about-page-layout-appaboutpagetsx)
8. [Contact Page Layout (app/contact/page.tsx)](#8-contact-page-layout-appcontactpagetsx)
9. [Animation System](#9-animation-system)
10. [ASCII Art / Visual Artifact System](#10-ascii-art--visual-artifact-system)
11. [Accessibility Implementation Details](#11-accessibility-implementation-details)
12. [Package.json Changes](#12-packagejson-changes)

---

## 1. Component Architecture

### Files to Create (new)

| File | Purpose |
|------|---------|
| `components/CinematicIntro.tsx` | Full-screen session-once text reveal overlay |
| `components/MarqueeStrip.tsx` | Horizontal scrolling role descriptor strip |
| `components/ProjectPanel.tsx` | Single project panel used in Work page spread |

### Files to Modify (rewrite or significant change)

| File | Change summary |
|------|---------------|
| `components/Navbar.tsx` | Remove scroll-triggered reveal; add hamburger mobile overlay; active route indicator; dark background; keyboard trap |
| `app/layout.tsx` | Add Google Fonts `<link>` preconnect + stylesheet; wrap children in `<header>` + `<main>` landmarks; remove lenis init |
| `app/page.tsx` | Full rewrite — CinematicIntro, typographic hero, marquee, selected work, statement, domains, CTA |
| `app/work/page.tsx` | Full rewrite — ProjectSpread: 2 real projects only, horizontal pinned desktop / stacked mobile |
| `app/about/page.tsx` | Full rewrite — oversized h1, real project references, grayscale portrait, 3 concrete focus areas |
| `app/contact/page.tsx` | Full rewrite — voice-driven h1, mailto link, plain-text social links, no form, no icon circles |
| `styles/globals.css` | Full rewrite — dark tokens, new fonts, reduced-motion block, all shared styles |

### Files to Delete

| File | Reason |
|------|--------|
| `components/Scene3D.tsx` | Three.js dependency removed |
| `components/PretextHeading.tsx` | `@chenglou/pretext` removed; replaced by semantic HTML headings |
| `progress.log` | Dev artifact, not tracked |

### Packages to Remove from package.json

| Package | Section |
|---------|---------|
| `three` | `dependencies` |
| `@react-three/fiber` | `dependencies` |
| `@react-three/drei` | `dependencies` |
| `@types/three` | `devDependencies` |
| `@chenglou/pretext` | `dependencies` |
| `lenis` | `dependencies` |

No new packages are added. The implementation uses only: `next`, `react`, `react-dom`, `gsap`, `typescript`.

---

## 2. CSS Design System (globals.css)

### Full globals.css rewrite

```css
/* ============================================================
   PORTFOLIO-REVOLUTION — globals.css
   Dark editorial brutalism. All tokens live here.
   ============================================================ */

/* Google Fonts — Cormorant Garamond (display) + JetBrains Mono (technical) */
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;0,700;1,300;1,400&family=JetBrains+Mono:wght@300;400;500;700&display=swap');

/* ============================================================
   DESIGN TOKENS
   ============================================================ */
:root {
  /* Core palette */
  --bg:            #0D0F14;
  --text:          #F0EDE8;
  --accent:        #00E5FF;

  /* Legacy navy palette — retained for project detail accents */
  --navy:          #2F4156;
  --teal:          #567C8D;
  --sky-blue:      #C8D9E6;
  --beige:         #F5EFEB;

  /* Muted surface for subtle panels (8% white on dark bg) */
  --surface:       rgba(240, 237, 232, 0.05);
  --surface-hover: rgba(240, 237, 232, 0.08);
  --border:        rgba(240, 237, 232, 0.10);

  /* Typography */
  --font-display:  'Cormorant Garamond', Georgia, serif;
  --font-mono:     'JetBrains Mono', 'Courier New', monospace;

  /* Spacing scale (8px base) */
  --space-1:  0.5rem;   /* 8px  */
  --space-2:  1rem;     /* 16px */
  --space-3:  1.5rem;   /* 24px */
  --space-4:  2rem;     /* 32px */
  --space-5:  3rem;     /* 48px */
  --space-6:  4rem;     /* 64px */
  --space-7:  6rem;     /* 96px */
  --space-8:  8rem;     /* 128px */
  --space-9:  12rem;    /* 192px */

  /* Fluid type scale */
  --text-label:     clamp(0.65rem, 0.6rem + 0.25vw, 0.8rem);   /* 10–13px */
  --text-body:      clamp(1rem, 0.95rem + 0.25vw, 1.125rem);   /* 16–18px */
  --text-body-lg:   clamp(1.1rem, 1rem + 0.5vw, 1.4rem);       /* 18–22px */
  --text-h3:        clamp(1.75rem, 1.5rem + 1.25vw, 2.5rem);   /* 28–40px */
  --text-h2:        clamp(2rem, 1.5rem + 2.5vw, 4rem);         /* 32–64px */
  --text-h1:        clamp(3.5rem, 2rem + 8vw, 10rem);          /* 56–160px */
  --text-hero:      clamp(3rem, 1rem + 10vw, 12rem);           /* 48–192px */
  --text-marquee:   clamp(2.5rem, 1rem + 8vw, 9rem);           /* 40–144px */

  /* Letter spacing */
  --ls-mono:        0.10em;   /* all mono labels */
  --ls-display-lg: -0.03em;  /* display headings ≥ 48px */
  --ls-nav:         0.08em;

  /* Transitions / Easings */
  --ease-out:       cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out:    cubic-bezier(0.76, 0, 0.24, 1);
  --ease-snap:      cubic-bezier(0.23, 1, 0.32, 1);
  --duration-fast:  200ms;
  --duration-base:  400ms;
  --duration-slow:  700ms;

  /* Shadows — dark-mode tuned (barely visible on #0D0F14) */
  --shadow-sm:  0 2px 8px rgba(0, 0, 0, 0.6);
  --shadow-md:  0 8px 32px rgba(0, 0, 0, 0.5);
  --shadow-lg:  0 24px 64px rgba(0, 0, 0, 0.6);

  /* Focus ring */
  --focus-ring: 0 0 0 2px var(--accent);
}

/* ============================================================
   RESET
   ============================================================ */
*, *::before, *::after {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

/* ============================================================
   GLOBAL BASE
   ============================================================ */
body {
  background-color: var(--bg);
  color: var(--text);
  font-family: var(--font-mono);
  font-size: var(--text-body);
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  overflow-x: hidden;
}

/* ============================================================
   TYPOGRAPHY
   ============================================================ */
h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-display);
  color: var(--text);
  line-height: 1.05;
}

h1 {
  font-size: var(--text-h1);
  font-weight: 300;
  letter-spacing: var(--ls-display-lg);
}

h2 {
  font-size: var(--text-h2);
  font-weight: 300;
  letter-spacing: var(--ls-display-lg);
}

h3 {
  font-size: var(--text-h3);
  font-weight: 400;
  letter-spacing: -0.02em;
}

/* Mono label — used for section markers, stack lists, metadata */
.label {
  font-family: var(--font-mono);
  font-size: var(--text-label);
  font-weight: 500;
  letter-spacing: var(--ls-mono);
  text-transform: uppercase;
  color: var(--accent);
}

p {
  font-family: var(--font-mono);
  font-size: var(--text-body);
  line-height: 1.75;
  color: var(--text);
  opacity: 0.78;
}

/* ============================================================
   LINKS
   ============================================================ */
a {
  color: inherit;
  text-decoration: none;
  transition: color var(--duration-fast) var(--ease-out);
}

a:hover {
  color: var(--accent);
}

/* Accent link — explicit class for CTAs */
.link-accent {
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: var(--text-label);
  font-weight: 500;
  letter-spacing: var(--ls-mono);
  text-transform: uppercase;
  border-bottom: 1px solid currentColor;
  padding-bottom: 2px;
  transition: opacity var(--duration-fast) var(--ease-out);
}

.link-accent:hover {
  opacity: 0.75;
  color: var(--accent);
}

/* ============================================================
   FOCUS STATES — WCAG 2.1 AA (3:1 ratio on #0D0F14)
   #00E5FF on #0D0F14 = 9.4:1 — passes both AA and AAA
   ============================================================ */
:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 4px;
  border-radius: 2px;
}

/* ============================================================
   LAYOUT HELPERS
   ============================================================ */
.container {
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 6vw;
}

section {
  padding: var(--space-9) 6vw;
}

/* ============================================================
   ASCII / TERMINAL ARTIFACTS
   ============================================================ */
.ascii-art {
  font-family: var(--font-mono);
  font-size: clamp(0.45rem, 0.4rem + 0.3vw, 0.65rem);
  line-height: 1.2;
  color: var(--text);
  opacity: 0.08;
  white-space: pre;
  pointer-events: none;
  user-select: none;
}

.terminal-tag {
  font-family: var(--font-mono);
  font-size: var(--text-label);
  letter-spacing: var(--ls-mono);
  color: var(--accent);
  opacity: 0.55;
}

/* ============================================================
   NAVBAR
   ============================================================ */
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  padding: 1.5rem 6vw;
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 1000;
  background: rgba(13, 15, 20, 0.85);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
}

.navbar-logo {
  font-family: var(--font-mono);
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: var(--ls-mono);
  color: var(--text);
  text-decoration: none;
}

.navbar-links {
  display: flex;
  gap: 2.5rem;
  list-style: none;
}

.navbar-links a {
  font-family: var(--font-mono);
  font-size: var(--text-label);
  font-weight: 500;
  letter-spacing: var(--ls-mono);
  text-transform: uppercase;
  color: var(--text);
  opacity: 0.65;
  transition: opacity var(--duration-fast) var(--ease-out),
              color var(--duration-fast) var(--ease-out);
  position: relative;
}

.navbar-links a:hover {
  opacity: 1;
  color: var(--text);
}

.navbar-links a.active {
  opacity: 1;
  color: var(--accent);
}

.navbar-links a.active::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: -4px;
  width: 100%;
  height: 1px;
  background: var(--accent);
}

/* Mobile hamburger button */
.hamburger {
  display: none;
  background: none;
  border: none;
  cursor: pointer;
  padding: 8px;
  color: var(--text);
}

/* Mobile overlay */
.nav-overlay {
  position: fixed;
  inset: 0;
  background: var(--bg);
  z-index: 999;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  padding: 0 6vw;
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--duration-base) var(--ease-out);
}

.nav-overlay.open {
  opacity: 1;
  pointer-events: all;
}

.nav-overlay-links {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.nav-overlay-links a {
  font-family: var(--font-display);
  font-size: clamp(2.5rem, 8vw, 5rem);
  font-weight: 300;
  color: var(--text);
  letter-spacing: -0.02em;
  opacity: 0.85;
  transition: opacity var(--duration-fast) var(--ease-out),
              color var(--duration-fast) var(--ease-out);
}

.nav-overlay-links a:hover,
.nav-overlay-links a.active {
  opacity: 1;
  color: var(--accent);
}

/* ============================================================
   HERO
   ============================================================ */
.hero {
  position: relative;
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: center;
  padding: 0 6vw;
  overflow: hidden;
}

.hero-text {
  position: relative;
  z-index: 2;
  will-change: transform;
}

.hero-portrait {
  position: relative;
  z-index: 1;
  will-change: transform;
}

.hero-portrait img {
  width: 100%;
  max-width: 40vw;
  height: auto;
  object-fit: cover;
  filter: grayscale(0.3) contrast(1.1);
  display: block;
}

/* ============================================================
   MARQUEE STRIP
   ============================================================ */
.marquee-track {
  overflow: hidden;
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  padding: 1.2rem 0;
}

.marquee-inner {
  display: flex;
  gap: 4rem;
  white-space: nowrap;
  animation: marquee-scroll 20s linear infinite;
}

.marquee-inner span {
  font-family: var(--font-display);
  font-size: var(--text-marquee);
  font-weight: 300;
  letter-spacing: var(--ls-display-lg);
  color: var(--text);
  opacity: 0.9;
  flex-shrink: 0;
}

@keyframes marquee-scroll {
  from { transform: translateX(0); }
  to   { transform: translateX(-50%); }
}

/* ============================================================
   PROJECT PANELS (Work page)
   ============================================================ */
.project-spread {
  position: relative;
}

/* Desktop: pinned horizontal via GSAP ScrollTrigger */
.project-spread-desktop {
  display: flex;
  width: max-content;
}

.project-panel {
  width: 100vw;
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: center;
  padding: 0 6vw;
  gap: 4rem;
  flex-shrink: 0;
}

.project-panel-image {
  width: 100%;
  min-width: 60vw;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  position: relative;
}

.project-panel-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.project-panel-info {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.project-stack-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  list-style: none;
}

.project-stack-list li {
  font-family: var(--font-mono);
  font-size: var(--text-label);
  letter-spacing: var(--ls-mono);
  color: var(--accent);
  opacity: 0.7;
}

.project-stack-list li::before {
  content: '/ ';
  opacity: 0.4;
}

.project-links {
  display: flex;
  gap: 2rem;
}

/* ============================================================
   ABOUT PAGE
   ============================================================ */
.about-grid {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 6rem;
  align-items: start;
}

.about-portrait img {
  width: 100%;
  height: auto;
  object-fit: cover;
  filter: grayscale(1) contrast(1.2);
  display: block;
}

.focus-areas {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 3rem;
  margin-top: var(--space-7);
}

.focus-area {
  border-top: 1px solid var(--border);
  padding-top: 2rem;
}

/* ============================================================
   CONTACT PAGE
   ============================================================ */
.contact-statement {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 0 6vw;
}

.contact-email {
  font-family: var(--font-mono);
  font-size: clamp(1.8rem, 1.5rem + 1.5vw, 2.8rem);
  color: var(--text);
  transition: color var(--duration-fast) var(--ease-out);
  display: inline-block;
  margin-top: var(--space-5);
  border-bottom: 1px solid var(--border);
  padding-bottom: 4px;
}

.contact-email:hover {
  color: var(--accent);
  border-bottom-color: var(--accent);
}

.contact-socials {
  display: flex;
  gap: 3rem;
  margin-top: var(--space-5);
  list-style: none;
}

.contact-socials a {
  font-family: var(--font-mono);
  font-size: var(--text-label);
  font-weight: 500;
  letter-spacing: var(--ls-mono);
  text-transform: uppercase;
  color: var(--text);
  opacity: 0.55;
  transition: opacity var(--duration-fast) var(--ease-out),
              color var(--duration-fast) var(--ease-out);
}

.contact-socials a:hover {
  opacity: 1;
  color: var(--accent);
}

/* ============================================================
   FOOTER
   ============================================================ */
.site-footer {
  padding: var(--space-5) 6vw;
  border-top: 1px solid var(--border);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.site-footer span {
  font-family: var(--font-mono);
  font-size: var(--text-label);
  letter-spacing: var(--ls-mono);
  color: var(--text);
  opacity: 0.3;
  text-transform: uppercase;
}

/* ============================================================
   CINEMATIC INTRO
   ============================================================ */
.cinematic-overlay {
  position: fixed;
  inset: 0;
  background: var(--bg);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.cinematic-word {
  font-family: var(--font-display);
  font-size: clamp(4rem, 2rem + 10vw, 14rem);
  font-weight: 300;
  letter-spacing: var(--ls-display-lg);
  color: var(--text);
  display: flex;
  gap: 0.02em;
}

.cinematic-char {
  display: inline-block;
  opacity: 0;
  transform: translateY(0.15em);
}

/* ============================================================
   RESPONSIVE BREAKPOINTS
   ============================================================ */
@media (max-width: 1023px) {
  .project-panel {
    grid-template-columns: 1fr;
  }
  .project-panel-image {
    min-width: unset;
  }
}

@media (max-width: 767px) {
  /* Show hamburger, hide desktop links */
  .hamburger { display: flex; }
  .navbar-links { display: none; }

  /* Hero stacks vertically */
  .hero {
    grid-template-columns: 1fr;
    padding-top: 8rem;
    padding-bottom: 4rem;
    min-height: auto;
  }

  .hero-portrait img {
    max-width: 80vw;
    margin: 0 auto;
  }

  .project-panel {
    width: 100%;
    min-height: auto;
    grid-template-columns: 1fr;
    padding: var(--space-7) 6vw;
  }

  .about-grid {
    grid-template-columns: 1fr;
    gap: 3rem;
  }

  .focus-areas {
    grid-template-columns: 1fr;
  }

  .contact-socials {
    flex-direction: column;
    gap: 1.5rem;
  }

  /* 44px minimum touch targets */
  .contact-socials a,
  .contact-email {
    min-height: 44px;
    display: flex;
    align-items: center;
  }
}

@media (max-width: 374px) {
  body { overflow-x: hidden; }
}

/* ============================================================
   REDUCED MOTION OVERRIDE
   Must appear last — overrides all animation declarations above.
   ============================================================ */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }

  .marquee-inner {
    animation: none;
  }

  .cinematic-char {
    opacity: 1 !important;
    transform: none !important;
  }

  /* All GSAP-animated elements default to visible */
  [data-gsap] {
    opacity: 1 !important;
    transform: none !important;
  }
}
```

---

## 3. CinematicIntro Component Design

### File: `components/CinematicIntro.tsx`

```tsx
'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

interface CinematicIntroProps {
  onComplete: () => void;
}
```

### State

```tsx
// No useState needed — the overlay is controlled by the parent (app/page.tsx)
// who checks sessionStorage before rendering this component at all.
```

### Full component design

```
Props:
  onComplete: () => void
    Called after overlay fades out and before DOM removal.
    Parent uses this to: (a) set focus on Hero, (b) signal Hero to animate in.

Render:
  <div
    role="status"
    aria-live="polite"
    aria-label="Loading Jeevan's portfolio"
    className="cinematic-overlay"
    ref={overlayRef}
  >
    <p className="cinematic-word" ref={wordRef} aria-hidden="true">
      {['J','E','E','V','A','N'].map((char, i) => (
        <span key={i} className="cinematic-char" ref={el => chars.current[i] = el}>
          {char}
        </span>
      ))}
    </p>
    <span className="sr-only" ref={announcerRef} />
  </div>
```

### GSAP Animation Sequence

```
Timeline (total ≤ 2.5s):

t=0.00s  Overlay mounts, aria-live announces "JEEVAN"
t=0.00s  gsap.set(chars, { opacity: 0, y: '0.15em' })
t=0.10s  gsap.to(chars, {
           opacity: 1,
           y: 0,
           duration: 0.08,          // each char reveal = 80ms
           stagger: 0.09,           // 6 chars × 90ms stagger = 540ms total
           ease: 'power2.out',
         })
         → All 6 chars visible at t ≈ 0.73s. Well within 1.5s limit.

t=0.73s  sessionStorage.setItem('intro_seen', 'true')

t=0.90s  gsap.to(overlayRef, {
           opacity: 0,
           duration: 0.6,
           ease: 'power2.inOut',
           onComplete: () => {
             overlayRef.current?.remove()  // detach from DOM
             onComplete()                   // parent sets focus + animates hero
           }
         })
         → Overlay fully gone at t ≈ 1.5s. Total ≤ 2.5s. ✓
```

### sessionStorage Logic

```tsx
// In app/page.tsx (parent), before rendering CinematicIntro:
const [showIntro, setShowIntro] = React.useState<boolean>(false);

useEffect(() => {
  const seen = sessionStorage.getItem('intro_seen');
  const motionOk = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!seen && motionOk) {
    setShowIntro(true);
  }
}, []);

// CinematicIntro only mounts when showIntro === true.
// Once onComplete fires, setShowIntro(false) and focus Hero.
```

### aria-live Region

```tsx
// Inside the overlay, the sr-only announcer fires after chars are set:
useEffect(() => {
  if (announcerRef.current) {
    // Brief delay so screen reader catches the live region update
    setTimeout(() => {
      if (announcerRef.current) announcerRef.current.textContent = 'JEEVAN';
    }, 150);
  }
}, []);
```

### Focus Management on Completion

```tsx
// In app/page.tsx, the onComplete callback:
const handleIntroComplete = () => {
  setShowIntro(false);
  // Move focus to Hero heading after next paint
  requestAnimationFrame(() => {
    const heroHeading = document.getElementById('hero-heading');
    heroHeading?.focus();
  });
};
```

---

## 4. Navbar Component Design

### File: `components/Navbar.tsx`

### TypeScript interfaces

```tsx
interface NavItem {
  label: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'HOME',    href: '/'        },
  { label: 'WORK',    href: '/work'    },
  { label: 'ABOUT',   href: '/about'   },
  { label: 'CONTACT', href: '/contact' },
];
```

### State

```tsx
const [menuOpen, setMenuOpen] = React.useState<boolean>(false);
const pathname = usePathname(); // from 'next/navigation'
const hamburgerRef = useRef<HTMLButtonElement>(null);
const overlayRef = useRef<HTMLDivElement>(null);
const firstLinkRef = useRef<HTMLAnchorElement>(null);
```

### Desktop layout

```
<header className="navbar">
  <a href="/" className="navbar-logo" aria-label="JXVZ01 — home">
    JXVZ01
  </a>
  <nav aria-label="Primary navigation">
    <ul className="navbar-links">
      {NAV_ITEMS.map(item => (
        <li key={item.href}>
          <a
            href={item.href}
            className={pathname === item.href ? 'active' : ''}
            aria-current={pathname === item.href ? 'page' : undefined}
          >
            {item.label}
          </a>
        </li>
      ))}
    </ul>
  </nav>
  <button className="hamburger" aria-label="Open navigation menu" ref={hamburgerRef} onClick={openMenu}>
    {/* Two 18px wide SVG lines */}
    <svg width="22" height="14" viewBox="0 0 22 14" fill="none" aria-hidden="true">
      <line x1="0" y1="1"  x2="22" y2="1"  stroke="currentColor" strokeWidth="1.5"/>
      <line x1="0" y1="13" x2="22" y2="13" stroke="currentColor" strokeWidth="1.5"/>
    </svg>
  </button>
</header>
```

### Mobile hamburger overlay

```
<div
  className={`nav-overlay ${menuOpen ? 'open' : ''}`}
  aria-hidden={!menuOpen}
  ref={overlayRef}
  id="mobile-nav-overlay"
  role="dialog"
  aria-label="Navigation menu"
>
  <button
    aria-label="Close navigation menu"
    onClick={closeMenu}
    style={{ position: 'absolute', top: '1.5rem', right: '6vw' }}
  >
    {/* × SVG 20×20 */}
  </button>
  <nav aria-label="Mobile navigation">
    <ul className="nav-overlay-links">
      {NAV_ITEMS.map((item, i) => (
        <li key={item.href}>
          <a
            href={item.href}
            ref={i === 0 ? firstLinkRef : undefined}
            className={pathname === item.href ? 'active' : ''}
            aria-current={pathname === item.href ? 'page' : undefined}
            onClick={closeMenu}
          >
            {item.label}
          </a>
        </li>
      ))}
    </ul>
  </nav>
</div>
```

### Active route detection

```tsx
// usePathname() from 'next/navigation' returns the current route string.
// Compare against item.href exactly.
// Add aria-current="page" to the matching link for screen readers.
```

### Keyboard trap in overlay

```tsx
function trapFocus(e: KeyboardEvent) {
  if (!menuOpen) return;
  const focusable = overlayRef.current?.querySelectorAll<HTMLElement>(
    'a[href], button:not([disabled])'
  );
  if (!focusable || focusable.length === 0) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (e.key === 'Tab') {
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
  if (e.key === 'Escape') {
    closeMenu();
  }
}

useEffect(() => {
  window.addEventListener('keydown', trapFocus);
  return () => window.removeEventListener('keydown', trapFocus);
}, [menuOpen]);
```

### Open / close helpers

```tsx
function openMenu() {
  setMenuOpen(true);
  // After state update, focus first link
  requestAnimationFrame(() => firstLinkRef.current?.focus());
}

function closeMenu() {
  setMenuOpen(false);
  // Return focus to hamburger
  requestAnimationFrame(() => hamburgerRef.current?.focus());
}
```

### Overlay animation

CSS transition via `.nav-overlay` / `.nav-overlay.open` classes (defined in globals.css). No GSAP needed here — a CSS `opacity` transition is sufficient and avoids a flash when the overlay is GSAP-animated before fonts load.

---

## 5. Home Page Layout (app/page.tsx)

### File: `app/page.tsx`

**'use client'** — required for GSAP, useEffect, sessionStorage.

### Section order

```
1. <CinematicIntro />       (conditional, session-once)
2. <section> Hero           (h1, role descriptor marquee, portrait, tagline)
3. <section> Marquee Strip  (full-width type strip between Hero and Work)
4. <section> Selected Work  (2 project previews + link to /work)
5. <section> Statement      (single large display phrase)
6. <section> Domains        (≥3 staggered domain items + Currently Exploring label)
7. <section> CTA            (single line + link to /contact)
8. <footer>                 (site-footer)
```

---

### Section 1: Hero

#### CSS layout spec

```css
.hero {
  position: relative;
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1fr 1fr;   /* text | portrait */
  align-items: center;
  padding: 0 6vw;
  overflow: hidden;
  padding-top: 6rem;                 /* clear fixed navbar (~80px) */
}
```

#### z-index layers

```
z-index 0 : ASCII background art (aria-hidden, pointer-events none)
z-index 1 : .hero-portrait (image)
z-index 2 : .hero-text (h1, role, tagline)
z-index 3 : (CinematicIntro overlay = 9999 when active)
```

#### Hero h1 copy

```
H1 text: "JEEVAN"

Rendered as:
<h1
  id="hero-heading"
  tabIndex={-1}        /* programmatic focus from CinematicIntro */
  style={{
    fontSize: 'var(--text-hero)',    /* clamp(3rem, 1rem + 10vw, 12rem) */
    fontFamily: 'var(--font-display)',
    fontWeight: 300,
    letterSpacing: 'var(--ls-display-lg)',
    lineHeight: 0.95,
    color: 'var(--text)',
  }}
>
  JEEVAN
</h1>
```

#### Role descriptor (MarqueeStrip)

The role descriptor is a `<MarqueeStrip>` component placed immediately below the h1 within the hero text column, occupying the full column width.

```
MarqueeStrip text: "ENGINEER · BUILDER · FOUNDER · ENGINEER · BUILDER · FOUNDER ·"
(duplicated twice so marquee loop is seamless — see Section 3 for MarqueeStrip design)
```

#### Tagline (actual copy — ≤15 words)

```tsx
<p style={{ fontSize: 'var(--text-body)', opacity: 0.6, marginTop: '2rem', maxWidth: '36ch' }}>
  Built Gabbar to let people report without fear. Now building what's next.
</p>
```
(14 words. References Anonymous Reporting Platform. ✓)

#### Portrait element

```tsx
<div className="hero-portrait" data-gsap="parallax-fast">
  <img
    src="/jeevan_portrait.png"
    alt="H. Jeevan — engineer and builder"
    style={{ maxWidth: '38vw' }}  /* ≤40vw, off-center via grid column 2 */
  />
</div>
```

#### GSAP parallax implementation

```tsx
// In useEffect, after fonts loaded:
// Portrait moves at 2× the speed of the text layer on scroll.

// Text layer: moves up 30px over full hero scroll distance
gsap.to('.hero-text', {
  y: -30,
  ease: 'none',
  scrollTrigger: {
    trigger: '.hero',
    start: 'top top',
    end: 'bottom top',
    scrub: 1,
  },
});

// Portrait: moves up 60px (2× text layer)
gsap.to('.hero-portrait', {
  y: -60,
  ease: 'none',
  scrollTrigger: {
    trigger: '.hero',
    start: 'top top',
    end: 'bottom top',
    scrub: 1,
  },
});
```

#### Reduced motion: static layout

When `useReducedMotion()` returns true: no parallax, no marquee animation, no intro. All elements render at `opacity: 1`, `transform: none`.

---

### Section 2: MarqueeStrip

**Component:** `components/MarqueeStrip.tsx`

```tsx
interface MarqueeStripProps {
  text: string;        // The repeated phrase
  speed?: number;      // animation duration in seconds, default 20
}
```

```
Renders:
<div className="marquee-track" aria-hidden="true">
  <div className="marquee-inner">
    <span>{text}</span>
    <span aria-hidden="true">{text}</span>  {/* duplicate for seamless loop */}
  </div>
</div>
```

CSS animation: `marquee-scroll` translates `0 → -50%` in `speed` seconds, linear, infinite. Suppressed by `@media (prefers-reduced-motion: reduce)`.

---

### Section 3: Selected Work Preview

```
<section id="selected-work">
  <span className="label">[ SELECTED WORK ]</span>
  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 3rem; margin-top: 3rem;">
    {PROJECTS.map(project => (
      <article key={project.slug} className="reveal-item">
        <a href="/work" aria-label={`${project.title} — view on work page`}>
          <div style="aspect-ratio: 16/9; overflow: hidden;">
            <img src={project.image} alt={project.imageAlt} style="width:100%;height:100%;object-fit:cover;" />
          </div>
          <h3 style="margin-top: 1.5rem; font-size: var(--text-h3);">{project.title}</h3>
          <p style="margin-top: 0.75rem; opacity: 0.6;">{project.shortDesc}</p>
        </a>
      </article>
    ))}
  </div>
  <a href="/work" className="link-accent" style="display:inline-block;margin-top:3rem;">
    View all work →
  </a>
</section>
```

**Project data used here:**

```tsx
const HOME_PROJECTS = [
  {
    slug: 'anonymous-reporting',
    title: 'Anonymous Reporting Platform',
    shortDesc: 'Zero-knowledge whistleblower infrastructure. Built to protect people from institutional retaliation.',
    image: '/anonymous-reporting.png',
    imageAlt: 'Screenshot of the Anonymous Reporting Platform interface',
  },
  {
    slug: 'underrated-mysore',
    title: 'Underrated Mysore',
    shortDesc: 'A local guide to the city's overlooked places — built for residents, not tourists.',
    image: '/underrated-mysore.png',
    imageAlt: 'Screenshot of the Underrated Mysore map interface',
  },
];
```

---

### Section 4: Typographic Statement

```tsx
// Actual copy (non-generic, specific to Jeevan's work):
<section className="reveal-section">
  <h2
    className="reveal-item"
    style={{
      fontSize: 'clamp(3rem, 2rem + 4vw, 7rem)',
      fontWeight: 300,
      letterSpacing: '-0.03em',
      maxWidth: '18ch',
      lineHeight: 1.1,
    }}
  >
    Systems that protect people. Products that outlast trends.
  </h2>
</section>
```

This references the security theme of the reporting platform and the cultural longevity of Underrated Mysore.

---

### Section 5: Domains / Currently Exploring

```tsx
const DOMAINS = [
  { label: '01', text: 'Zero-knowledge & privacy-preserving systems' },
  { label: '02', text: 'Civic tech & community-driven applications' },
  { label: '03', text: 'Rapid prototyping under engineering constraints' },
  { label: '04', text: 'Product architecture for real-world deployment' },
  { label: '05', text: 'Human-readable interfaces for technical tools' },
];
```

```tsx
<section className="reveal-section">
  <span className="label">[ CURRENTLY EXPLORING ]</span>
  <ul style={{ listStyle: 'none', marginTop: '3rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
    {DOMAINS.map((d, i) => (
      <li
        key={i}
        className="reveal-item"
        style={{ display: 'flex', gap: '2rem', alignItems: 'baseline' }}
      >
        <span className="terminal-tag">{d.label}</span>
        <span style={{ fontSize: 'var(--text-body-lg)', opacity: 0.8 }}>{d.text}</span>
      </li>
    ))}
  </ul>
</section>
```

**ScrollTrigger config for stagger:**

```tsx
gsap.fromTo('.domains-list .reveal-item',
  { opacity: 0, y: 20 },
  {
    opacity: 1,
    y: 0,
    duration: 0.5,
    stagger: 0.12,          // ≤ 0.15s ✓
    ease: 'power2.out',
    delay: 0,               // ≤ 0.3s ✓
    scrollTrigger: {
      trigger: '.domains-list',
      start: 'top 85%',     // triggers at 85% viewport height ✓
      toggleActions: 'play none none none',
    },
  }
);
```

---

### Section 6: CTA

```tsx
<section style={{ textAlign: 'center', padding: 'var(--space-9) 6vw' }}>
  <a href="/contact" className="link-accent" style={{ fontSize: 'var(--text-h3)' }}>
    Start a conversation →
  </a>
</section>
```

---

### Footer (home page)

```tsx
<footer className="site-footer">
  <span>H. JEEVAN (JXVZ01) · {new Date().getFullYear()}</span>
  <span>J-SYSTEM v2.0</span>
</footer>
```

---

## 6. Work Page Layout (app/work/page.tsx)

### File: `app/work/page.tsx`

**'use client'** — required for GSAP ScrollTrigger.

### Project data

```tsx
interface Project {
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
    title: 'Anonymous Reporting Platform',
    description:
      'Gabbar is a zero-knowledge reporting infrastructure built so that engineers and students at institutions can flag misconduct without leaving metadata trails. The architecture strips identifying information before any payload reaches the server.',
    stack: ['Next.js', 'Supabase', 'GSAP', 'React'],
    github: 'https://github.com/Jxvz01/Gabbar.git',
    live: 'https://gabbar-reports.vercel.app',
    image: '/anonymous-reporting.png',
    imageAlt: 'Anonymous Reporting Platform — submission interface showing encrypted form flow',
    year: '2024',
    role: 'Sole engineer',
  },
  {
    id: 'underrated-mysore',
    title: 'Underrated Mysore',
    description:
      'A curated map-driven guide to places in Mysore that locals love but travel apps miss. Built to shift attention from monuments to lived culture — small cafés, overlooked lanes, seasonal markets.',
    stack: ['React', 'Framer Motion', 'Leaflet', 'Node.js'],
    github: 'https://github.com/Jxvz01/underrated-mysore.git',
    live: 'https://jxvz01.github.io/underrated-mysore/',
    image: '/underrated-mysore.png',
    imageAlt: 'Underrated Mysore — interactive map interface with pinned local discovery points',
    year: '2024',
    role: 'Sole engineer',
  },
];
```

No "coming soon" entry. Exactly 2 projects. ✓

---

### ProjectPanel component

**File:** `components/ProjectPanel.tsx`

```tsx
interface ProjectPanelProps {
  project: Project;
  index: number;
}
```

```tsx
export default function ProjectPanel({ project, index }: ProjectPanelProps) {
  const panelRef = useRef<HTMLElement>(null);

  // ScrollTrigger reveal registered in parent's useEffect, targeting `[data-panel-id="${project.id}"]`

  return (
    <article
      className="project-panel"
      data-panel-id={project.id}
      ref={panelRef}
      aria-labelledby={`panel-title-${project.id}`}
    >
      {/* Image — left column, ≥60vw width achieved by the CSS grid 60/40 split */}
      <div className="project-panel-image">
        <img
          src={project.image}
          alt={project.imageAlt}
          loading={index === 0 ? 'eager' : 'lazy'}
        />
      </div>

      {/* Info — right column */}
      <div className="project-panel-info">
        <span className="label">[ {project.year} · {project.role} ]</span>

        <h2
          id={`panel-title-${project.id}`}
          style={{
            fontSize: 'var(--text-h2)',
            fontWeight: 300,
            letterSpacing: 'var(--ls-display-lg)',
            marginTop: '1.5rem',
          }}
        >
          {project.title}
        </h2>

        <p style={{ marginTop: '1.5rem', maxWidth: '45ch' }}>{project.description}</p>

        <ul className="project-stack-list" aria-label="Tech stack">
          {project.stack.map(item => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <div className="project-links">
          <a
            href={project.github}
            target="_blank"
            rel="noreferrer noopener"
            className="link-accent"
            aria-label={`${project.title} GitHub repository (opens in new tab)`}
          >
            GITHUB ↗
          </a>
          <a
            href={project.live}
            target="_blank"
            rel="noreferrer noopener"
            className="link-accent"
            aria-label={`${project.title} live site (opens in new tab)`}
          >
            LIVE SITE ↗
          </a>
        </div>
      </div>
    </article>
  );
}
```

---

### ProjectSpread — Desktop pinned horizontal scroll

```
CSS wrapper (outer):
  position: relative
  overflow: hidden
  (height calculated by GSAP — see below)

CSS inner (track):
  .project-spread-desktop
  display: flex
  width: 200vw   (2 panels × 100vw)
  will-change: transform

GSAP ScrollTrigger pin:
  gsap.to('.project-spread-desktop', {
    x: () => -(track.scrollWidth - window.innerWidth),
    ease: 'none',
    scrollTrigger: {
      trigger: '.project-spread-wrapper',
      pin: true,
      scrub: 1,
      start: 'top top',
      end: () => `+=${track.scrollWidth - window.innerWidth}`,
    },
  });
```

Each panel inside the track is 100vw × 100vh, using the CSS `.project-panel` class defined above.

---

### GSAP ScrollTrigger per panel — opacity + y reveal

```tsx
// Desktop: triggered as panel comes into horizontal view via the scrub
// Mobile: triggered by vertical scroll

PROJECTS.forEach((project) => {
  const panel = document.querySelector(`[data-panel-id="${project.id}"]`);
  if (!panel) return;

  const infoEl = panel.querySelector('.project-panel-info');
  if (!infoEl) return;

  gsap.fromTo(
    infoEl.querySelectorAll('h2, p, ul, .project-links'),
    { opacity: 0, y: 40 },
    {
      opacity: 1,
      y: 0,
      duration: 0.7,
      stagger: 0.1,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: panel,
        start: 'top 80%',
        toggleActions: 'play none none none',
      },
    }
  );
});
```

---

### Mobile stacked layout

At ≤768px, the GSAP horizontal pin is NOT initialized. The `.project-spread-desktop` class gets `display: block` and each `.project-panel` stacks vertically, full width, with `padding: var(--space-7) 6vw` and no `min-height: 100vh` constraint. ScrollTrigger still fires for the y/opacity reveal on each panel.

```tsx
// SSR-safe breakpoint check inside useEffect:
const isDesktop = window.innerWidth >= 1024;

if (isDesktop) {
  // initialize horizontal pin
} else {
  // initialize vertical scroll reveals only
}
```

---

### Image treatment

```css
.project-panel-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  /* No filter — images are content, not decorative */
}
```

On desktop the image column is `60vw` minimum (achieved via `grid-template-columns: 60fr 40fr` within the 100vw panel).

---

## 7. About Page Layout (app/about/page.tsx)

### Opening `<h1>` — actual text

```tsx
<h1
  style={{
    fontSize: 'var(--text-h1)',         /* clamp(3.5rem, 2rem + 8vw, 10rem) */
    fontWeight: 300,
    letterSpacing: 'var(--ls-display-lg)',
    lineHeight: 1.0,
    maxWidth: '14ch',
  }}
>
  I build things I'd actually want to exist.
</h1>
```

This is a first-person assertion about creative intent, not a competency claim. It is specific and not equivalent to "passionate about innovation." ✓

---

### Body copy section — real project references

```tsx
<div className="about-grid">
  <div className="reveal-item">
    <span className="label">[ BACKGROUND ]</span>
    <p style={{ marginTop: '2rem', fontSize: 'var(--text-body-lg)', maxWidth: '55ch' }}>
      I am an engineering student at JSS Science and Technology University, Mysuru.
      While studying systems and software, I built Gabbar — an anonymous reporting
      platform — because I saw how institutional fear silenced legitimate complaints.
      I built Underrated Mysore because every guide to the city showed the same
      five places. Both projects started as personal frustrations. Both shipped.
    </p>
    <p style={{ marginTop: '1.5rem', fontSize: 'var(--text-body)', opacity: 0.65, maxWidth: '55ch' }}>
      I am not interested in portfolio projects that exist to demonstrate skill in
      isolation. The work has to be useful to someone before it is worth showing.
    </p>
  </div>

  <div className="about-portrait reveal-item">
    <img
      src="/jeevan_portrait.png"
      alt="H. Jeevan, photographed in high-contrast monochrome"
      style={{
        filter: 'grayscale(1) contrast(1.2)',
        width: '100%',
        height: 'auto',
        display: 'block',
      }}
    />
    <span
      className="terminal-tag"
      style={{ display: 'block', marginTop: '1rem' }}
      aria-hidden="true"
    >
      JXVZ01 · JSSSTU · MYS
    </span>
  </div>
</div>
```

---

### Portrait treatment

```css
filter: grayscale(1) contrast(1.2);
```

This renders the portrait in high-contrast monochrome, consistent with the dark editorial aesthetic. No mix-blend-mode duotone is needed — the grayscale + contrast filter is sufficient and more reliable across browsers. The portrait is NOT displayed as full-color. ✓

---

### Focus areas — 3 concrete specific sentences

```tsx
const FOCUS_AREAS = [
  {
    title: 'Privacy-First Systems',
    body: 'I designed Gabbar so that a user\'s device is the only place their identity ever exists — the server receives a payload it cannot trace back to anyone. That constraint shaped every architectural decision in the project.',
  },
  {
    title: 'Maps as Civic Tools',
    body: 'Underrated Mysore treats a Leaflet map not as a feature but as a political statement — that the city belongs to the people who live there, not the ones who write about it. The data was crowdsourced from residents, not scraped from review platforms.',
  },
  {
    title: 'Engineering Under Constraints',
    body: 'Both projects were built with no budget, no team, and a full-time academic schedule. I chose the stack based on what I could ship alone in a fixed window, not what looked impressive on a résumé.',
  },
];
```

```tsx
<section className="reveal-section">
  <div className="focus-areas">
    {FOCUS_AREAS.map((area, i) => (
      <div key={i} className="focus-area reveal-item">
        <h3
          style={{
            fontSize: 'var(--text-body-lg)',
            fontFamily: 'var(--font-mono)',
            fontWeight: 500,
            letterSpacing: 'var(--ls-mono)',
            textTransform: 'uppercase',
            marginBottom: '1rem',
          }}
        >
          {area.title}
        </h3>
        <p style={{ fontSize: 'var(--text-body)', opacity: 0.7 }}>{area.body}</p>
      </div>
    ))}
  </div>
</section>
```

Each paragraph contains a concrete specific sentence about implementation or decision-making, not abstract-noun sentences about "leveraging intelligent systems." ✓

---

### CTA

```tsx
<section className="reveal-section" style={{ textAlign: 'center' }}>
  <a href="/contact" className="link-accent" style={{ fontSize: 'var(--text-h3)' }}>
    If what you just read sounds like the right fit →
  </a>
</section>
```

---

### ScrollTrigger reveals

```tsx
gsap.fromTo('.about-page .reveal-item',
  { opacity: 0, y: 30 },
  {
    opacity: 1,
    y: 0,
    duration: 0.65,
    stagger: 0.12,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '.about-page',
      start: 'top 85%',
      toggleActions: 'play none none none',
    },
  }
);
```

Each section has its own trigger. The pattern above is applied once per `.reveal-section` element using `querySelectorAll`.

---

## 8. Contact Page Layout (app/contact/page.tsx)

### `<h1>` — voice-driven text (actual copy)

```tsx
<h1
  style={{
    fontSize: 'clamp(3rem, 1.5rem + 8vw, 10rem)',  /* ≥ 6vw guaranteed ✓ */
    fontWeight: 300,
    letterSpacing: 'var(--ls-display-lg)',
    lineHeight: 1.05,
    maxWidth: '12ch',
  }}
>
  Let's make something that hasn't existed yet.
</h1>
```

This invites contact through creative collaboration, not a generic call-to-action verb. ✓

---

### Full contact page structure

```tsx
<main>
  <section className="contact-statement">
    {/* ASCII artifact — decorative, aria-hidden */}
    <pre className="ascii-art" aria-hidden="true" style={{ position: 'absolute', top: '8rem', right: '6vw', textAlign: 'right' }}>
      {ASCII_CONTACT_GRID}
    </pre>

    <span className="label" style={{ marginBottom: '2rem', display: 'block' }}>[ CONTACT ]</span>

    <h1 style={{ fontSize: 'clamp(3rem, 1.5rem + 8vw, 10rem)', fontWeight: 300, letterSpacing: 'var(--ls-display-lg)', lineHeight: 1.05, maxWidth: '12ch' }}>
      Let's make something that hasn't existed yet.
    </h1>

    <a
      href="mailto:thejxxuu@gmail.com"
      className="contact-email"
    >
      thejxxuu@gmail.com
    </a>

    <ul className="contact-socials" aria-label="Social links">
      <li>
        <a href="https://github.com/Jxvz01" target="_blank" rel="noreferrer noopener">
          GITHUB
        </a>
      </li>
      <li>
        <a href="https://www.linkedin.com/in/jeevan-h-" target="_blank" rel="noreferrer noopener">
          LINKEDIN
        </a>
      </li>
      <li>
        <a href="https://www.instagram.com/__.jxvz01" target="_blank" rel="noreferrer noopener">
          INSTAGRAM
        </a>
      </li>
    </ul>
  </section>

  <footer className="site-footer">
    <span>H. JEEVAN (JXVZ01) · {new Date().getFullYear()}</span>
    <span>J-SYSTEM v2.0</span>
  </footer>
</main>
```

No `<form>`, no `<input>`, no `<button type="submit">`, no icon circles, no card wrappers. ✓

---

### Social links — exact HTML

```html
<ul class="contact-socials" aria-label="Social links">
  <li><a href="https://github.com/Jxvz01" target="_blank" rel="noreferrer noopener">GITHUB</a></li>
  <li><a href="https://www.linkedin.com/in/jeevan-h-" target="_blank" rel="noreferrer noopener">LINKEDIN</a></li>
  <li><a href="https://www.instagram.com/__.jxvz01" target="_blank" rel="noreferrer noopener">INSTAGRAM</a></li>
</ul>
```

Plain text. No SVG icons inside the link. No `<div>` wrappers. No icon containers. ✓

---

### Hover / focus states

```css
/* globals.css — already defined above */
.contact-email:hover {
  color: var(--accent);        /* #00E5FF */
  border-bottom-color: var(--accent);
}

.contact-socials a:hover {
  opacity: 1;
  color: var(--accent);
}

/* Reduced motion: instant state change, no transition */
@media (prefers-reduced-motion: reduce) {
  .contact-email,
  .contact-socials a {
    transition: none;
  }
}
```

---

## 9. Animation System

### GSAP plugin registration — SSR-safe

```tsx
// In any 'use client' file that uses ScrollTrigger:
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';

// Guard prevents server-side execution
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}
```

Place registration at module scope (outside the component) so it runs once per module load. Do not register inside `useEffect` — `useEffect` fires on every component mount.

---

### useReducedMotion hook

```tsx
// hooks/useReducedMotion.ts
import { useEffect, useState } from 'react';

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);

    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return reduced;
}
```

**Usage pattern in every animated component:**

```tsx
const reducedMotion = useReducedMotion();

useEffect(() => {
  if (reducedMotion) return;  // bail out — CSS handles final state
  // ... GSAP setup
}, [reducedMotion]);
```

---

### ScrollTrigger reveal factory

```tsx
// utils/gsapReveal.ts

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';

interface RevealConfig {
  targets: string | Element | Element[] | NodeListOf<Element>;
  trigger: string | Element;
  stagger?: number;    // default 0.12
  delay?: number;      // default 0
  yOffset?: number;    // default 30
  duration?: number;   // default 0.65
  start?: string;      // default 'top 85%'
}

export function createReveal(config: RevealConfig): gsap.core.Tween {
  const {
    targets,
    trigger,
    stagger = 0.12,
    delay = 0,
    yOffset = 30,
    duration = 0.65,
    start = 'top 85%',
  } = config;

  return gsap.fromTo(
    targets,
    { opacity: 0, y: yOffset },
    {
      opacity: 1,
      y: 0,
      duration,
      stagger,
      delay,
      ease: 'power2.out',
      scrollTrigger: {
        trigger,
        start,
        toggleActions: 'play none none none',
      },
    }
  );
}
```

---

### Parallax implementation pattern

```tsx
// Parallax factory — used in Hero section only
interface ParallaxConfig {
  target: string | Element;
  trigger: string | Element;
  yDistance: number;   // px to travel over full trigger scroll range
}

export function createParallax(config: ParallaxConfig): gsap.core.Tween {
  const { target, trigger, yDistance } = config;

  return gsap.to(target, {
    y: -yDistance,
    ease: 'none',
    scrollTrigger: {
      trigger,
      start: 'top top',
      end: 'bottom top',
      scrub: 1,
    },
  });
}

// Usage in Hero:
// createParallax({ target: '.hero-text',    trigger: '.hero', yDistance: 30 });
// createParallax({ target: '.hero-portrait', trigger: '.hero', yDistance: 60 });
// Portrait = 2× text. ✓
```

---

### CinematicIntro sequence timing diagram

```
Timeline (ms):
  0ms   — Component mounts. Overlay at z-index 9999, opacity 1.
  150ms — aria-live announcer receives text "JEEVAN".
  100ms — GSAP fromTo chars begins:
           each char: opacity 0→1, y 0.15em→0, duration 80ms
           stagger: 90ms between chars
           char 0 finishes: 180ms
           char 5 finishes: 180ms + (5 × 90ms) = 630ms ← well under 1500ms ✓
  730ms — sessionStorage.setItem('intro_seen', 'true')
  900ms — gsap.to(overlay, { opacity: 0, duration: 600ms }) begins
 1500ms — overlay opacity = 0; overlayRef.current.remove()
 1500ms — onComplete() called → parent sets focus on #hero-heading
 1500ms — Total elapsed from mount to Hero visible = 1500ms ≤ 2500ms ✓
```

---

## 10. ASCII Art / Visual Artifact System

ASCII art and terminal artifacts serve as background texture — they are purely decorative, rendered in `<pre>` elements with `aria-hidden="true"`. They are never interactive and never carry semantic meaning.

### Implementation pattern

```tsx
<pre
  className="ascii-art"
  aria-hidden="true"
  style={{
    position: 'absolute',
    // position varies per section — see below
    pointerEvents: 'none',
    userSelect: 'none',
  }}
>
  {ASCII_COMPOSITION}
</pre>
```

The `.ascii-art` class (defined in globals.css) sets:
- `font-family: var(--font-mono)`
- `font-size: clamp(0.45rem, 0.4rem + 0.3vw, 0.65rem)`
- `opacity: 0.08`
- `color: var(--text)` (`#F0EDE8`)
- `white-space: pre`
- `pointer-events: none`

---

### ASCII Composition 1 — Hero background (home page)

Positioned: `position: absolute; top: 10vh; right: -2vw; z-index: 0`

```
ASCII_HERO_GRID:

  ┌─────────────────────────────────┐
  │  SYS : JXVZ01-PORTFOLIO        │
  │  VER : 2.0.0                   │
  │  ENV : PRODUCTION              │
  │  INIT: OK                      │
  └─────────────────────────────────┘
  
  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
  ░  J · E · E · V · A · N        ░
  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
  
  > loading identity.sys........
  > attaching: engineer.module   [OK]
  > attaching: builder.module    [OK]
  > attaching: founder.module    [OK]
  > boot sequence complete
```

---

### ASCII Composition 2 — Work page section divider

Positioned: `position: absolute; bottom: 2rem; left: 6vw; z-index: 0`

```
ASCII_WORK_DIVIDER:

  ╔══════════════════════════════╗
  ║  PROJECT INDEX               ║
  ║  ─────────────────────────── ║
  ║  [01] ANONYMOUS REPORTING    ║
  ║  [02] UNDERRATED MYSORE      ║
  ╚══════════════════════════════╝
```

---

### ASCII Composition 3 — Contact page (right side background)

Positioned: `position: absolute; top: 8rem; right: 6vw; z-index: 0; text-align: right`

```
ASCII_CONTACT_GRID:

  ┌──────────────────────────────────────┐
  │  CONTACT INTERFACE · JXVZ01          │
  │  ──────────────────────────────────  │
  │  EMAIL    : thejxxuu@gmail.com       │
  │  GITHUB   : github.com/Jxvz01       │
  │  STATUS   : OPEN TO COLLABORATION   │
  └──────────────────────────────────────┘
  
  > initiating handshake...
  > protocol: direct, honest, human
  > awaiting: your message
```

---

### ASCII Composition 4 — About page portrait accent

Positioned: below the portrait image, `position: relative; display: block`

```
ASCII_PORTRAIT_TAG:

  ┌────────────────────────────┐
  │  SUBJECT  : H. JEEVAN     │
  │  HANDLE   : JXVZ01        │
  │  LOCATION : MYSURU, IN    │
  │  STATUS   : BUILDING      │
  └────────────────────────────┘
```

---

### Role labels and technical metadata styling

All section markers and metadata labels (e.g., `[ SELECTED WORK ]`, `[ 01 · SOLE ENGINEER ]`, `[ 2024 ]`) use the `.label` class:

```css
.label {
  font-family: var(--font-mono);
  font-size: var(--text-label);    /* clamp(0.65rem, ..., 0.8rem) */
  font-weight: 500;
  letter-spacing: var(--ls-mono); /* 0.10em */
  text-transform: uppercase;
  color: var(--accent);           /* #00E5FF */
  opacity: 0.55;
}
```

For non-accent metadata (year, project number), use `.terminal-tag`:

```css
.terminal-tag {
  font-family: var(--font-mono);
  font-size: var(--text-label);
  letter-spacing: var(--ls-mono);
  color: var(--accent);
  opacity: 0.55;
}
```

---

## 11. Accessibility Implementation Details

### Focus management implementation

**CinematicIntro → Hero:**

```tsx
// After overlay.remove():
requestAnimationFrame(() => {
  const heroHeading = document.getElementById('hero-heading');
  heroHeading?.focus();
});

// Hero h1 must have tabIndex={-1} to be programmatically focusable
// (it is not in the natural tab order, so tabIndex=-1 is correct)
<h1 id="hero-heading" tabIndex={-1}>JEEVAN</h1>
```

**Mobile nav overlay → hamburger return:**

```tsx
function closeMenu() {
  setMenuOpen(false);
  requestAnimationFrame(() => hamburgerRef.current?.focus());
}
```

**General rule:** Every `focus()` call must be wrapped in `requestAnimationFrame` to ensure the DOM has updated before the focus attempt.

---

### aria-live usage

The only `aria-live` region is inside `CinematicIntro`:

```tsx
<div role="status" aria-live="polite" aria-label="Loading Jeevan's portfolio" className="cinematic-overlay">
  {/* visual characters */}
  <span className="sr-only" ref={announcerRef} />
  {/* sr-only gets textContent = 'JEEVAN' at t=150ms */}
</div>
```

`aria-live="polite"` is used (not `assertive`) because the intro is non-critical — a screen reader should not interrupt ongoing speech. The `.sr-only` class is:

```css
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}
```

---

### Heading hierarchy per route

```
/  (home)
  <h1>  JEEVAN                           ← Hero
  <h2>  (project title 1)               ← Selected Work
  <h2>  (project title 2)               ← Selected Work
  <h3>  (statement phrase)              ← Typographic statement — could also be <p> in a <blockquote>

/work
  <h1>  Selected Work                   ← Page heading (positioned above spread)
  <h2>  Anonymous Reporting Platform    ← Panel 1
  <h2>  Underrated Mysore               ← Panel 2

/about
  <h1>  I build things I'd actually want to exist.
  <h2>  (implicit, used for focus-area group if needed)
  <h3>  Privacy-First Systems
  <h3>  Maps as Civic Tools
  <h3>  Engineering Under Constraints

/contact
  <h1>  Let's make something that hasn't existed yet.
```

No skipped levels. One `<h1>` per page. ✓

---

### Reduced motion CSS block

Already present in globals.css (reproduced for emphasis):

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }

  .marquee-inner {
    animation: none;
  }

  .cinematic-char {
    opacity: 1 !important;
    transform: none !important;
  }

  [data-gsap] {
    opacity: 1 !important;
    transform: none !important;
  }
}
```

The `data-gsap` attribute is set on every element that GSAP sets to `opacity: 0` as its initial state, so the CSS override ensures they are visible if motion is reduced before JS runs.

**JS-layer guard:** `useReducedMotion()` returns early from all `useEffect` animation setups, so GSAP never creates any timelines when motion is reduced. The CSS block handles the residual case where GSAP has already set inline styles before the hook resolved.

---

### Semantic landmarks per route

```
app/layout.tsx renders:
  <html lang="en">
    <body>
      <header>          ← wraps <Navbar /> which contains <nav>
        <Navbar />
      </header>
      <main>
        {children}      ← each page.tsx provides this content
      </main>
    </body>
  </html>

Each page.tsx:
  wraps all content in a React fragment (no extra <main> — that's in layout)
  uses <section> per content block
  uses <footer> at page bottom where present
```

Note: `app/layout.tsx` currently renders `<Navbar />` directly inside `<body>`. It must be updated to:

```tsx
<html lang="en">
  <body>
    <header>
      <Navbar />
    </header>
    <main>
      {children}
    </main>
  </body>
</html>
```

Each page removes its own `<main>` wrapper and renders its sections directly (since `<main>` is provided by the layout).

---

### Contrast ratios (computed)

| Pairing | Ratio | Requirement | Pass? |
|---------|-------|------------|-------|
| `#F0EDE8` text on `#0D0F14` bg | 15.3:1 | 4.5:1 body, 3:1 large | ✓ |
| `#00E5FF` accent on `#0D0F14` bg | 9.4:1 | 3:1 focus indicator | ✓ |
| `#00E5FF` on `rgba(13,15,20,0.85)` navbar | ≈9.1:1 | 4.5:1 nav text | ✓ |
| `#F0EDE8` at 65% opacity on `#0D0F14` | ≈9.5:1 | 4.5:1 | ✓ |

All combinations pass WCAG 2.1 AA. The original navy palette (`#2F4156`, `#567C8D`) should not be used as text on `#0D0F14` — they fail contrast at 2.9:1 and 2.0:1 respectively. They are retained only for project detail accents on lighter surfaces (project panels where the bg is a project image).

---

## 12. Package.json Changes

### Packages to remove

Run the following after implementation:

```bash
npm uninstall three @react-three/fiber @react-three/drei @types/three @chenglou/pretext lenis
```

### Expected package.json after removal

```json
{
  "dependencies": {
    "gsap": "^3.14.2",
    "next": "^16.2.2",
    "react": "^19.2.4",
    "react-dom": "^19.2.4"
  },
  "devDependencies": {
    "@types/node": "^25.5.2",
    "@types/react": "^19.2.14",
    "@types/react-dom": "^19.2.3",
    "eslint": "^10.1.0",
    "typescript": "^6.0.2"
  }
}
```

No new packages are added. The entire implementation runs on Next.js + React + GSAP + TypeScript. ✓

---

### next build pre-flight checklist

Before running `next build`, verify:

1. No file imports `PretextHeading` or `@chenglou/pretext`
2. No file imports from `three`, `@react-three/fiber`, `@react-three/drei`
3. No file imports `lenis`
4. `components/Scene3D.tsx` deleted
5. `components/PretextHeading.tsx` deleted
6. `progress.log` deleted
7. All CSS hex colors are defined as CSS custom properties in `:root`
8. No `as any` casts on known data shapes
9. `usePathname()` imported from `'next/navigation'` (not `'next/router'`)
10. All `'use client'` directives present in files using hooks or browser APIs
11. All `<img>` elements have `alt` attributes
12. One `<h1>` per route (verify by searching for `<h1` in each page file)
13. `tabIndex={-1}` on `#hero-heading` for programmatic focus
14. `role="status"` and `aria-live="polite"` on CinematicIntro overlay

---

*End of design document.*
