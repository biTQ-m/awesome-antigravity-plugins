# Awesome Antigravity Plugins directory

The directory opens with a search box, the number of community and Marketplace entries, and the first page of results. The web panorama frames search between the observatory and rocket on desktop. On narrow screens the landscape sits below the search field. The README uses `assets/banner.svg`.

## Local preview

Run these commands from the repository root with Python 3.12. The build uses the standard library.

```sh
python3 scripts/validate.py
python3 scripts/build_site.py
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [English](http://127.0.0.1:8000/) or [简体中文](http://127.0.0.1:8000/zh/). Rebuild after editing the sources. GitHub Pages publishes `dist/` on pushes to `main`.

## Project map

| To change | Edit |
| --- | --- |
| Categories, subcategories, entries, order, trust labels and descriptions | `README.md` and `README_CN.md` in matching positions |
| Supported Markdown formats and plugin types | `scripts/catalog.py` |
| Entry checks, table of contents and language parity | `scripts/validate.py` |
| Category keys and icons, cards, featured entries, metadata and output paths | `scripts/build_site.py` |
| Historical heading links and numeric plugin IDs | `scripts/legacy_links.json` |
| Page layout, bilingual text and guides | `site/index.html` |
| Spacing, colors, responsive layouts | `site/directory.css` |
| Search, filters, paging, bookmarks and dialogs | `site/directory.js` |
| Web panorama, plugin illustrations, navigation icons and logo | `site/sky.webp`, `site/plugins.png`, `site/icons.svg`, `site/favicon.svg` |

Each plugin appears once, under its primary task. A `##` heading supplies the category name and a `###` heading supplies the subcategory. The site takes both labels from each README and derives the shared `group` key from the English subheading by collapsing repeated hyphens in its GitHub slug.

For a new category, add both section headings and their table links, map the English heading in `CATEGORIES`, and update the submission form in `.github/ISSUE_TEMPLATE/submit-plugin.yml`. Keep the category key stable so saved search URLs keep working. The order of `items` in `scripts/legacy_links.json` preserves old `#item-N` links. New entries get stable IDs from their repository URL or Marketplace ID.

## Interaction and layout

- The static HTML cycles through the categories one entry at a time so the first page covers every category. Selecting a category reveals its entries in README order. JavaScript adds 24-item pages, a grid or list view, and full descriptions in a dialog. On smaller screens the category sidebar becomes a menu.
- The template uses `{{English|简体中文}}` for paired labels and `$name` for values from the builder. Plugin data is escaped before insertion.
- Search matches all space-separated words across both languages. Both pages classify plugin types from the English entry. The `q`, `category`, `group`, `source`, `type`, `tier`, `page` and `view` parameters travel with the language link.
- The source filter selects community or Marketplace entries within any task. Category and subcategory counts reflect search, source, type and trust filters.
- Bookmarks use the repository URL or Marketplace ID and stay in the current browser. A link to the saved view opens the recipient's own bookmarks.
- `⌘K`, `Ctrl+K` and `/` focus search. `Esc` closes the active dialog. Each trust label opens the same permissions guide. Flagged entries carry a warning and omit the copy action.
- The palette uses a pale background `#f7f9fc`, navy text `#131f36` and blue accents `#2856d9`. Trust labels pair color with text. The `ART` patterns in the builder map English names, tags and descriptions to 16-pixel illustrations in `plugins.png`. The `--tile` values in the stylesheet index this strip from zero.

## Before publishing

Check the initial view, a multi-word search, combined type and trust filters, a language switch, the empty state, a bookmarked item, and a Marketplace ID on narrow and wide screens. The pull request workflow validates both Markdown catalogs and builds both pages. `SITE_URL` and `GOOGLE_SITE_VERIFICATION` configure the public URLs and verification metadata.
