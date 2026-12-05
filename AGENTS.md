# AGENTS Instructions

## Required maintenance rules

1. `AGENTS.md` must always contain the current implementation instructions.
2. `AGENTS.md` must be updated in the same change whenever features or file locations change.
3. Keep the **Feature Map** below current, including feature name and file path(s).
4. Features should be separated by responsibility; avoid keeping everything in `src/pages/index.astro`.
5. Each separated feature should have its own style file; shared styling should be moved to a global/master style file.

## Feature map (current implementation)

| Feature | Responsibility | Main file(s) | Style location |
|---|---|---|---|
| Home route (`/`) shell | Document metadata, page assembly, skip link, script injection, fixed under-header content scroller, in-page game shell mount, game loading overlay mount, in-shell game status/error message mount | `src/pages/index.astro` | Imported stylesheet chain: `src/styles/base.css`, `src/styles/home/cursor.css`, `src/styles/home/connect-and-header.css`, `src/styles/home/mobile-fixes.css`, `src/styles/home/hero-logo-gallery.css`, `src/styles/home/harbour-fade.css`, `src/styles/home/hero-content-layout.css`, `src/styles/home/gallery-static.css`, `src/styles/home/game-mode.css` |
| Cursor interactions | Custom default/hover/pressed cursor icons across interactive controls | `src/styles/home/cursor.css`, `public/32_default.png`, `public/32_hover.png`, `public/32_select.png`, `public/64_default.png`, `public/64_hover.png`, `public/64_select.png` | `src/styles/home/cursor.css` |
| Header and navigation | Back-to-top brand link, game back button mount, mobile menu toggle mount, game mode state toggles | `src/components/home/Header.astro`, `src/scripts/home/navigation.js`, `src/pages/index.astro` | `src/styles/base.css` + `src/styles/home/connect-and-header.css` + `src/styles/home/mobile-fixes.css` + `src/styles/home/game-mode.css` |
| Hero section | Hero art/shade, title/logo, tagline, CTA buttons (`Play Now` game mode, `#about`) | `src/components/home/HeroSection.astro`, `src/pages/index.astro` | `src/styles/base.css` + `src/styles/home/mobile-fixes.css` + `src/styles/home/hero-logo-gallery.css` + `src/styles/home/harbour-fade.css` + `src/styles/home/hero-content-layout.css` |
| Connect section | Contact email and social platform links (`#follow`) | `src/components/home/ConnectSection.astro`, `src/pages/index.astro` | `src/styles/home/connect-and-header.css` + `src/styles/home/mobile-fixes.css` |
| Closing CTA section | Final “Ready to stir up a little trouble?” block and Play button | `src/components/home/ClosingSection.astro`, `src/pages/index.astro` | `src/styles/base.css` + `src/styles/home/connect-and-header.css` |
| Embedded game host (`/Game/index.html`) | Unity canvas bootstrapping, iframe-ready and load-error postMessage to parent host, inline startup error banner, responsive canvas sizing | `public/Game/index.html` | Inline `<style>` in `public/Game/index.html` |
| Production static asset server | Serves built `dist` output with explicit Brotli `Content-Encoding` and Unity MIME headers for `/Game/Build/*.br` assets on deployment | `server.mjs`, `package.json` (`start` script) | N/A |
| Injected content app (`watt-night-gallery`) | Mounts the shadow-DOM gallery host and resolves in-script `watt-asset:` image sources | `src/scripts/home/gallery-app.js` (injected by `src/pages/index.astro`) | Shadow-DOM `<style>` string embedded in `src/scripts/home/gallery-app.js` |
| Gallery + lightbox behavior | Slide state, thumbnail selection, lightbox open/close, keyboard navigation | `src/scripts/home/gallery-app.js` (injected by `src/pages/index.astro`) | Uses shadow-DOM styles embedded in `src/scripts/home/gallery-app.js` |
| Home UI behavior scripts | Mobile nav open/close, hash-link scrolling, header scrolled state from content scroller, in-page game iframe toggle/lazy-load, game-ready loading overlay state via iframe postMessage, game load timeout fallback and in-shell error message state, runtime iframe canvas sizing enforcement | `src/scripts/home/navigation.js` (injected by `src/pages/index.astro`) | `src/styles/home/game-mode.css` |

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
