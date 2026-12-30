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
| `public/skills.js` | Skill list, class pools and the damage filter |
| `public/app.js` | Crate animation, sound and filters |
| `public/style.css` | Styles |
| `public/sounds/` | Crate opening and reveal sounds |

## Updating skills

Everything is in `public/skills.js`:

- `RAW`: every skill, grouped by gem tier
- `GEMS`: the gem pool for each base class
- `ASC`: skills each ascendancy grants
- `UTIL`: tiered gems that "Damage skills only" leaves out
- `HITS`: untiered skills that "Damage skills only" keeps

The damage lists are hand-sorted, so some calls are debatable. Fixes are welcome.

## Deploying

Cloudflare Pages publishes `public` on every push to `main`.

## Credits

Skill data from [poe2gems.com](https://poe2gems.com), game version 1.0.1. This is a fan project and isn't affiliated with or endorsed by Grinding Gear Games.
