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
| Home route (`/`) shell | Document metadata, page assembly, skip link, script injection | `src/pages/index.astro` | Imported stylesheet chain: `src/styles/base.css`, `src/styles/home/connect-and-header.css`, `src/styles/home/mobile-fixes.css`, `src/styles/home/hero-logo-gallery.css`, `src/styles/home/harbour-fade.css`, `src/styles/home/hero-content-layout.css` |
| Header and navigation | Back-to-top brand link, section nav (`#about`, `#gallery`, `#follow`), mobile menu toggle mount | `src/components/home/Header.astro`, `src/scripts/home/navigation.js`, `src/pages/index.astro` | `src/styles/base.css` + `src/styles/home/connect-and-header.css` + `src/styles/home/mobile-fixes.css` |
| Hero section | Hero art/shade, title/logo, tagline, CTA buttons (`/play/`, `#about`) | `src/components/home/HeroSection.astro`, `src/pages/index.astro` | `src/styles/base.css` + `src/styles/home/mobile-fixes.css` + `src/styles/home/hero-logo-gallery.css` + `src/styles/home/harbour-fade.css` + `src/styles/home/hero-content-layout.css` |
| Connect section | Contact email and social platform links (`#follow`) | `src/components/home/ConnectSection.astro`, `src/pages/index.astro` | `src/styles/home/connect-and-header.css` + `src/styles/home/mobile-fixes.css` |
| Closing CTA section | Final “Ready to stir up a little trouble?” block and Play button | `src/components/home/ClosingSection.astro`, `src/pages/index.astro` | `src/styles/base.css` + `src/styles/home/connect-and-header.css` |
| Injected content app (`watt-night-gallery`) | Mounts the shadow-DOM gallery host and resolves in-script `watt-asset:` image sources | `src/scripts/home/gallery-app.js` (injected by `src/pages/index.astro`) | Shadow-DOM `<style>` string embedded in `src/scripts/home/gallery-app.js` |
| Gallery + lightbox behavior | Slide state, thumbnail selection, lightbox open/close, keyboard navigation | `src/scripts/home/gallery-app.js` (injected by `src/pages/index.astro`) | Uses shadow-DOM styles embedded in `src/scripts/home/gallery-app.js` |
| Home UI behavior scripts | Mobile nav open/close, active nav sync, header scrolled state | `src/scripts/home/navigation.js` (injected by `src/pages/index.astro`) | N/A |
| Play route (`/play/`) | Full-screen game iframe host (`/Game/index.html`) | `src/pages/play.astro` | `src/styles/play.css` (imported by `src/pages/play.astro`) |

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
