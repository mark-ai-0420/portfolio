// Offline sanity checks for POC #3 blueprints. Run: node scripts/validate-agency-blueprints.mjs
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const n8n = JSON.parse(readFileSync("public/blueprints/workflow-approval-n8n.json", "utf8"));
const md = readFileSync("public/blueprints/agent-team-blueprint.md", "utf8");
const problems = [];

const names = new Set(), ids = new Set();
for (const node of n8n.nodes) {
  for (const k of ["id", "name", "type", "typeVersion", "position", "parameters"]) if (node[k] === undefined) problems.push(`n8n node missing ${k}: ${node.name}`);
  if (names.has(node.name)) problems.push(`n8n duplicate name ${node.name}`);
  if (ids.has(node.id)) problems.push(`n8n duplicate id ${node.id}`);
  names.add(node.name); ids.add(node.id);
}
let edges = 0;
for (const [from, v] of Object.entries(n8n.connections)) {
  if (!names.has(from)) problems.push(`n8n connection from unknown ${from}`);
  for (const outs of v.main) for (const c of outs) { edges++; if (!names.has(c.node)) problems.push(`n8n connection to unknown ${c.node}`); }
}
const triggers = n8n.nodes.filter((x) => /webhook$/.test(x.type) || /scheduleTrigger/.test(x.type)).length;
if (triggers !== 1) problems.push(`expected 1 trigger, found ${triggers}`);
if (!n8n.nodes.some((x) => x.type.endsWith(".wait"))) problems.push("approval gate (Wait node) missing");
const sw = n8n.nodes.find((x) => x.type.endsWith(".switch"));
if (!sw || (n8n.connections[sw.name]?.main.length ?? 0) < 3) problems.push("decision switch must route approve, edit and cancel");
const audit = "Write Audit Entry";
const reach = (from, seen = new Set()) => { if (seen.has(from)) return false; seen.add(from); if (from === audit) return true; return (n8n.connections[from]?.main ?? []).flat().some((c) => reach(c.node, seen)); };
for (const node of n8n.nodes) if (!reach(node.name)) problems.push(`path from ${node.name} never reaches the audit entry`);

function loadPrivateTerms() {
  const file = resolve(".private-denylist.json");
  if (!existsSync(file)) return { terms: [], loaded: false };
  try {
    const data = JSON.parse(readFileSync(file, "utf8"));
    const terms = (Array.isArray(data) ? data : data.terms ?? data.patterns ?? [])
      .filter((t) => typeof t === "string" && t.trim())
      .map((t) => t.trim());
    return { terms, loaded: true };
  } catch (err) {
    problems.push(`local denylist file is not valid JSON: ${err.message}`);
    return { terms: [], loaded: true };
  }
}

const denylist = loadPrivateTerms();

for (const [label, text] of [["n8n", JSON.stringify(n8n)], ["md", md]]) {
  if (/(sk_live|api[_-]?key\s*[:=]|bearer\s+[a-z0-9]{12,}|eyJ[a-zA-Z0-9_-]{20,}|password\s*[:=])/i.test(text)) problems.push(`${label}: possible secret`);
  for (const e of text.match(/[\w.+-]+@[\w-]+\.[\w.]+/g) ?? []) if (!/@example\.com$/.test(e)) problems.push(`${label}: non-example email ${e}`);
  if (denylist.loaded) {
    for (const term of denylist.terms) {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (new RegExp(escaped, "i").test(text)) problems.push(`${label}: private name found`);
    }
  }
}
for (const h of ["## 1. Principles", "## 2. Roles", "## 3. Permission matrix", "## 4. Handoff format", "## 5. Approval prompt format", "## 6. Audit log format", "## 8. Sanitisation checklist"]) if (!md.includes(h)) problems.push(`md missing heading ${h}`);
console.log(`n8n: ${n8n.nodes.length} nodes, ${edges} connections, ${triggers} trigger · md: ${md.split("\n").length} lines`);
console.log(denylist.loaded ? `local denylist loaded (${denylist.terms.length} terms)` : "no local denylist file; skipped private-name checks");
if (problems.length) { console.error("PROBLEMS:\n- " + problems.join("\n- ")); process.exit(1); }
console.log("agency blueprints OK");
