// Joins the files in skills/ into the lists app.js uses. Edit skills there, not here.
import classes from "./skills/classes.js";
import renamed from "./skills/renamed.js";
import { TIERS, OTHER } from "./skills/tiers.js";

import bow from "./skills/weapons/bow.js";
import crossbow from "./skills/weapons/crossbow.js";
import dagger from "./skills/weapons/dagger.js";
import elemental from "./skills/weapons/elemental.js";
import mace from "./skills/weapons/mace.js";
import occult from "./skills/weapons/occult.js";
import primal from "./skills/weapons/primal.js";
import quarterstaff from "./skills/weapons/quarterstaff.js";
import spear from "./skills/weapons/spear.js";
import sword from "./skills/weapons/sword.js";

import shared from "./skills/shared.js";
import ascendancies from "./skills/ascendancies.js";
import conquerors from "./skills/conquerors.js";
import items from "./skills/items.js";
import kalguuran from "./skills/kalguuran.js";
import uniques from "./skills/uniques.js";

const WEAPONS = { bow, crossbow, dagger, elemental, mace, occult, primal, quarterstaff, spear, sword };
const SKILLS = [
  ...Object.values(WEAPONS).flat(),
  ...shared,
  ...ascendancies,
  ...conquerors,
  ...items,
  ...kalguuran,
  ...uniques,
];

// Tier label and color, in display order
const RAW = [...Object.entries(TIERS).map(([t, c]) => ["Tier " + t, c]), ["Other skills", OTHER]];
const color = Object.fromEntries(RAW);
const order = Object.keys(color);

// n: name, t: tier label, c: color, dmg: deals damage
const ALL = SKILLS.map((s) => {
  const t = s.tier ? "Tier " + s.tier : "Other skills";
  return { n: s.name, t, c: color[t], dmg: s.damage };
}).sort((a, b) => order.indexOf(a.t) - order.indexOf(b.t) || a.n.localeCompare(b.n, "en"));
const byName = new Map(ALL.map((s) => [s.n, s]));

// Gem names for each base class
const GEMS = {};
for (const b in classes) {
  GEMS[b] = [...WEAPONS[classes[b].gems], ...shared.filter((s) => s.classes.includes(b))].map((s) => s.name);
}

// Every choice in the class menu, with the skills it allows
const slug = (n) => n.toLowerCase().replace(/ /g, "-");
const CLASSES = {};
for (const b in classes) {
  CLASSES[slug(b)] = { label: b + ", no ascendancy", base: b, skills: new Set(GEMS[b]) };
  for (const a of classes[b].ascendancies) {
    const granted = ascendancies.filter((s) => s.from.includes(a)).map((s) => s.name);
    CLASSES[slug(a)] = { label: a, base: b, skills: new Set([...GEMS[b], ...granted]) };
  }
}

const deals = (s) => s.dmg;
const fix = (n) => renamed[n] || n;

export { RAW, GEMS, CLASSES, ALL, byName, deals, fix };
