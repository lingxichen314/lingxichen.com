# lingxichen.com

Personal portfolio website for Lingxi Chen, featuring academic milestones, competitive club soccer, music and classical Latin, student leadership, and updates.

**Live site:** https://lingxichen314.github.io/lingxichen.com/

## Overview

This is a static, single-page site built with HTML, Tailwind CSS (via CDN), and vanilla JavaScript.

### Sections

- **About** — Introduction and profile overview
- **Math** — Competition math timeline, independent reading, and study materials
- **Physics** — Coursework, competitions, textbooks, and reading list
- **Natural Sciences** — Chemistry Olympiad prep, Honors Biology, and National Science Bowl
- **Soccer** — Club soccer timeline and links to Veo highlights and SportsRecruits
- **Music & Latin** — Piano competition highlights, singing & winds, and National Latin Exam awards
- **Activities** — Student leadership roles and clubs
- **Blog** — Placeholder for upcoming notes and updates
- **Contact** — Email contact link

## Project Structure

```text
.
├── .github/workflows/pages.yml   # GitHub Pages deployment workflow
├── index.html                    # Main portfolio page
├── assets/                       # Profile and section images referenced by index.html
└── README.md
```

## Local Preview

Open `index.html` directly in a browser, or serve the directory locally:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deployment

This site is automatically deployed to GitHub Pages via GitHub Actions (`.github/workflows/pages.yml`) on every push to `main`, and can also be triggered manually from the Actions tab.
