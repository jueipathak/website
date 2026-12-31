# Juei Pathak, portfolio site

Personal portfolio and story collection for Juei Pathak, 2D concept artist, served at <https://juei.co.in>.

It is a plain static site: HTML, one stylesheet per page, and small vanilla JavaScript files. There is no build step, no package manager and no third-party code or fonts. Every file is served from this repository.

## Features

- Responsive, mobile-first layout. A sidebar on desktop, a sticky bar with a menu on phones.
- Readable typography: Atkinson Hyperlegible, a typeface designed for legibility, self-hosted.
- Portfolio with category filters and a keyboard-friendly image viewer.
- Stories page with a 3D flipbook reader. Two-page spreads with a CSS page turn on desktop and tablet, one page at a time on phones. Pages load only when needed. Supports arrow keys, swipe, and clicks on the page edges.
- Accessible: semantic HTML, skip link, visible focus, labelled controls, `aria-live` page counter, and reduced-motion support.
- Light to load: no JavaScript libraries, no icon font, no analytics, and no embedded maps.
- Content-Security-Policy meta tag that only allows same-origin scripts, styles, fonts and images.

## Structure

```
index.html            Home: hero, about, skills, resume, portfolio, contact
stories.html          Stories shelf and 3D flipbook reader
404.html              Not-found page
assets/css/main.css   Site styles
assets/css/stories.css  Shelf and flipbook styles (loaded only on stories.html)
assets/js/main.js     Menu, active section, portfolio filter and lightbox
assets/js/flipbook.js 3D flipbook reader (loaded only on stories.html)
assets/fonts/         Self-hosted Atkinson Hyperlegible (SIL Open Font License)
assets/img/           Profile, hero, favicon and the resume PDF
assets/img/portfolio/ Portfolio artwork (WebP)
assets/books/         Story pages (WebP), one folder per book
tools/                Image and page conversion scripts
CNAME                 Custom domain for GitHub Pages
```

## Run it locally

Browsers block some features (such as loading modules from `file://`), so serve the folder:

```powershell
cd "C:\path\to\iPortfolio"
python -m http.server 8000
```

Then open <http://127.0.0.1:8000/>.

## Deploy on GitHub Pages

1. Push this branch to `main` in the `jueipathak/website` repository.
2. In the repository, go to **Settings → Pages**. Set the source to **Deploy from a branch**, branch `main`, folder `/ (root)`.
3. Keep `CNAME` (`juei.co.in`) in place and check the custom domain in the Pages settings. Enable **Enforce HTTPS**.

## Adding or changing stories

Keep the source PDFs outside the repository (they are large). Then:

```powershell
python -I tools/render_books.py "C:\path\to\pdf-folder" assets/books 760 78 your-slug
python -I tools/make_covers.py .
```

Add a `<button class="book-card">` to `stories.html` with `data-slug`, `data-title`, `data-pages` (page count) and `data-ratio` (page width ÷ height, for example `0.705`). Copy the existing entries as a template.

## Updating portfolio images

Put the image in `assets/img/portfolio/<category>/`, run `python -I tools/optimize_images.py .`, then add a `<li><figure data-cat="…">` entry to the gallery in `index.html`.

## Notes

- GitHub Pages cannot set HTTP headers, so the Content-Security-Policy is delivered as a `<meta>` tag. The `frame-ancestors` directive is not supported in a meta tag.
- The contact section has no form. This avoids a server, third-party form services and spam.
- Template credit (iPortfolio by BootstrapMade) is kept in the footer, as the template licence asks for it on the free version.
