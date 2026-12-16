import assert from "node:assert";
import D from "./src/model/data.js";
import * as M from "./src/model/model.js";

const bal = { funding: 1, leverage: 1, evidence: 1, speed: 1 };
const def = M.defaults(D), r0 = M.evaluate(D, def), ids = new Set(D.BLOCKS.map(b => b.id));
const shocks = D.TESTS.filter(t => t.kind === "shock"), demands = D.TESTS.filter(t => t.kind === "demand");

// --- data is well formed ---
D.BLOCKS.forEach(b => {
  assert.equal(b.a.length, D.AUD.length, b.id); assert(typeof b.rig === "number", b.id + " rig");
  b.needs.forEach(n => { assert(ids.has(n), b.id + " needs " + n); assert(b.nwhy[n], b.id + " needs a reason for " + n); });
  b.strains.concat(b.supports).forEach(s => { assert(ids.has(s.t), b.id + ">" + s.t); assert(s.why, b.id + " link needs a reason"); });
  assert(D.CATS[b.cat], b.id + " category");
});
D.PRESETS.forEach(p => { if (p.add !== "ALL") p.add.concat(p.drop).forEach(i => assert(ids.has(i), i)); p.src.forEach(s => assert(D.SOURCES[s], p.id + " source " + s)); });
D.BLOCKS.forEach(b => { b.src.forEach(s => assert(D.SOURCES[s], b.id + " source " + s)); if (/^Proposed|^Cited/.test(b.basis)) assert(b.src.length, b.id + " is tagged " + b.basis + " but links no source"); });
Object.values(D.SOURCES).forEach(s => assert(/^https:\/\//.test(s.url), s.n));
D.TESTS.forEach(t => { t.carriers.forEach(i => assert(ids.has(i), t.id + " " + i)); t.auds.forEach(a => assert(a === "rigor" || a in M.AUDIX, a)); });
(function () { const seen = {}; function walk(id, path) { assert(!path.includes(id), "cycle " + path.concat(id).join(">")); if (seen[id]) return; D.BLOCKS.find(b => b.id === id).needs.forEach(n => walk(n, path.concat(id))); seen[id] = 1; } D.BLOCKS.forEach(b => walk(b.id, [])); })();

// --- economic rigor is a property of the tower, not a group that can be lost ---
assert(!D.AUD.some(a => /econom/i.test(a.n)));

// --- the tower as built stands up to shocks but is not built for every job ---
let k = M.risks(D, r0, bal); assert(k.headlines.length === 0 && k.footnotes.length === 0);
shocks.forEach(t => assert.equal(M.runTest(D, r0, t).verdict, "holds", t.id));
const metAsBuilt = demands.filter(t => M.runTest(D, r0, t).ok).length;
assert(metAsBuilt <= demands.length - 3, "the tower as built should fall short on most newer demands");
// every demand can be met by adding blocks from the bench
demands.forEach(t => { const r = M.evaluate(D, def.concat(t.carriers.filter(c => !def.includes(c)).slice(0, t.need))); assert(M.runTest(D, r, t).ok, t.id + " should be reachable"); });

// --- adding blocks is not punished by default ---
// a block that leans on nothing in the tower leaves every block at least as strong as it was
// (the tower as built has one weak spot of its own: no-year money leans on the statute)
D.BLOCKS.filter(b => !b.on && !b.strains.some(s => s.on !== false && def.includes(s.t)) && b.needs.every(n => def.includes(n))).forEach(b => {
  const r = M.evaluate(D, def.concat(b.id)); def.forEach(id => assert(r.str[id] >= Math.min(1, r0.str[id]) - 0.01, b.id + " weakened " + id));
});
// a few additions fit inside the tower's capacity
assert.equal(M.evaluate(D, def.concat(["cofin", "field", "priv"])).dil, 1);
// some additions reinforce the tower as built
assert(D.BLOCKS.filter(b => !b.on && b.supports.some(s => def.includes(s.t))).length >= 10);
assert(M.evaluate(D, def.concat("cofin")).str.own > 1, "co-financing should reinforce ownership");

// --- pulling a block weakens what rests on it; some damage shows mainly under a shock ---
["diag", "err", "own", "clock", "eval", "fid", "tranche"].forEach(id => {
  assert(M.dependents(D, id).length > 0, id + " has dependents");
  const r = M.evaluate(D, def.filter(i => i !== id));
  assert(M.dependents(D, id).some(b => r.str[b.id] < 1), id + " pulled should weaken a dependent");
});
assert(M.dependents(D, "own").length > M.dependents(D, "sel").length, "selectivity should not be the block most rests on");
{ const r = M.evaluate(D, def.filter(i => i !== "diag")); assert.equal(M.risks(D, r, bal).headlines.length, 0);
  assert(shocks.some(t => !M.runTest(D, r, t).ok)); assert(M.challenges(D, r, bal).quiet); }

// --- links describe the map ---
{ const L = M.links(D, def.concat("cofin")); assert(L.some(l => l.kind === "supports" && l.from === "cofin" && l.to === "own")); assert(L.some(l => l.kind === "needs" && l.from === "err" && l.to === "diag")); }

// --- tolerance changes headlines, never the numbers ---
const rs = M.evaluate(D, M.preset(D, D.PRESETS.find(p => p.id === "statecraft")));
const a = M.risks(D, rs, { funding: 0, leverage: 0, evidence: 0, speed: 0 }), b = M.risks(D, rs, { funding: 2, leverage: 2, evidence: 2, speed: 2 });
assert(a.headlines.length >= b.headlines.length); assert.equal(a.headlines.length + a.footnotes.length, b.headlines.length + b.footnotes.length);

// --- wording: no percentages, nobody "paid for by" a group ---
for (const p of D.PRESETS) {
  const r = M.evaluate(D, M.preset(D, p)), v = M.verdict(D, r), x = M.risks(D, r, bal), all = M.runAll(D, r);
  const text = [v.title, v.line].concat(x.headlines.map(h => h.text), x.footnotes.map(h => h.text), x.gains).join(" | ");
  assert(!/%/.test(text), p.id + " has a percentage: " + text); assert(!/economists|evaluators/i.test(text), p.id); assert(!/paid for by/i.test(v.title), p.id);
  console.log("\n" + p.n, "| load", r.load + "/" + r.budget, "|", v.title, "|", v.line);
  console.log("  shocks", all.filter(t => t.test.kind === "shock").map(t => t.test.id + ":" + t.verdict).join(" "), "| demands", all.filter(t => t.test.kind === "demand").map(t => t.test.id + ":" + t.verdict).join(" "));
}
console.log("\nok");
