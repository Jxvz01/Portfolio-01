# Requirements Document

## Introduction

A complete redesign of H. Jeevan's (JXVZ01) personal portfolio from a generic light-mode editorial template into a dark, editorial-brutalist digital experience. The goal is a site that feels like stepping into a mind — cinematic, precise, and unforgettable — while remaining semantically correct, keyboard accessible, responsive, and respecting reduced-motion preferences. All content must use real project data only. The existing Next.js / React / GSAP / TypeScript stack is preserved.

---

## Glossary

- **Site**: The Next.js personal portfolio application at the four routes `/`, `/work`, `/about`, `/contact`.
- **Navbar**: The fixed top-level navigation component rendered in `app/layout.tsx`.
- **CinematicIntro**: A full-screen text-reveal sequence shown once per session on the first page load before the Hero is visible.
- **Hero**: The first visible section of the home page (`/`) after `CinematicIntro` completes.
- **WorkPage**: The `/work` route displaying Jeevan's project portfolio.
- **ProjectSpread**: The full-viewport scrollable project display on `WorkPage`, replacing the card grid.
- **AboutPage**: The `/about` route displaying Jeevan's identity, mindset, and voice.
- **ContactPage**: The `/contact` route providing a single dramatic statement and contact details.
- **ReducedMotionQuery**: The CSS/JS `prefers-reduced-motion: reduce` media query.
- **AccentColor**: A single electric accent used sparingly — defined as `#00E5FF` (electric cyan).
- **DarkBackground**: The near-black base background color `#0D0F14`.
- **OffWhite**: The primary text color `#F0EDE8`.
- **NavyPalette**: The existing color set `#2F4156` (navy), `#567C8D` (teal), `#C8D9E6` (sky-blue), `#F5EFEB` (beige) — retained for accents and project details.
- **SemanticHeading**: A standard HTML heading element (`<h1>`–`<h6>`) replacing canvas-rendered `PretextHeading` output.
- **GSAP**: GreenSock Animation Platform v3, the existing animation library.
- **ScrollTrigger**: GSAP plugin for scroll-linked animations.

---

## Requirements

### Requirement 1: Global Visual Identity — Dark Editorial Theme

**User Story:** As a visitor, I want the site to immediately communicate a distinct, crafted identity so that I understand this is not a generic developer portfolio.

#### Acceptance Criteria

1. THE `body` element SHALL have `background-color: #0D0F14` applied globally, affecting all four routes (`/`, `/work`, `/about`, `/contact`), with no section-level background override resetting this to white or beige.
2. THE `body` element SHALL have `color: #F0EDE8` as its default text color, inherited by all body copy elements unless explicitly overridden for semantic purpose.
3. THE Site SHALL use `#00E5FF` (AccentColor) as the sole electric accent, applied only to interactive elements (links, buttons, focus indicators) and deliberate typographic emphasis — not as a background fill or decorative element.
4. THE Site SHALL load either `JetBrains Mono` or `Space Mono` as the monospace font for labels and technical metadata, and either `Playfair Display` or `Cormorant Garamond` as the serif font for display headings — the chosen pair SHALL be declared in `styles/globals.css` as CSS custom properties.
5. THE Site SHALL apply `letter-spacing` between `0.08em` and `0.12em` on all monospace label text, and `letter-spacing` between `-0.02em` and `-0.04em` on all display headings with `font-size ≥ 48px`.
6. THE Site SHALL contain no import or usage of `PretextHeading` or `@chenglou/pretext` in any source file; every former canvas-rendered heading SHALL be replaced with a SemanticHeading element styled to match the original `font-family`, `font-size`, `font-weight`, and `line-height` via CSS.
7. THE Site SHALL remove `components/Scene3D.tsx` and uninstall the `three`, `@react-three/fiber`, `@react-three/drei`, and `@types/three` packages from `package.json`.
8. THE Site SHALL remove the `lenis` package from `package.json`.
9. THE Site SHALL delete `progress.log`.

---

### Requirement 2: Navigation — Always Visible, Spatial Grammar

**User Story:** As a visitor, I want to see navigation immediately on page load so that I have spatial context for where I am and where I can go.

#### Acceptance Criteria

1. THE Navbar SHALL be fully visible (opacity 1, visibility visible) on initial page load with no scroll required — the GSAP ScrollTrigger that sets opacity/visibility after 100px of scroll is removed.
2. THE Navbar SHALL be `position: fixed` at the top of the viewport at all times across all four routes.
3. THE Navbar SHALL display the logo mark `JXVZ01` on the left and the four route links (`HOME`, `WORK`, `ABOUT`, `CONTACT`) on the right.
4. WHEN a visitor focuses a Navbar link with a keyboard, THE Navbar SHALL show a visible focus indicator with a minimum 3:1 contrast ratio between the indicator color and its adjacent background (WCAG 2.1 SC 1.4.11).
5. IF the viewport width is below 768px, THEN THE Navbar SHALL collapse the route links into a hamburger toggle that, when activated, reveals all four links in a full-screen overlay; WHEN the overlay is open, pressing Escape or re-clicking the toggle SHALL close the overlay and return focus to the hamburger toggle.
6. THE Navbar background SHALL maintain a minimum 4.5:1 contrast ratio between navigation link text and the Navbar background color, using a dark-fill or frosted-glass treatment (e.g., semi-transparent dark fill with backdrop blur).
7. THE Navbar SHALL apply a visual indicator (e.g., underline, AccentColor, or increased weight) to the link corresponding to the currently active route.

---

### Requirement 3: Cinematic Intro — Once-Per-Session Text Reveal

**User Story:** As a first-time visitor, I want a brief cinematic opening moment so that the site makes an immediate impression before the content is shown.

#### Acceptance Criteria

1. WHEN a visitor loads the `/` route for the first time in a browser session and `sessionStorage` does not contain the key `intro_seen`, THE CinematicIntro SHALL display as a full-screen overlay with `background: #0D0F14`, covering the full viewport.
2. WHEN the CinematicIntro overlay is active, THE Site SHALL reveal the text `JEEVAN` character by character using a GSAP stagger animation, with the full character-reveal animation completing in no more than 1.5 seconds.
3. WHEN the CinematicIntro character-reveal animation completes, THE overlay SHALL fade to `opacity: 0` and be removed from the DOM, and THE Hero SHALL animate into its final visible state — the total elapsed time from overlay display to Hero visible SHALL not exceed 2.5 seconds.
4. WHEN `sessionStorage` contains the key `intro_seen`, THE CinematicIntro SHALL not render and THE Hero SHALL be in its final visible state immediately on page load.
5. WHEN the CinematicIntro character-reveal animation completes and before the overlay fade begins, THE Site SHALL write `intro_seen = "true"` to `sessionStorage`.
6. IF the ReducedMotionQuery is active, THEN THE CinematicIntro SHALL not render on any visit (regardless of `sessionStorage` state) and THE Hero SHALL be immediately visible.

---

### Requirement 4: Home Page — Typographic Hero

**User Story:** As a visitor, I want the home page hero to be a large-scale typographic composition that communicates Jeevan's identity distinctly, not a standard photo + tagline split.

#### Acceptance Criteria

1. THE Hero SHALL use an oversized display `<h1>` heading as its primary visual element, with `font-size` no smaller than `10vw` on desktop (≥1024px), occupying the visual foreground of the Hero section.
2. THE Hero SHALL include the portrait image (`/jeevan_portrait.png`) as a secondary element, with a rendered width no greater than 40% of the viewport width, positioned off-center or as a masked/cropped fragment — the portrait SHALL NOT be centered as the dominant visual element.
3. THE Hero SHALL include a role descriptor element (e.g., `ENGINEER · BUILDER · FOUNDER`) with `font-size ≥ 10vw` on desktop; IF implemented as a horizontal marquee, the marquee animation SHALL be pausable via `prefers-reduced-motion`; IF implemented as static text, it SHALL remain fully legible without horizontal overflow.
4. THE Hero SHALL include a tagline of no more than 15 words that references Jeevan's actual work (the Anonymous Reporting Platform or Underrated Mysore, or engineering school) rather than a generic self-description.
5. WHEN a visitor scrolls the Hero section, THE Site SHALL apply a GSAP parallax effect where the portrait layer moves at a rate at least 2× greater than the typographic layer, creating visible depth separation.
6. IF the ReducedMotionQuery is active, THEN THE Hero SHALL display all elements in their final fully visible state (opacity 1, no transform offsets, no marquee motion) with no scroll-triggered or time-triggered movement.

---

### Requirement 5: Home Page — Section Continuity

**User Story:** As a visitor scrolling through the home page, I want clear editorial section transitions so that the page tells a story rather than stacking generic blocks.

#### Acceptance Criteria

1. THE home page SHALL include a "Selected Work" preview section containing one card per real project (Anonymous Reporting Platform, Underrated Mysore), where each card displays the project title, its named image (`/anonymous-reporting.png`, `/underrated-mysore.png`), and a link to `/work`; the section SHALL also include a "View all work" link navigating to `/work`.
2. WHEN the typographic statement section enters the viewport (top of section reaches 85% of viewport height), THE Site SHALL reveal a single display-type phrase with `font-size ≥ 3rem` using a GSAP animation; the phrase SHALL NOT be generic filler (not "I don't compete, I outbuild" or similar motivational placeholders).
3. WHEN the domains section enters the viewport (top of section reaches 85% of viewport height), THE Site SHALL stagger-reveal at least 3 domain items using GSAP with a maximum stagger interval of 0.15s between consecutive items.
4. THE home page SHALL include a minimal CTA section containing visible link text navigating to `/contact`.
5. WHEN any scroll-revealed section enters the viewport (top of section reaches 85% of viewport height), THE Site SHALL begin the GSAP stagger animation with no initial delay greater than 0.3s and a maximum stagger interval of 0.15s between consecutive items.
6. IF the ReducedMotionQuery is active, THEN all sections on the home page SHALL be in their final visible state (opacity 1, no transform offsets) on page load, with no scroll-triggered animations.

---

### Requirement 6: Work Page — Full-Viewport Project Spread

**User Story:** As a visitor exploring Jeevan's work, I want each project to feel like its own visual world rather than a card in a grid, so the work is memorable and differentiated.

#### Acceptance Criteria

1. THE WorkPage SHALL replace the existing card grid with a ProjectSpread: on desktop (viewport ≥ 1024px), each project panel SHALL use horizontal scroll or full-viewport pinned sections; on mobile (viewport ≤ 768px), projects SHALL stack vertically as full-width panels.
2. THE WorkPage SHALL display exactly the two real projects: `Anonymous Reporting Platform` (stack: Next.js, Supabase, GSAP, React) and `Underrated Mysore` (stack: React, Framer Motion, Leaflet, Node.js).
3. THE WorkPage SHALL NOT contain any placeholder, fabricated, or "coming soon" project entry.
4. EACH project panel SHALL include: a `<h2>` SemanticHeading with the project title, a 1–2 sentence description specific to what the project does and why it was built, a list of tech stack items, a link to the GitHub repository, and a link to the live site.
5. WHEN a visitor scrolls to a project panel (top of panel reaches 80% of viewport height), THE Site SHALL animate the project content (heading, description, stack, links) into view using GSAP ScrollTrigger with an `opacity: 0 → 1` and `y: 40px → 0` transition.
6. THE WorkPage SHALL display each project's image (`/anonymous-reporting.png`, `/underrated-mysore.png`) at a minimum rendered width of 60% of the viewport width, as a full-bleed or large-format visual — not as a thumbnail.
7. WHEN a visitor uses keyboard navigation on the WorkPage, THE Site SHALL ensure all project links (GitHub, live site) are reachable via Tab key and display a visible focus indicator with a minimum 3:1 contrast ratio (WCAG 2.1 SC 1.4.11).
8. IF the ReducedMotionQuery is active, THEN THE WorkPage SHALL display all project panels in their final visible state (opacity 1, no transform offsets) with no scroll-triggered animation.

---

### Requirement 7: About Page — Director's Commentary Voice

**User Story:** As a visitor wanting to understand who Jeevan is, I want the About page to feel like a director's commentary on the work — specific, earned, with a distinct voice — not a generic bio.

#### Acceptance Criteria

1. THE AboutPage SHALL open with a large `<h1>` display heading (font-size ≥ 10vw on desktop) that makes a specific, non-generic statement about Jeevan's perspective — it SHALL NOT use phrases equivalent to "I identify problems worth solving," "passionate about innovation," or other abstract competency claims.
2. THE AboutPage SHALL contain at least one paragraph of body copy that explicitly references at least one of the following: the Anonymous Reporting Platform project, the Underrated Mysore project, or the experience of building as an engineering student — not abstract statements about execution or outcomes.
3. THE AboutPage SHALL display the portrait (`/jeevan_portrait.png`) with a CSS treatment that aligns with the dark editorial aesthetic: either `filter: grayscale(1) contrast(1.2)` (high contrast mono) or a CSS duotone achieved via `mix-blend-mode` — the portrait SHALL NOT be displayed as a full-color unmodified image.
4. THE AboutPage SHALL include the three focus areas (Strategic Automation, Product Architecture, Market-Driven Design) with descriptions that contain at least one concrete, specific sentence per area — not sentences composed entirely of abstract nouns (e.g., "Leveraging intelligent systems to automate high-friction processes").
5. THE AboutPage SHALL include a closing CTA containing a visible link to `/contact`.
6. WHEN any section of the AboutPage enters the viewport (top of section reaches 85% of viewport height), THE Site SHALL animate that section's content into view using GSAP ScrollTrigger with `opacity: 0 → 1` and `y: 30px → 0`.
7. IF the ReducedMotionQuery is active, THEN THE AboutPage SHALL display all sections in their final visible state (opacity 1, no transform offsets) with no scroll-triggered animation.

---

### Requirement 8: Contact Page — One Statement, One Address

**User Story:** As a visitor ready to reach out, I want the contact page to feel intentional and direct — not a form or a list of items — so the act of contacting feels significant.

#### Acceptance Criteria

1. THE ContactPage SHALL contain a single primary statement as an `<h1>` element with `min-height: 100vh` on its containing section — the text SHALL invite contact through voice (not "GET IN TOUCH" or "LET'S CONNECT") and SHALL be `font-size ≥ 6vw` on desktop.
2. THE ContactPage SHALL display the email address `thejxxuu@gmail.com` as a `<a href="mailto:thejxxuu@gmail.com">` element with `font-size ≥ 1.8rem`.
3. THE ContactPage SHALL display the three social links (GitHub, LinkedIn, Instagram) as plain text or minimal icon links — no icon-in-circle containers, no card wrappers, no decorative backgrounds per link item.
4. THE ContactPage SHALL NOT contain a `<form>` element or any `<input>`, `<textarea>`, or `<button type="submit">` elements.
5. WHEN a visitor hovers over the email link, THE ContactPage SHALL apply an AccentColor (`#00E5FF`) underline or color transition; IF the ReducedMotionQuery is active, THEN the hover state SHALL apply the AccentColor as an instant style change with no transition animation.
6. WHEN a visitor accesses the ContactPage with keyboard-only navigation, all links (email, GitHub, LinkedIn, Instagram) SHALL be focusable via Tab and SHALL display a visible focus indicator using AccentColor (`#00E5FF`) with a minimum 3:1 contrast ratio against the adjacent background (WCAG 2.1 AA).

---

### Requirement 9: Accessibility and Reduced Motion

**User Story:** As a visitor with motion sensitivity or who relies on assistive technology, I want the site to be fully usable so that I am not excluded from the experience.

#### Acceptance Criteria

1. THE Site SHALL use semantic HTML5 landmark elements on every route: `<header>` wrapping the Navbar, `<nav>` within the header, `<main>` wrapping the page content, `<section>` for each distinct content block, and `<footer>` where a footer is present.
2. THE Site SHALL ensure every `<img>` element that conveys information has a non-empty `alt` attribute describing its content or purpose; decorative images (used purely for visual effect) SHALL have `alt=""`.
3. THE Site SHALL ensure a logical heading hierarchy on every route: exactly one `<h1>` per page, with subsequent headings using `<h2>` and `<h3>` in order, with no levels skipped.
4. WHEN the ReducedMotionQuery is active, THE Site SHALL suppress all GSAP animations, parallax effects, marquee motion, and CinematicIntro; all animated elements SHALL be in their final visible state defined as `opacity: 1`, `transform: none`, and no pending CSS transitions.
5. THE Site SHALL maintain a minimum text contrast ratio of 4.5:1 for body copy (font-size < 24px normal weight or < 18.67px bold) against `#0D0F14`, and a minimum of 3:1 for large display text (font-size ≥ 24px normal or ≥ 18.67px bold), per WCAG 2.1 AA.
6. THE Navbar, all CTAs, and all project links SHALL be reachable via keyboard Tab navigation and SHALL display a visible focus indicator consisting of a minimum 2px outline with at least 3:1 contrast ratio between the indicator color and the adjacent background.
7. WHEN the CinematicIntro overlay is active, THE Site SHALL include an `aria-live="polite"` region that announces the text being revealed (e.g., "JEEVAN") to screen readers once the reveal animation begins.
8. WHEN the CinematicIntro animation completes and the overlay is removed from the DOM, THE focus SHALL move to the first focusable element in the Hero section so keyboard users are not left without a focus position.

---

### Requirement 10: Responsive Layout

**User Story:** As a visitor on mobile or tablet, I want the site to be fully usable and visually coherent so that the experience works regardless of device.

#### Acceptance Criteria

1. THE Site SHALL render without overlapping elements, truncated text that causes lost meaning, or content cropped by the viewport at widths of 375px, 768px, and 1440px.
2. THE Hero display heading SHALL use `clamp()` or viewport-relative units so its rendered `font-size` scales proportionally, with a minimum rendered size of 16px at 375px viewport width, and no horizontal text overflow requiring scroll.
3. THE ProjectSpread SHALL render as full-width vertically stacked panels at viewport widths ≤ 768px, and MAY use horizontal scroll or pinned full-viewport sections at viewport widths ≥ 1024px.
4. THE AboutPage multi-column layout SHALL collapse to a single-column stacked layout at viewport widths ≤ 768px, with no content columns side by side below that breakpoint.
5. THE ContactPage SHALL render all link and CTA elements with a minimum touch target height and width of 44×44px at viewport widths ≤ 768px, and all body text SHALL have a minimum rendered `font-size` of 16px.
6. THE Navbar SHALL collapse to a hamburger menu at viewport widths below 768px, as specified in Requirement 2.5.
7. AT 375px viewport width, no route SHALL require horizontal scrolling — the page SHALL fit within the viewport width with `overflow-x: hidden` on the `body` or equivalent layout constraint.

---

### Requirement 11: Code Quality and Dead-Code Removal

**User Story:** As a future maintainer of the codebase, I want clean, maintainable code without dead imports or unused dependencies so that the project is easy to work with.

#### Acceptance Criteria

1. THE Site SHALL have `components/Scene3D.tsx` deleted and the packages `three`, `@react-three/fiber`, `@react-three/drei`, and `@types/three` removed from both `dependencies` and `devDependencies` in `package.json`.
2. IF no source file under `components/` or `app/` contains an import of `PretextHeading` or `@chenglou/pretext`, THEN THE Site SHALL have `components/PretextHeading.tsx` deleted and `@chenglou/pretext` removed from `package.json`.
3. THE Site SHALL have the `lenis` package removed from `package.json`.
4. THE Site SHALL not contain the file `progress.log` in the repository root or any tracked directory.
5. THE `styles/globals.css` file SHALL declare all color palette values (including DarkBackground `#0D0F14`, OffWhite `#F0EDE8`, AccentColor `#00E5FF`, and the NavyPalette values), font family names, and shadow values as CSS custom properties under `:root` — no color hex literals used in component styles that are not referenced via a CSS custom property.
6. No `.tsx` file under `components/` or `app/` SHALL contain a TypeScript `any` cast (`as any` or `: any`) when the data structure being typed has a known shape — all project data arrays, props interfaces, and event handler types SHALL use explicit TypeScript types.
7. THE Site SHALL pass `next build` with zero TypeScript type errors and zero ESLint rule violations.
