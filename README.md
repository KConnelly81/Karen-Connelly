# Karen Connelly — Personal Brand Site

A single-page personal brand website for Karen Connelly. Static HTML/CSS,
no build step, no framework — deploys as-is to GitHub Pages, Netlify, or
Vercel.

## Structure

```
.
├── index.html      # all page content, in section order (nav → footer)
├── styles.css       # all styling
├── assets/          # images (placeholders included, see below)
└── README.md
```

Fonts (Libre Franklin for body/UI, Fraunces for headings/quotes) are loaded
from Google Fonts via `<link>` tags in `index.html` — no local font files
needed.

## Content to customize before publishing

This scaffold ships with **placeholder content** in a few places, since the
real copy wasn't available when the site was generated. Search `index.html`
for these and replace them:

- **Headshot photo** — replace `assets/headshot-placeholder.svg` with a real
  photo (e.g. `assets/headshot.jpg`) and update the `<img src>` in the Hero
  section.
- **Award image** — replace `assets/award-placeholder.svg` similarly in the
  References section, and fill in the real award title/description.
- **LinkedIn URL** — currently set to `https://www.linkedin.com/in/karen-connelly/`
  as a placeholder guess; update both CTA buttons (Hero and Contact) with the
  correct profile URL.
- **Testimonials** — the two quotes in the References section are sample
  copy; replace with real testimonials and update `[Reference Name]` /
  `[Title, Organisation]`.
- **Career Highlights stats** — the six numbers are illustrative
  placeholders; swap in real figures.
- **Bio, dates, and role bullets** — the About and Experience sections
  contain reasonable draft copy based on the requested structure (ACHW
  Senior Product Manager, ACHW Admissions Manager, Oceana Day Spa Founder);
  confirm dates and specifics with Karen before publishing.
- **Footer** — `[City, State]` and `[Phone number]` need real values.
- Contact email is set to `kconnelly22@hotmail.com`.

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
