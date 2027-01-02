// Writes every skill name into public/index.html, for search engines and visitors without JavaScript.
// app.js replaces the names with buttons. Run after changing skills: node scripts/write-skill-list.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { ALL } from "../public/skills.js";

const page = new URL("../public/index.html", import.meta.url);
const html = readFileSync(page, "utf8");
const block = /(<div id="list">)[^]*?(<\/div>)/;
if (!block.test(html)) throw new Error('index.html has no <div id="list">');
writeFileSync(page, html.replace(block, (_, open, close) => `${open}<p>${ALL.map((s) => s.n).join(", ")}</p>${close}`));
console.log(`Wrote ${ALL.length} skill names to public/index.html`);
