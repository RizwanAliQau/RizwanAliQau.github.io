# Rizwan Ali Shah, Ph.D. — Academic Portfolio

Personal academic site built with [Astro](https://astro.build) and [Tailwind CSS](https://tailwindcss.com), live at **https://rizwanaliqau.github.io**.

## Features
- Editorial hero with a signature wordmark, name, profile links and a photo strip of featured projects
- Research themes linked to the papers and projects behind them
- Publication list with author highlighting, DOI, preprint and code links, and per-paper anchors (`#pub-J5`)
- Industrial projects and open-source research code with animated pipeline videos, experience, education, honours and skills
- Responsive layout with a mobile menu, light and dark themes
- SEO: canonical URL, Open Graph / Twitter card image, `schema.org/Person` JSON-LD, sitemap and robots.txt
- GitHub Actions deployment to GitHub Pages

## Local development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Updating content

All content lives in `src/data/`; components read from it.

| What to change | File |
|----------------|------|
| Profile, hero lines, links (Google Scholar, GitHub, LinkedIn), hero photo strip (`showcase`), citation metrics, research interests, themes and software | `src/data/site.ts` |
| Hero photos | `src/assets/hero/` (resized to AVIF/WebP at build time) |
| Publications (journal, under review, conference, in preparation) | `src/data/publications.ts` |
| Experience, industrial projects, education, honours | `src/data/experience.ts` |
| Technical skills | `src/data/skills.ts` |
| CV download | replace `public/Rizwan_Ali_Shah_CV.pdf` |
| Social share image | `public/og-image.png` (1200×630) |
| Flow videos (projects and code) | `public/videos/`, generated from `tools/flow-videos/` (see its README) |

Publication counts in the profile section are computed from `publications.ts`; citations and h-index are set by hand in `site.ts` (`metrics`).

## Deployment

1. Enable **GitHub Pages** → Source: **Deploy from a branch** → `gh-pages`
2. Push to `main`: `.github/workflows/deploy.yml` builds the site and publishes `dist/` to the `gh-pages` branch
