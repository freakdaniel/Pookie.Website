# Pookie.Website

Multilingual product site for [Pookie](https://github.com/freakdaniel/Pookie). Built with React, TypeScript, Tailwind CSS and Vite.

## Development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open the [local site](http://localhost:5173/). Auto uses the primary browser language and falls back to English. Choose a language from the flag menu or link directly using [a language code](http://localhost:5173/?lang=ru). Selecting Auto removes the override. The six silent demonstrations live at [#features](http://localhost:5173/#features).

Each wheel gesture, trackpad scroll or swipe moves at most one scene in either direction. Scroll past the first or last scene to leave the tour. Each demonstration loops independently while visible. Select a tab to jump to a scene. With a tab focused, use Left, Right, Home or End. Reduced motion shows a static illustration of each feature.

```sh
npm run build
npm run preview
```

The build type-checks the project and generates a static site in `dist/`. Use an HTTP server to preview the ES modules. No .NET runtime, WebAssembly toolchain or WebGL support is required.

## Project structure

- `src/App.tsx` contains navigation, the introduction and footer.
- `src/LanguageMenu.tsx` and `src/site.ts` handle language selection. Edit translations in `src/locales/`.
- `src/Showcase.tsx` and `src/useTourScroll.ts` select the active scene from the scroll position. CSS transitions blend the scenes. Edit the order, icons and colors in `src/scenes.ts`.
- `src/Film.tsx` controls independent playback. `src/SearchDemo.tsx` types the query and switches the search indicator. `src/LibraryDemo.tsx` renders the likes and history shortcuts. `src/film.css` defines scene and artwork animations.
- `src/styles.css` defines the Tailwind theme and shared control styles.
- `src/Downloads.tsx` and `scripts/check-release.mjs` share the package list in `src/packages.json`.

## GitHub Pages

Select **GitHub Actions** in **Settings → Pages → Build and deployment**. Push to `main` or run **Deploy Pookie website** manually. The workflow also runs daily at 06:21 UTC. It validates the latest stable release against the expected filenames and publishes `dist/` with relative asset paths.

Local builds default to Pookie 0.0.2. Override the version with `VITE_POOKIE_VERSION=0.0.2 npm run build`. To check a GitHub release JSON file, use `npm run check:release -- path/to/release.json`.

## Assets

The screenshots, logo, icons and Google Sans font come from [Pookie](https://github.com/freakdaniel/Pookie/tree/85efa461). Google Sans is subset to Latin and Cyrillic. The cover projection follows [Pookie's MixCarousel](https://github.com/freakdaniel/Pookie/blob/85efa461/src/Pookie.App/Views/Controls/Home/MixCarousel.cs). The demonstration data is fictional.

[Icons8 3D Stickle](https://icons8.com/icons/3d-stickle) sources are recorded in [icons8.json](icons8.json). See [asset credits](public/licenses/credits.txt), [cover artwork](docs/cover-art.md) and the [site license](LICENSE).
