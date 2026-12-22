/**
 * Stands in for apps.dining.ucsb.edu/menu/day in playwright.dining.config.ts:
 * a real saved Monday, re-dated to whatever day is asked for.
 * POST /mode sets how later requests behave: open, closed or down.
 */
import { createServer } from "node:http";
import { readFileSync } from "node:fs";

const page = (name) => readFileSync(new URL(`../fixtures/dining/${name}.html`, import.meta.url), "utf8");
const open = page("all-mon"), closed = page("all-closed");
let mode = "open";

createServer((req, res) => {
  const url = new URL(req.url, "http://stub");
  if (req.method === "POST") { mode = url.searchParams.get("set"); return res.end(mode); }
  if (mode === "down") { res.writeHead(503); return res.end("Service unavailable"); }
  const [, month, day] = (url.searchParams.get("d") ?? "2027-01-04").split("-").map(Number);
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.end((mode === "closed" ? closed : open).replace(/(<small class="disclaimer">)\d+\/\d+/, `$1${month}/${day}`));
}).listen(3117);
