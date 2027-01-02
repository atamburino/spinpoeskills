# PoE2 skill crate

Static site that opens a loot crate and gives a random Path of Exile 2 skill. Plain HTML, CSS and JavaScript, with no build step and no dependencies, plus one small Cloudflare Pages Function. Live at spinpoeskills.com.

## Where to go

| Task | Go to |
| --- | --- |
| Page, styles, crate behavior | `public/` |
| Add, change or remove skills | `public/skills/` |
| Anonymous event counter | `functions/` |
| Sound files | `public/sounds/` |
| Copy skill names into the page | `node scripts/write-skill-list.mjs` |
| Check the skill data for mistakes | `node scripts/check-skills.mjs` |
| Who must approve changes | `.github/` |
| What the project is, how to run and deploy it | `README.md` |
| What to work on next | `todos.md` (local only, may not exist) |

Folders with their own rules have a `CLAUDE.md`. Read it before editing there.

## Rules everywhere

- Pushing to `main` publishes the live site. Commit or push only when asked.
- Don't add a framework, a build step or a package without asking.
- Keep each change to what was asked. Mention other problems instead of fixing them.
- Everything here is public. Never commit keys, tokens or personal details.
- If a change makes a `CLAUDE.md` or `README.md` wrong, fix it in the same change.

## Run it

`npx browser-sync@3 start --server public --files "public/**/*" --listen localhost --no-ghost-mode`
