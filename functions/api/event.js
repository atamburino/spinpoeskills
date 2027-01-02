// Counts anonymous site events in Workers Analytics Engine.
// Stores only the values below: no IP address, country, browser, cookie or visitor ID.
import { RAW, CLASSES, byName } from "../../public/skills.js";

const tiers = new Set(RAW.map(([t]) => t));
const isSkill = (v) => byName.has(v);
const isClass = (v) => v === "all" || Object.hasOwn(CLASSES, v);

// Event name: which values it accepts
const EVENTS = {
  open: isSkill, // a crate landed on this skill
  remove: isSkill, // a skill was taken out by hand
  class: isClass, // a class was picked from the menu
  "class-roll": (v) => v !== "all" && isClass(v), // the die picked a class
  damage: (v) => v === "on" || v === "off", // "Damage skills only" was switched
  "tier-on": (v) => tiers.has(v), // a gem tier was put back
  "tier-off": (v) => tiers.has(v), // a gem tier was taken out
};

const reply = (status) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });

export async function onRequestPost({ request, env }) {
  if (request.headers.get("Origin") !== new URL(request.url).origin) return reply(403);
  if (Number(request.headers.get("Content-Length")) > 500) return reply(413);

  let data;
  try {
    data = JSON.parse(await request.text());
  } catch {
    return reply(400);
  }
  const { event, value, cls, dmg } = data ?? {};
  const known = typeof event === "string" && Object.hasOwn(EVENTS, event);
  if (!known || typeof value !== "string" || !EVENTS[event](value)) return reply(400);
  if (typeof cls !== "string" || !isClass(cls) || typeof dmg !== "boolean") return reply(400);

  // blob1 event, blob2 value, blob3 class in use, blob4 damage filter in use
  env.EVENTS?.writeDataPoint({ indexes: [event], blobs: [event, value, cls, dmg ? "on" : "off"], doubles: [1] });
  return reply(204);
}
