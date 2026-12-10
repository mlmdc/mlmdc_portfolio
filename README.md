# Maël Madec's Portfolio

Bilingual engineering portfolio, published with GitHub Pages:

- English (reference version): https://mlmdc.github.io/mlmdc_portfolio/
- French: https://mlmdc.github.io/mlmdc_portfolio/fr/

## How the site is built

GitHub Pages builds the site with Jekyll on every push to `main`; no build step or tooling is needed to publish.

| Path | Role |
|---|---|
| `_data/en.yml` | All English content (reference version) |
| `_data/fr.yml` | All French content, same structure and order as `en.yml` |
| `_layouts/portfolio.html` | Page template shared by both languages, including SEO and link-preview tags |
| `index.html`, `fr/index.html` | The two pages (front matter only: layout + language) |
| `assets/css/site.css`, `assets/js/site.js` | Styles and interactive behaviour |
| `assets/og/` | Link-preview images (1200×630) for each language |
| `sitemap.xml` | Sitemap listing both pages and their language alternates |
| `_config.yml` | Site URL, author links, analytics, Search Console code |

## Editing content

1. Edit the text in `_data/en.yml`, then make the same change in `_data/fr.yml`.
2. Keep both files in the same order: same projects, sections and figures. Image paths and links are repeated in both files.
3. Fields named `html` (and project summaries) accept HTML; other fields are plain text.

## Language selection

Readers are sent to the French page when their browser language is French or when they are in a French-speaking country (browser region or time zone); everyone else gets English. Clicking a flag is remembered and always wins. Links with `?lang=en` or `?lang=fr` keep working, and search-engine crawlers are never redirected.

## Previewing locally (optional)

```sh
bundle install
bundle exec jekyll serve
```

Then open http://localhost:4000/mlmdc_portfolio/.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
