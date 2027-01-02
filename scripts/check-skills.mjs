// Checks the skill files for mistakes. Run: node scripts/check-skills.mjs
import { readdirSync, readFileSync } from "node:fs";

const root = new URL("../public/", import.meta.url);
const load = async (p) => import(new URL(p, root));
const { default: classes } = await load("skills/classes.js");
const { default: renamed } = await load("skills/renamed.js");
const { TIERS } = await load("skills/tiers.js");

const bases = Object.keys(classes);
const ascendancies = Object.values(classes).flatMap((c) => c.ascendancies);
const problems = [];
const seen = new Map();
const files = readdirSync(new URL("skills/", root), { recursive: true })
  .map((f) => f.replaceAll("\\", "/"))
  .filter((f) => f.endsWith(".js") && !["classes.js", "renamed.js", "tiers.js"].includes(f));

const checkNames = (where, key, list, known) => {
  if (!Array.isArray(list) || !list.length) problems.push(`${where}: needs a "${key}" list`);
  else for (const n of list) if (!known.includes(n)) problems.push(`${where}: unknown name "${n}" in "${key}"`);
};

for (const f of files) {
  const { default: list } = await load("skills/" + f);
  for (const s of list) {
    const where = `${f}: ${s.name}`;
    const allowed = ["name", "tier", "damage"];
    if (!s.name || s.name !== s.name.trim()) problems.push(`${where}: missing name or extra spaces`);
    if (seen.has(s.name)) problems.push(`${where}: also in ${seen.get(s.name)}`);
    seen.set(s.name, f);
    if (typeof s.damage !== "boolean") problems.push(`${where}: "damage" must be true or false`);
    if ("tier" in s && !Object.hasOwn(TIERS, s.tier)) problems.push(`${where}: unknown tier "${s.tier}"`);
    if (f === "shared.js") {
      allowed.push("classes");
      checkNames(where, "classes", s.classes, bases);
      if (s.classes?.length === 1) problems.push(`${where}: one class only, so move it to that class's weapon file`);
    }
    if (f === "ascendancies.js") {
      allowed.push("from");
      checkNames(where, "from", s.from, ascendancies);
    }
    for (const k in s) if (!allowed.includes(k)) problems.push(`${where}: unexpected field "${k}"`);
  }
}

for (const b of bases)
  if (!files.includes(`weapons/${classes[b].gems}.js`)) problems.push(`classes.js: ${b} has no weapons/${classes[b].gems}.js`);
for (const [old, now] of Object.entries(renamed)) {
  if (!seen.has(now)) problems.push(`renamed.js: "${now}" is not a skill`);
  if (seen.has(old)) problems.push(`renamed.js: "${old}" is still a skill`);
}

if (!problems.length) {
  const { ALL } = await load("skills.js");
  const joined = new Set(ALL.map((s) => s.n));
  for (const [n, f] of seen) if (!joined.has(n)) problems.push(`${f}: ${n} is not loaded, so import the file in skills.js`);
  const readme = readFileSync(new URL("../README.md", root), "utf8");
  if (!readme.includes(`${ALL.length} skills`)) problems.push(`README.md: skill count should be ${ALL.length}`);
  const html = readFileSync(new URL("index.html", root), "utf8");
  if (!html.includes(`<div id="list"><p>${ALL.map((s) => s.n).join(", ")}</p></div>`))
    problems.push("index.html: skill names are out of date, so run node scripts/write-skill-list.mjs");
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`OK: ${seen.size} skills in ${files.length} files`);
