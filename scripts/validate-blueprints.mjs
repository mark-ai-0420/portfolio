// Offline sanity checks for the static blueprints. Run: node scripts/validate-blueprints.mjs
import { readFileSync } from "node:fs";

function assertBlueprintQuality(label, n8n, make, problems) {
  for (const node of n8n.nodes) {
    const fs = node.parameters?.filterString;
    if (typeof fs === "string" && /\.(today|now)\b/.test(fs) && !/\{\{/.test(fs)) {
      problems.push(`${label} n8n ${node.name}: replace literal date shorthand in filterString with an ISO expression`);
    }
  }
  (function checkRoutes(flow) {
    for (const m of flow) {
      for (const [i, r] of (m.routes ?? []).entries()) {
        const here = `${label} ${m.module}:${m.id} route ${i}`;
        const f = r.flow?.[0]?.filter;
        if (!f?.name || !f?.conditions) problems.push(`${here}: missing module-level filter on routes[${i}].flow[0]`);
        checkRoutes(r.flow ?? []);
      }
    }
  })(make.flow);
}


const n8n = JSON.parse(readFileSync("public/blueprints/ops-quote-and-retry-n8n.json", "utf8"));
const make = JSON.parse(readFileSync("public/blueprints/ops-quote-and-retry-make.json", "utf8"));
const sql = readFileSync("public/blueprints/ops-automation-schema.sql", "utf8");
const problems = [];

// n8n: unique ids/names, every connection endpoint exists, required node fields present
const names = new Set();
const ids = new Set();
for (const node of n8n.nodes) {
  for (const k of ["id", "name", "type", "typeVersion", "position", "parameters"]) if (node[k] === undefined) problems.push(`n8n node missing ${k}: ${node.name}`);
  if (names.has(node.name)) problems.push(`n8n duplicate name ${node.name}`);
  if (ids.has(node.id)) problems.push(`n8n duplicate id ${node.id}`);
  names.add(node.name);
  ids.add(node.id);
}
let edges = 0;
for (const [from, v] of Object.entries(n8n.connections)) {
  if (!names.has(from)) problems.push(`n8n connection from unknown node ${from}`);
  for (const outs of v.main) for (const c of outs) { edges++; if (!names.has(c.node)) problems.push(`n8n connection to unknown node ${c.node}`); }
}
const hasTrigger = n8n.nodes.filter((n) => /webhook|scheduleTrigger/.test(n.type)).length;
if (hasTrigger !== 3) problems.push(`expected 3 trigger nodes, found ${hasTrigger}`);

// Make: flow modules have id/module/version, ids unique
const mids = new Set();
let mods = 0;
(function walk(flow) {
  for (const m of flow) {
    mods++;
    for (const k of ["id", "module", "version"]) if (m[k] === undefined) problems.push(`make module missing ${k}`);
    if (mids.has(m.id)) problems.push(`make duplicate id ${m.id}`);
    mids.add(m.id);
    for (const r of m.routes ?? []) walk(r.flow);
  }
})(make.flow);
if (!make.metadata?.scenario) problems.push("make metadata.scenario missing");
assertBlueprintQuality("blueprint", n8n, make, problems);

// No secrets / real-looking emails or hosts
for (const [label, text] of [["n8n", JSON.stringify(n8n)], ["make", JSON.stringify(make)], ["sql", sql]]) {
  if (/(sk_live|api[_-]?key\s*[:=]|bearer\s+[a-z0-9]{12,}|eyJ[a-zA-Z0-9_-]{20,})/i.test(text)) problems.push(`${label}: possible secret`);
  const emails = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/g) ?? [];
  for (const e of emails) if (!/@example\.com$/.test(e)) problems.push(`${label}: non-example email ${e}`);
}
if (!/enable row level security/i.test(sql)) problems.push("sql: RLS not enabled");

console.log(`n8n: ${n8n.nodes.length} nodes, ${edges} connections · make: ${mods} modules · sql: ${sql.split("\n").length} lines`);
if (problems.length) { console.error("PROBLEMS:\n- " + problems.join("\n- ")); process.exit(1); }
console.log("blueprints OK");
