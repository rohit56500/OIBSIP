# OIBSIP — Frontend Web Development Internship

**Intern:** Rohit Bhagat  
**Internship:** Oasis Infobyte Student Internship Program (OIBSIP)  
**Track:** Frontend Web Development — Level 1  
**Year:** 2026

---

## 📋 Table of Contents

- [Overview](#overview)
- [Task 1 — Landing Page](#task-1--landing-page)
- [Task 2 — Personal Portfolio](#task-2--personal-portfolio)
- [Task 3 — Temperature Converter](#task-3--temperature-converter)
- [Tech Stack](#tech-stack)
- [How to Run Locally](#how-to-run-locally)
- [Folder Structure](#folder-structure)

---

## Overview

This repository contains my completed submissions for all **Level 1** tasks of the OIBSIP Frontend Web Development Internship Track. Each project is built with clean, semantic HTML5 and modern CSS3 — no external frameworks — demonstrating core foundational web development skills.

---

## Task 1 — Landing Page

**File:** `RohitBhagat_Task1/` → [task-1-landing-page/](./task-1-landing-page/index.html)

### Description
A visually polished, fully responsive SaaS product landing page for a fictional AI infrastructure brand **"NovaScale AI"**. Demonstrates professional layout structure with a sticky navigation, multi-section page architecture, and consistent dark-mode design branding.

### Features Implemented
- ✅ **Fixed/sticky navigation bar** — glassmorphic backdrop, 5 navigation links, Sign In + CTA buttons
- ✅ **Hero section** — headline, subheadline, dual CTA buttons, interactive dashboard code mockup
- ✅ **Key Metrics strip** — 4 animated statistics cards (Uptime, Speed, Latency, Cost savings)
- ✅ **Features section** — 6-card CSS Grid with hover border glow effects
- ✅ **Solutions section** — two-column split layout with architecture topology diagram
- ✅ **Testimonials section** — 3 customer review cards
- ✅ **Pricing section** — 3 pricing tiers (Free, Pro, Enterprise), featured card highlighted
- ✅ **Footer** — newsletter form, 4-column sitemap, social links (GitHub, X, Discord, LinkedIn)
- ✅ **Consistent colour palette** — dark `#07090e` base, indigo/purple/cyan gradient accents
- ✅ **Responsive layout** — CSS Grid + Flexbox, 3 responsive breakpoints (1024px / 768px / 480px)
- ✅ **No element overlap** — all box-sizing, margin, padding deliberately set
- ✅ **Clean typography** — Plus Jakarta Sans, heading `clamp(2.5–4.25rem)` vs body `0.925rem`

### Tech Stack
`HTML5` · `CSS3` · `CSS Grid` · `Flexbox` · `CSS Custom Properties` · `Google Fonts`

---

## Task 2 — Personal Portfolio

**File:** `RohitBhagat_Task2/` → [task-2-portfolio/](./task-2-portfolio/index.html)

### Description
A personal developer portfolio and digital résumé for **Rohit Bhagat** showcasing skills, projects, experience timeline, and contact information. Built with smooth scroll navigation and a cohesive emerald-cyan brand identity.

### Features Implemented
- ✅ **Hero / Profile section** — name, role title, SVG avatar with gradient ring, availability badge, stats row
- ✅ **About Me section** — 3 descriptive paragraphs covering background, skills focus, and interests
- ✅ **Skills section** — 3-category CSS Grid matrix (Frontend, Backend, DevOps) with 18 skill pills + proficiency labels
- ✅ **Projects section** — 4 project cards (CloudPulse, Synthetix AI, CanvasFlow, PayStream) with visual mock UI, tech tags, GitHub placeholder links
- ✅ **Experience timeline** — Oasis Infobyte Intern, Self-Learning, Student career entries
- ✅ **Contact section** — interactive form (Name, Email, Message) with client-side success feedback, email address, social profile links
- ✅ **Smooth scroll navigation** — `scroll-behavior: smooth` + underline micro-animations on all nav items
- ✅ **Consistent branding** — emerald-cyan-indigo gradient, Outfit + JetBrains Mono fonts throughout
- ✅ **Fully responsive** — collapses to single column at 1024px, mobile-optimised at 768px

### Tech Stack
`HTML5` · `CSS3` · `CSS Grid` · `Flexbox` · `Google Fonts` · `SVG Graphics` · `Smooth Scroll`

---

## Task 3 — Temperature Converter Website

**File:** `RohitBhagat_Task3/` → [task-3-temperature-converter/](./task-3-temperature-converter/index.html)

### Description
An interactive **ThermoPulse** temperature conversion tool with real-time input validation, simultaneous multi-unit output, absolute zero physical bounds detection, an animated thermometer visualizer, and clipboard copy functionality.

### Features Implemented
- ✅ **Numeric input field** — validates on each keystroke; rejects non-numeric input with a styled error message
- ✅ **Source unit selector** — pill-style radio buttons (Celsius °C / Fahrenheit °F / Kelvin K); triggers real-time conversion on change
- ✅ **Simultaneous auto-conversion** — 4 output cards showing Celsius, Fahrenheit, Kelvin, and Rankine all at once
- ✅ **Convert button** — triggers recalculation on click
- ✅ **Result display area** — 4 output cards with unit labels and copy-to-clipboard buttons
- ✅ **Absolute zero edge case** — detects values below −273.15°C / 0 K; animated red warning banner with physical explanation
- ✅ **Clean, centred UI** — two-column card layout, all inputs labelled, visually grouped
- ✅ **Bonus: Quick preset chips** — 5 physical presets (Absolute Zero, Freezing, Room Temp, Body Temp, Boiling)
- ✅ **Bonus: Animated thermometer** — SVG tube with dynamic mercury height and colour-shift (❄️ → 🌡️ → 🔥)
- ✅ **Bonus: Formula breakdown** — mathematical derivation shown below results for each conversion
- ✅ **Bonus: Clipboard API** — copy any result value with toast notification feedback

### Conversion Formulas
| Conversion | Formula |
|---|---|
| Celsius → Fahrenheit | `(°C × 9/5) + 32` |
| Fahrenheit → Celsius | `(°F − 32) × 5/9` |
| Celsius → Kelvin | `°C + 273.15` |
| Kelvin → Celsius | `K − 273.15` |
| Absolute Zero | `−273.15°C / −459.67°F / 0 K` |

### Tech Stack
`HTML5` · `CSS3` · `Vanilla JavaScript` · `Clipboard API` · `CSS Animations` · `Google Fonts`

---

## Tech Stack

All projects use **zero external libraries or frameworks** — built entirely with:

| Technology | Usage |
|---|---|
| HTML5 | Semantic document structure, SEO meta tags, ARIA accessibility |
| CSS3 | Flexbox layouts, CSS Grid, custom properties, animations, glassmorphism |
| Vanilla JavaScript | DOM manipulation, real-time validation, event listeners, Clipboard API |
| Google Fonts | Plus Jakarta Sans, Outfit, JetBrains Mono |
| SVG | Logo icons, avatar graphics, button arrow icons |

---

## How to Run Locally

### Option A — Open Directly (Recommended)
Simply open any `index.html` file directly in your browser:
```
NEW/index.html                              ← Master Hub
NEW/task-1-landing-page/index.html          ← Landing Page
NEW/task-2-portfolio/index.html             ← Portfolio
NEW/task-3-temperature-converter/index.html ← Temperature Converter
```

### Option B — Local Development Server
```bash
# Navigate to project root
cd /path/to/OIBSIP

# Python 3 (built-in)
python3 -m http.server 8080

# Then visit: http://localhost:8080/
```

---

## Folder Structure

```
OIBSIP/
├── README.md                              ← This documentation file
├── index.html                             ← Master Showcase Portal (hub)
├── hub-styles.css
│
├── task-1-landing-page/                   ← RohitBhagat_Task1
│   ├── index.html
│   └── styles.css
│
├── task-2-portfolio/                      ← RohitBhagat_Task2
│   ├── index.html
│   └── styles.css
│
└── task-3-temperature-converter/          ← RohitBhagat_Task3
    ├── index.html
    ├── styles.css
    └── script.js
```

---

## Evaluation Checklist

| Criteria | Status |
|---|---|
| ✅ Code quality and structure | Clean, semantic HTML5 + modular CSS with custom properties |
| ✅ Creativity and design | Dark-mode premium aesthetics, glassmorphism, micro-animations |
| ✅ Project completeness | All required features implemented + bonus features |
| ✅ Documentation | Full README with descriptions, formulas, and setup instructions |

---

*OIBSIP Frontend Web Development Internship — Level 1 Submission by Rohit Bhagat*
