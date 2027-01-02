# PoE2 skill crate

Open a loot crate, get a random Path of Exile 2 skill, build around it.

**Play it: [spinpoeskills.com](https://spinpoeskills.com)**

- 557 skills across every class and ascendancy
- "Damage skills only" filter, plus filters by gem tier
- No-repeats mode, and you can remove any skill from the crate
- Your settings and recent drops stay in your browser

If you enjoy it, you can [buy me a coffee](https://buymeacoffee.com/tamburino).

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
| `functions/api/event.js` | Anonymous event counter |
| `public/sounds/` | Crate opening and reveal sounds |

## Updating skills

Each skill is one line in one file under `public/skills/`:

- `weapons/`: gems for one class, by weapon or magic type
- `shared.js`: gems that two or more classes use
- `ascendancies.js`: skills each ascendancy grants
- `uniques.js`, `items.js`, `conquerors.js`, `kalguuran.js`: skills with no class

`damage` decides whether "Damage skills only" keeps the skill. After a change, run:

```sh
node scripts/write-skill-list.mjs
node scripts/check-skills.mjs
```

The first command copies the skill names into `index.html` so search engines can read them. The second checks for mistakes.

The `damage` values are set by hand, so some calls are debatable. Fixes are welcome.

## Event counter

The site counts crate opens, class choices, class rolls, filter use and skills removed by hand. `functions/api/event.js` writes them to Cloudflare Workers Analytics Engine. It stores the event, its value, the chosen class and whether the damage filter is on. It stores no IP address, cookie or visitor ID, and the page sends nothing from browsers that use Do Not Track or Global Privacy Control.

Setup: in the Pages project, go to Settings > Bindings, add an Analytics Engine binding named `EVENTS` with the dataset `skillcrate_events`, then redeploy. Without the binding, the function accepts events and stores nothing. The free plan allows 100,000 events a day and keeps them for three months.

To read the counts, create a Cloudflare API token with Account Analytics Read, then:

```sh
curl "https://api.cloudflare.com/client/v4/accounts/$ACCOUNT_ID/analytics_engine/sql" \
  -H "Authorization: Bearer $API_TOKEN" \
  -d "SELECT blob1 AS event, SUM(_sample_interval) AS total FROM skillcrate_events WHERE timestamp > NOW() - INTERVAL '7' DAY GROUP BY event ORDER BY total DESC"
```

Other useful queries:

```sql
-- Crates opened per day
SELECT toStartOfInterval(timestamp, INTERVAL '1' DAY) AS day, SUM(_sample_interval) AS opens
FROM skillcrate_events WHERE blob1 = 'open' GROUP BY day ORDER BY day

-- Most picked classes (random rolls are 'class-roll')
SELECT blob2 AS class, SUM(_sample_interval) AS picks
FROM skillcrate_events WHERE blob1 = 'class' GROUP BY class ORDER BY picks DESC LIMIT 10

-- Skills people remove most
SELECT blob2 AS skill, SUM(_sample_interval) AS removals
FROM skillcrate_events WHERE blob1 = 'remove' GROUP BY skill ORDER BY removals DESC LIMIT 20
```

Counts can run low, because some ad blockers stop the requests.

## Deploying

Cloudflare Pages publishes `public` on every push to `main`.

## Credits

Skill data from [poe2gems.com](https://poe2gems.com), game version 1.0.1. This is a fan project and isn't affiliated with or endorsed by Grinding Gear Games.
