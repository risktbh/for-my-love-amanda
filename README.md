# A Letter for You

An interactive web letter and photo gallery built with React, TypeScript, and Vite.

## What is included

- Startup screen (`src/startup-loader.tsx`): waits for fonts and assets to load, then shows an entry button that dodges mouse hover three times before opening (keyboard activation skips the dodge).
- Envelope and letter (`src/main.tsx`, `src/letter.ts`): opens a letter dialog from a sealed envelope with looping background music and floating backdrop icons.
- Memories gallery (`src/memories.tsx`, `src/infinite-menu.tsx`): renders photos from `src/assets/` on an interactive WebGL 2 spherical menu with a full-screen viewer, arrow-key navigation, and separate background music.

## Local development

Prerequisites: Node.js and npm.

```bash
npm install
npm run dev
```

Build for production (`dist/`):

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Customizing content

- Letter text: edit `greeting`, `paragraphs`, and `signature` in `src/letter.ts`.
- Photos: place images in `src/assets/` with filenames matching `[0-9]*` or `WhatsApp Image *` and extensions `.jpg`, `.jpeg`, `.png`, or `.webp`.
- Music: replace `src/letter-bg-music.mp3` and `src/our-memories-bg-music.mp3`.

## Project layout

```text
index.html
package.json
vite.config.ts
src/
  assets/
  infinite-menu.tsx
  letter-bg-music.mp3
  letter.ts
  main.tsx
  memories.css
  memories.tsx
  our-memories-bg-music.mp3
  startup-loader.css
  startup-loader.tsx
  styles.css
```

## Deployment

This project builds to static files in `dist/` using `tsc --noEmit && vite build`, so it can be deployed directly on Vercel with the default Vite preset (`Build Command: npm run build`, `Output Directory: dist`).
