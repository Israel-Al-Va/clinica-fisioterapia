# Revive & Co. Physical Therapy Website

Static website for a local physical therapy clinic. The project is organized for simple static hosting deploys such as Netlify, Vercel, GitHub Pages, Cloudflare Pages, or any standard web server.

## Project Structure

```text
.
|-- index.html              # Production entry point for deploy
|-- index_fisio.html        # Working/original entry kept for compatibility
|-- assets/
|   |-- css/
|   |   |-- fonts.css       # Local font stylesheet
|   |   `-- styles.css      # Site styles
|   |-- fonts/              # Local .woff2 font files
|   |-- js/
|   |   `-- main.js         # Site interactions and animation logic
|   `-- media/
|       |-- about_01.png
|       |-- hero_imagem_01.mp4
|       |-- mobile-nav-bg.avif
|       `-- hero-frames/    # Hero image sequence frames
`-- references/             # Design-system and inspiration/reference files
```

## Deploy

Use the repository root as the publish directory. The deploy entry file is `index.html`.

For a quick local check:

```bash
python -m http.server 8080
```

Then open:

```text
http://localhost:8080/
```

## Notes

- `index.html` and `index_fisio.html` currently contain the same production markup so either can be opened directly.
- Production assets live only under `assets/`.
- Reference projects and the design system were moved to `references/` so they do not mix with deploy assets.
