# KKE Cleaning Services

[**Open the live website →**](https://jonah0412.github.io/kke-cleaning-services/)

This repository contains the website source. The working website is published with GitHub Pages; the repository page displays these instructions and the source files.

## Website pages

- [Home](https://jonah0412.github.io/kke-cleaning-services/)
- [About](https://jonah0412.github.io/kke-cleaning-services/about/)
- [Services](https://jonah0412.github.io/kke-cleaning-services/services/)
- [Work](https://jonah0412.github.io/kke-cleaning-services/work/)
- [Contact](https://jonah0412.github.io/kke-cleaning-services/contact/)
- [Privacy notice](https://jonah0412.github.io/kke-cleaning-services/privacy/)

## Moving to a real domain

1. Run `python3 tools/build_site.py your-domain.com`.
2. In the hosting panel, turn on the free SSL certificate.
3. Upload the contents of `dist/site` (including the hidden `.htaccess`) to `public_html`, or upload `dist/site.zip` and extract it there.
4. Check the five pages, the privacy notice, a made-up address (should show the 404 page) and the quotation form.

Do not upload the repository itself: `.openai`, `server.js`, `tools` and this file are not part of the website.

## Publishing

GitHub Pages serves the static website from the root of the main branch. Changes to the HTML files and assets publish automatically after GitHub's Pages deployment completes.

Shared content is in assets/site.json. Rendering and interactions are in assets/app.js, and the design styles are in assets/styles.css and assets/hero-v6.css.

## Local preview

With Node.js installed, run:

```sh
node server.js
```

Then open http://127.0.0.1:4173/. No package installation is required for this static preview.
