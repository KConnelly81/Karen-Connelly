# Karen Connelly — Personal Brand Site

A single-page personal brand website for Karen Connelly. Static HTML/CSS,
no build step, no framework — deploys as-is to GitHub Pages, Netlify, or
Vercel.

## Structure

```
.
├── index.html      # all page content, in section order (nav → footer)
├── styles.css       # all styling
├── assets/          # headshot.jpg, award-photo.jpg
└── README.md
```

Fonts (Libre Franklin for body/UI, Fraunces for headings/quotes) are loaded
from Google Fonts via `<link>` tags in `index.html` — no local font files
needed.

## Content

Content is sourced from Karen's CV, STAR achievement bank, LinkedIn
recommendations and a written reference letter. To update anything (new
role, new testimonial, new stats), edit the relevant section directly in
`index.html` — each section is commented with its number/name matching the
structure below:

1. Nav
2. Hero (headshot: `assets/headshot.jpg`)
3. About
4. Career Highlights (stat grid)
5. Sales & Commercial Performance
6. Core Capabilities
7. Experience (timeline)
8. References (testimonials + `assets/award-photo.jpg`)
9. Contact CTA
10. Footer

Contact email: `KConnelly.qld@outlook.com`. LinkedIn:
`https://www.linkedin.com/in/karenconnellygoldcoast/`.

## Deploying to GitHub Pages

1. Push this repo to GitHub (if not already there).
2. In the repo, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to `Deploy from a branch`.
4. Choose the branch (e.g. `main`) and folder `/ (root)`, then **Save**.
5. GitHub will publish the site at `https://<username>.github.io/<repo-name>/`
   within a minute or two.

No build step is required since this is plain HTML/CSS.

## Deploying to Netlify

1. In Netlify, choose **Add new site → Import an existing project**.
2. Connect this GitHub repo.
3. Leave **Build command** empty and set **Publish directory** to `/`
   (the repo root).
4. Deploy — Netlify will serve `index.html` directly.

## Deploying to Vercel

1. In Vercel, choose **Add New… → Project** and import this repo.
2. Framework preset: **Other** (no framework).
3. Leave build command empty, output directory as `/` (root).
4. Deploy.

## Local preview

No dependencies needed — just open `index.html` directly in a browser, or
serve it locally:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```
