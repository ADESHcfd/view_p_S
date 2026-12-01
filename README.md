# Salty Viewport

A workstation-native 3D Finite Element pre- and post-processing viewport built with React, TypeScript, Tailwind CSS, and Three.js (WebGL2).

## Run Locally

```bash
npm install
npm run dev
```

## Build Static Bundle

```bash
npm run build
```

The production static site is generated in `dist/` using relative asset paths (`base: './'`).

---

## Hosting From Your GitHub Repo (After Pushing via AI Studio)

> **Note:** AI Studio's "Save to GitHub" integration cannot push files inside `.github/workflows/` due to GitHub OAuth `workflow` permission restrictions, so no workflow file is bundled in the repo. Push your code through AI Studio first, then pick either hosting option below:

### Option A: Host on Vercel / Netlify / Cloudflare Pages (Recommended — Zero Setup)
1. Push your project to GitHub using AI Studio's **Save to GitHub** button.
2. Go to [vercel.com](https://vercel.com) or [netlify.com](https://netlify.com) and sign in with GitHub.
3. Import your repository:
   - **Build command:** `npm run build`
   - **Output directory:** `dist`
4. Click **Deploy** — your site builds and goes live in ~30 seconds.

### Option B: Host on GitHub Pages
1. Push your project to GitHub using AI Studio's **Save to GitHub** button.
2. Open your repository on GitHub and go to **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Click **create your own** (or go to **Actions → New workflow → set up a workflow yourself**), name it `deploy.yml`, and paste:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: ["main", "master"]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
      - run: npm install --legacy-peer-deps
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist
  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

5. Click **Commit changes...** in GitHub's web editor. Your site will automatically build on Node 22 and publish to `https://<YOUR_USERNAME>.github.io/<YOUR_REPO>/`.
