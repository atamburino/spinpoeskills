# PoE2 skill crate

Open a loot crate, get a random Path of Exile 2 skill, build around it.

**Play it: [spinpoeskills.com](https://spinpoeskills.com)**

- 557 skills across every class and ascendancy
- "Damage skills only" filter, plus filters by gem tier
- No-repeats mode, and you can remove any skill from the crate
- Your settings and recent drops stay in your browser

## Run it locally

No build step and no dependencies. Serve the `public` folder:

```sh
npx serve public
```

Opening `index.html` straight from disk won't work, because the page uses JavaScript modules.

## Where things are

| File | What it holds |
| --- | --- |
| `public/skills/` | Skill data, split the way poe2gems.com groups it |
| `public/skills.js` | Joins the skill files for the app |
| `public/app.js` | Crate animation, sound and filters |
| `public/style.css` | Styles |
| `public/sounds/` | Crate opening and reveal sounds |

## Updating skills

Each skill is one line in one file under `public/skills/`:

- `weapons/`: gems for one class, by weapon or magic type
- `shared.js`: gems that two or more classes use
- `ascendancies.js`: skills each ascendancy grants
- `uniques.js`, `items.js`, `conquerors.js`, `kalguuran.js`: skills with no class

`damage` decides whether "Damage skills only" keeps the skill. After a change, run:

```sh
node scripts/check-skills.mjs
```

The `damage` values are set by hand, so some calls are debatable. Fixes are welcome.

## Deploying

Cloudflare Pages publishes `public` on every push to `main`.

## Credits

Skill data from [poe2gems.com](https://poe2gems.com), game version 1.0.1. This is a fan project and isn't affiliated with or endorsed by Grinding Gear Games.
