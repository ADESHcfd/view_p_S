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

The production static site is generated in `dist/` using relative asset paths (`base: './'`), so it works on any static host or repository subpath.

## Host on GitHub Pages

1. Create a new repository on GitHub and push this project:

```bash
git init
git add .
git commit -m "Initial commit: CalculiX 3D CAE Viewport"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
git push -u origin main
```

2. In your GitHub repository, go to **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. The included `.github/workflows/deploy.yml` workflow will automatically build and publish your site to `https://<YOUR_USERNAME>.github.io/<YOUR_REPO>/`.
