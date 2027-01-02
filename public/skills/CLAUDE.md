# skills/

Every skill is on exactly one line, in exactly one file. `../skills.js` joins them.

| File | Holds |
| --- | --- |
| `weapons/*.js` | Gems only one class uses, one file per poe2gems.com weapon or magic page |
| `shared.js` | Gems two or more classes use, with a `classes` list |
| `ascendancies.js` | Skills an ascendancy grants, with a `from` list |
| `uniques.js`, `items.js`, `conquerors.js`, `kalguuran.js` | Skills that belong to no class |
| `classes.js`, `tiers.js`, `renamed.js` | Classes and ascendancies, tier colors, old names |

A skill on several poe2gems.com pages goes in the first match: shared or weapon, ascendancies, conquerors, kalguuran, uniques, items.

## Updating

- **Add:** one line, sorted by tier and then name. Leave out `tier` if it has none. `damage` is false for buffs, curses, marks, warcries, banners and trigger gems.
- **Change tier:** edit `tier` and move the line to match.
- **Second class gains it:** move the line to `shared.js`.
- **Rename:** edit the name, then map old to new in `renamed.js`.
- **New class:** add `weapons/<type>.js`, import it in `../skills.js` and add it to `WEAPONS` there, then add the class to `classes.js`.

Don't guess a tier, a class or whether a skill deals damage. Check poe2gems.com or ask.

Always finish with `node scripts/write-skill-list.mjs`, then `node scripts/check-skills.mjs`, from the repo root. Update the skill count in `README.md`, and the game version in `README.md` and `public/index.html`.
