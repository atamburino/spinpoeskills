# public/

Everything in this folder is published, including this file.

| File | Owns |
| --- | --- |
| `index.html` | Markup and page text |
| `style.css` | All styling |
| `app.js` | Crate animation, sound, filters, saved settings |
| `skills.js` | Joins the files in `skills/` for `app.js`. No skill data here |
| `skills/` | Skill data. Has its own `CLAUDE.md` |
| `_headers` | Cloudflare Pages response headers, so updates reach visitors right away |

## Keep in mind

- `app.js` finds elements by `id` and toggles classes such as `open`, `done` and `win`. Renaming one means updating the HTML, CSS and JS together.
- Theme changes belong in `style.css`, starting with the variables at the top. The look is dark stone, thin gold lines and ember light, with one gilded button. Tier colors are in `skills/tiers.js`, and the lock and particle colors are in `app.js`.
- Visitors' settings are saved under the `poe2wheel` key. Don't rename it or change its format without handling old saves.
- Keep keyboard focus, the `aria` attributes and the reduced-motion handling working.

## Check

There are no browser tests. Open a crate, switch class, turn on "Damage skills only", and remove a skill and put it back. Check a phone width too.
