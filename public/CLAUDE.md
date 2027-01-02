# public/

Everything in this folder is published, including this file.

| File | Owns |
| --- | --- |
| `index.html` | Markup and page text |
| `style.css` | All styling |
| `app.js` | Crate animation, sound, filters, saved settings |
| `skills.js` | Joins the files in `skills/` for `app.js`. No skill data here |
| `skills/` | Skill data. Has its own `CLAUDE.md` |
| `404.html` | Page for unknown addresses. Without it, Cloudflare Pages serves the home page for every address |
| `robots.txt`, `sitemap.xml` | For search engines. Add any new page to the sitemap |
| `favicon.svg`, `favicon.png` | Site icon. Google results need the PNG, so keep them matching |
| `og.png` | 1200x630 preview image for shared links |
| `_headers` | Cloudflare Pages response headers, so updates reach visitors right away |

## Keep in mind

- The skill names inside `#list` in `index.html` are written by `node scripts/write-skill-list.mjs`. Don't edit them by hand.
- `app.js` finds elements by `id` and toggles classes such as `open`, `done` and `win`. Renaming one means updating the HTML, CSS and JS together.
- Theme changes belong in `style.css`, starting with the variables at the top. The look is dark stone, thin gold lines and ember light, with one gilded button. Tier colors are in `skills/tiers.js`, and the lock and particle colors are in `app.js`.
- Visitors' settings are saved under the `poe2wheel` key. Don't rename it or change its format without handling old saves.
- Keep keyboard focus, the `aria` attributes and the reduced-motion handling working.

## Check

There are no browser tests. Open a crate, switch class, turn on "Damage skills only", and remove a skill and put it back. Check a phone width too.
