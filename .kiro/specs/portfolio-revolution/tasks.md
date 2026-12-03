# Implementation Plan: Portfolio Revolution

## Overview

Complete redesign of H. Jeevan's (JXVZ01) personal portfolio from a generic light-mode editorial template into a dark editorial-brutalist digital experience. The implementation removes all Three.js and canvas dependencies, rewrites the global CSS design system, creates new components (CinematicIntro, MarqueeStrip, ProjectPanel), rewrites all four routes, and verifies a clean production build.

## Tasks

### Foundation

- [x] 1. Remove dead dependencies and clean up artifacts
  - Run `npm uninstall three @react-three/fiber @react-three/drei @types/three @chenglou/pretext lenis`
  - Delete `components/Scene3D.tsx`
  - Delete `components/PretextHeading.tsx`
  - Delete `progress.log`
  - Verify `package.json` no longer lists those packages
  - _Requirements: 1.6, 1.7, 1.8, 1.9, 11.1, 11.2, 11.3, 11.4_

- [x] 2. Rewrite styles/globals.css with the complete dark editorial design system
  - Replace all existing content with the full dark editorial design system per design.md Section 2
  - Add `@import` for Cormorant Garamond + JetBrains Mono from Google Fonts
  - Declare all `:root` CSS custom properties: colors (`--bg: #0D0F14`, `--text: #F0EDE8`, `--accent: #00E5FF`, full navy palette), font families (`--font-display`, `--font-mono`), spacing scale (`--space-1` through `--space-9`), fluid type scale using `clamp()` (`--text-label` through `--text-hero`), letter-spacing tokens (`--ls-mono`, `--ls-display-lg`, `--ls-nav`), easing tokens (`--ease-out`, `--ease-in-out`, `--ease-snap`, `--duration-*`), shadow tokens (`--shadow-sm`, `--shadow-md`, `--shadow-lg`), and `--focus-ring`
  - Set global base styles: `body` with `background-color: var(--bg)`, `color: var(--text)`, `font-family: var(--font-mono)`, `overflow-x: hidden`
  - Write all component-level CSS classes: `.navbar`, `.navbar-logo`, `.navbar-links`, `.hamburger`, `.nav-overlay`, `.nav-overlay-links`, `.hero`, `.hero-text`, `.hero-portrait`, `.marquee-track`, `.marquee-inner`, `.project-spread`, `.project-panel`, `.project-panel-image`, `.project-panel-info`, `.project-stack-list`, `.project-links`, `.about-grid`, `.about-portrait`, `.focus-areas`, `.focus-area`, `.contact-statement`, `.contact-email`, `.contact-socials`, `.site-footer`, `.cinematic-overlay`, `.cinematic-word`, `.cinematic-char`, `.ascii-art`, `.terminal-tag`, `.label`, `.link-accent`, `.sr-only`, `[data-gsap]`
  - Add responsive breakpoints: `@media (max-width: 1023px)`, `@media (max-width: 767px)`, `@media (max-width: 374px)`
  - Add `@media (prefers-reduced-motion: reduce)` override block as the last block in the file; set `animation-duration: 0.01ms`, `transition-duration: 0.01ms`, disable `.marquee-inner` animation, and set `[data-gsap]` to `opacity: 1; transform: none`
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 9.4, 9.5, 10.1, 10.7_

- [x] 3. Create hooks/useReducedMotion.ts
  - Create the file `hooks/useReducedMotion.ts`
  - Export a default `useReducedMotion()` hook that returns a `boolean`
  - Initialize state from `window.matchMedia('(prefers-reduced-motion: reduce)').matches` inside `useEffect` (SSR-safe)
  - Add a `MediaQueryList` `change` event listener that updates state when the preference changes
  - Return the current reduced-motion boolean; return `false` during SSR (before hydration)
  - Remove the event listener on cleanup
  - _Requirements: 3.6, 4.6, 5.6, 6.8, 7.7, 9.4_

### Core Components

- [-] 4. Rewrite components/Navbar.tsx
  - Add `'use client'` directive at the top
  - Remove any GSAP ScrollTrigger that sets `opacity` or `visibility` based on scroll position
  - Render with `opacity: 1` and `visibility: visible` from initial render (no scroll required)
  - Apply `position: fixed` at top of viewport using `.navbar` CSS class from globals.css
  - Render logo `JXVZ01` as a link on the left and four nav links (`HOME`, `WORK`, `ABOUT`, `CONTACT`) on the right using `.navbar-links`
  - Import `usePathname` from `'next/navigation'`; apply class `active` and `aria-current="page"` to the link matching the current route
  - Render a `.hamburger` `<button>` (hidden on desktop via CSS) that toggles the mobile overlay
  - Render a `.nav-overlay` full-screen `<div>` containing `.nav-overlay-links`; add class `open` when overlay is active
  - Close the overlay and return focus to the hamburger button when Escape is pressed or the hamburger is clicked again
  - Implement a keyboard focus trap inside the overlay: Tab and Shift+Tab cycle only through overlay links
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7_
  - _Requires: 2_

- [-] 5. Create components/CinematicIntro.tsx
  - Add `'use client'` directive at the top
  - Accept a single prop `onComplete: () => void`
  - Import and use `useReducedMotion`; if reduced motion is active, return `null` and call `onComplete` immediately via `useEffect`
  - Render a `.cinematic-overlay` `<div>` with `role="status"` and `aria-live="polite"`
  - Render `JEEVAN` split into individual `<span class="cinematic-char">` elements inside a `.cinematic-word` wrapper
  - In `useEffect`, use GSAP `stagger` to animate each `.cinematic-char` from `opacity: 0, y: '0.15em'` to `opacity: 1, y: 0`; total stagger animation must complete in no more than 1.5 seconds
  - After character reveal completes: write `sessionStorage.setItem('intro_seen', 'true')` before the fade begins
  - Fade the overlay to `opacity: 0` using GSAP, then remove the overlay element from the DOM; total time from overlay display to Hero visible must not exceed 2.5 seconds
  - After the overlay is removed, call `onComplete` so the parent can move focus to `#hero-heading`
  - Include a visually hidden `<span class="sr-only">` inside the `aria-live` region that announces `"JEEVAN"` once the reveal begins
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 9.7, 9.8_
  - _Requires: 2, 3_

- [-] 6. Create components/MarqueeStrip.tsx
  - Add `'use client'` directive at the top
  - Accept props: `text: string` and `speed?: number` (default `20`)
  - Render a `.marquee-track` wrapper containing a `.marquee-inner` `<div>`
  - Inside `.marquee-inner`, render the `text` prop twice as separate `<span>` elements to create a seamless loop
  - Set the CSS animation duration to `speed` seconds via an inline style on `.marquee-inner`
  - Apply `aria-hidden="true"` to the entire `.marquee-track` element (decorative)
  - Animation is paused automatically by the reduced-motion CSS override in globals.css (no JS required)
  - _Requirements: 4.3_
  - _Requires: 2_

- [-] 7. Create components/ProjectPanel.tsx
  - Add `'use client'` directive at the top
  - Define and export a `Project` interface: `{ id: string; title: string; description: string; stack: string[]; github: string; live: string; image: string; imageAlt: string; year: string; role: string; }`
  - Accept props: `project: Project` and `index: number`
  - Render an `<article class="project-panel">` with `data-panel-id={project.id}`
  - Inside `.project-panel-image`, render `<img src={project.image} alt={project.imageAlt} />`; image must be rendered at a minimum of 60vw width via grid column sizing in the parent
  - Inside `.project-panel-info`, render: `<h2 data-gsap>` with project title styled via `--text-h2`, a `<p data-gsap>` with project description, a `<ul class="project-stack-list" data-gsap>` with one `<li>` per stack item, and `.project-links` with GitHub `<a>` and live site `<a>` both with `data-gsap`
  - Add `data-gsap` attribute to all elements that GSAP will animate (heading, description, stack, links)
  - _Requirements: 6.4, 6.6, 6.7_
  - _Requires: 2_

- [x] 8. Update app/layout.tsx
  - Wrap `<Navbar />` in a `<header>` landmark element
  - Wrap `{children}` in a `<main>` landmark element
  - Add `<link rel="preconnect" href="https://fonts.googleapis.com" />` and `<link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />` inside `<head>`
  - Add the Google Fonts stylesheet `<link>` for Cormorant Garamond + JetBrains Mono inside `<head>`
  - Verify (or add) `lang="en"` on the `<html>` element
  - _Requirements: 2.2, 9.1_
  - _Requires: 4_

### Page Rewrites

- [x] 9. Rewrite app/page.tsx (Home page)
  - Add `'use client'` directive at the top
  - Import `useReducedMotion` and `CinematicIntro`, `MarqueeStrip`
  - On mount, check `sessionStorage` for `intro_seen`; show `<CinematicIntro>` only if `intro_seen` is not set and `useReducedMotion()` is `false`
  - Render Hero section: `<h1 id="hero-heading" tabIndex={-1}>JEEVAN</h1>` with `font-size` no smaller than `10vw`; portrait `<img src="/jeevan_portrait.png">` with `max-width` no greater than `38vw` positioned off-center; tagline `<p>` of no more than 15 words referencing the Anonymous Reporting Platform or Underrated Mysore
  - Add ASCII art `<pre class="ascii-art" aria-hidden="true">` background element in the hero grid
  - Render a `<MarqueeStrip text="ENGINEER · BUILDER · FOUNDER" />` strip after the hero heading
  - Render Selected Work section: define `HOME_PROJECTS` data array typed as `HomeProject[]` with 2 entries (Anonymous Reporting Platform + Underrated Mysore); render one preview card per project with title, project image (`/anonymous-reporting.png`, `/underrated-mysore.png`), and a link to `/work`; include a "View all work" `<a href="/work">` link
  - Render a typographic statement section: single display phrase at `font-size` no smaller than `3rem` — "Systems that protect people. Products that outlast trends."
  - Render a Domains / Currently Exploring section: label `[ CURRENTLY EXPLORING ]`, 5 `DomainItem` entries each with a zero-padded index and text
  - Render a CTA section with a visible link to `/contact`
  - Render `<footer class="site-footer">`
  - In `useEffect`, register GSAP ScrollTrigger; guard all GSAP setup with `if (reducedMotion) return`; animate hero parallax (portrait layer moves at 2x the rate of text layer on scroll); add ScrollTrigger reveals for typographic statement (opacity 0 to 1, start top 85%) and each domain item (stagger no more than 0.15s, start top 85%)
  - In `CinematicIntro`'s `onComplete` callback, move focus to `document.getElementById('hero-heading')`
  - Add `data-gsap` to all pre-animation elements
  - Remove all `PretextHeading` usage
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 9.1, 9.2, 9.3_
  - _Requires: 3, 5, 6, 8_

- [x] 10. Rewrite app/work/page.tsx (Work page)
  - Add `'use client'` directive at the top
  - Define `PROJECTS` as a typed `Project[]` array with exactly 2 entries: `Anonymous Reporting Platform` (stack: Next.js, Supabase, GSAP, React; `/anonymous-reporting.png`) and `Underrated Mysore` (stack: React, Framer Motion, Leaflet, Node.js; `/underrated-mysore.png`)
  - Render `<h1>Selected Work</h1>` as the page heading
  - On desktop (viewport 1024px and above), render a `.project-spread-desktop` horizontal pinned scroll container; use GSAP ScrollTrigger `pin: true, scrub: true` on the track element to implement pinned horizontal scroll
  - On mobile (viewport 768px and below), render projects as stacked full-width `.project-panel` elements with no horizontal scroll
  - Render 2 `<ProjectPanel>` components, one per project
  - For each panel, add a GSAP ScrollTrigger: `opacity: 0` to `1`, `y: 40px` to `0`, `start: 'top 80%'`
  - Import `useReducedMotion`; if reduced motion is active, skip all GSAP setup and render panels in their final visible state
  - Remove all `PretextHeading` usage and remove any "COMING SOON" or placeholder entry
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 6.8_
  - _Requires: 7, 8_

- [x] 11. Rewrite app/about/page.tsx (About page)
  - Add `'use client'` directive at the top
  - Render `<h1>` with the text "I build things I'd actually want to exist." at `font-size` no smaller than `10vw`
  - Render at least one `<p>` of body copy that explicitly references the Anonymous Reporting Platform, Underrated Mysore, or the experience of building as an engineering student at JSSSTU
  - Render portrait `<img src="/jeevan_portrait.png" alt="Jeevan H">` inside `.about-portrait` with `filter: grayscale(1) contrast(1.2)` applied
  - Add ASCII portrait composition `<pre class="ascii-art" aria-hidden="true">` near the portrait
  - Render 3 `.focus-area` elements inside `.focus-areas` with concrete, specific sentences: (1) Privacy-First Systems — reference Anonymous Reporting Platform; (2) Maps as Civic Tools — reference Underrated Mysore and Leaflet; (3) Engineering Under Constraints — reference JSSSTU or building with limited resources
  - Render a CTA `<a href="/contact">` link at the end
  - In `useEffect`, register GSAP ScrollTrigger; guard all GSAP with `if (reducedMotion) return`; animate each section `opacity: 0` to `1`, `y: 30px` to `0`, stagger 0.12s, `start: 'top 85%'`
  - Remove all `PretextHeading` usage
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7_
  - _Requires: 3, 8_

- [x] 12. Rewrite app/contact/page.tsx (Contact page)
  - Add `'use client'` directive at the top
  - Render `.contact-statement` section with `min-height: 100vh` and `<h1>` text "Let's make something that hasn't existed yet." at `font-size` no smaller than `6vw`
  - Add ASCII contact grid `<pre class="ascii-art" aria-hidden="true">` as a background element
  - Render `<a href="mailto:thejxxuu@gmail.com" class="contact-email">thejxxuu@gmail.com</a>` at `font-size` no smaller than `1.8rem`
  - Render social links as `<ul class="contact-socials">` with plain `<a>` tags inside `<li>` elements — no icon circles, no container divs, no decorative backgrounds: GitHub at `https://github.com/Jxvz01`, LinkedIn at `https://www.linkedin.com/in/jeevan-h-`, Instagram at `https://www.instagram.com/__.jxvz01`
  - Do NOT add any `<form>`, `<input>`, `<textarea>`, or `<button type="submit">` elements
  - Render `<footer class="site-footer">`
  - Remove all `PretextHeading` usage and remove any icon-container divs from previous implementation
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6_
  - _Requires: 2, 8_

### Verification and Deployment

- [x] 13. Build verification and quality audit
  - Run `npm run build` and fix all TypeScript errors — no `as any` casts, all interfaces fully typed
  - Fix all ESLint errors reported by `npm run lint`
  - Run `grep -r "PretextHeading" app/ components/` and verify 0 results
  - Run `grep -r "Scene3D" app/ components/` and verify 0 results
  - Run `grep -r "lenis" app/ components/` and verify 0 results
  - Verify exactly one `<h1>` per route (`/`, `/work`, `/about`, `/contact`) by inspecting page source
  - Verify no `<form>` element exists on `/contact`
  - Verify the portrait `<img>` on `/about` has `filter: grayscale(1) contrast(1.2)` in its style or CSS class
  - Verify `package.json` does not list `three`, `@react-three/fiber`, `@react-three/drei`, `@types/three`, `@chenglou/pretext`, or `lenis`
  - _Requirements: 11.5, 11.6, 11.7_
  - _Requires: 9, 10, 11, 12_

- [-] 14. Git commit and push
  - Run `git add -A` to stage all changed files
  - Review `git status` to verify no unrelated or sensitive files are staged; unstage any that should not be committed
  - Run `git commit -m "feat: portfolio revolution — dark editorial redesign"`
  - Run `git push origin main` — do NOT use `--force` or `--force-with-lease`
  - Verify the push succeeded by confirming `git status` shows "Your branch is up to date with 'origin/main'"
  - _Requires: 13_

## Task Dependency Graph

```json
{
  "waves": [
    {
      "wave": 1,
      "tasks": ["1", "2", "3"],
      "description": "Foundation — no dependencies, can run in parallel"
    },
    {
      "wave": 2,
      "tasks": ["4", "5", "6", "7"],
      "description": "Core components — depend on Task 2 and/or Task 3"
    },
    {
      "wave": 3,
      "tasks": ["8"],
      "description": "Layout update — depends on Task 4 (Navbar)"
    },
    {
      "wave": 4,
      "tasks": ["9", "10", "11", "12"],
      "description": "Page rewrites — depend on Task 8 and their respective components"
    },
    {
      "wave": 5,
      "tasks": ["13"],
      "description": "Build verification — depends on all four page rewrites"
    },
    {
      "wave": 6,
      "tasks": ["14"],
      "description": "Git commit and push — depends on Task 13"
    }
  ]
}
```

## Notes

- Tasks 1, 2, and 3 have no dependencies and can be executed in parallel as the first batch.
- Tasks 4, 5, 6, and 7 (core components) depend only on the foundation tasks and can proceed once Task 2 and Task 3 are complete.
- Task 8 (layout) must wait for Task 4 (Navbar) before it can be completed.
- All page rewrites (Tasks 9–12) depend on Task 8 and their respective component dependencies.
- Task 13 (build verification) is a gate — all page rewrites must pass before committing.
- Task 14 must only run after Task 13 completes cleanly with zero errors.
- Never force-push to `origin/main`.
