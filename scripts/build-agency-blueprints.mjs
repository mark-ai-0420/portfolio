// Generates the POC #3 approval-gate n8n workflow. Run: node scripts/build-agency-blueprints.mjs
import { writeFileSync } from "node:fs";

const n = (id, name, type, typeVersion, position, parameters, extra = {}) => ({ id, name, type, typeVersion, position, parameters, ...extra });
const uid = (k) => `e3000000-0000-4000-8000-${String(k).padStart(12, "0")}`;

const redactSteps = `
let redactions = 0;
const sub = (text, re, label) => text.replace(re, () => { redactions += 1; return '[' + label + ' redacted]'; });
draft = sub(draft, /[a-z][a-z0-9+.-]*:\\/\\/[^\\s<>"']+/gi, 'link');
draft = sub(draft, /[\\w.+-]+\\s*[\\[(]\\s*at\\s*[\\])]\\s*[\\w.-]+\\s*[\\[(]\\s*dot\\s*[\\])]\\s*[a-z]{2,}/gi, 'email');
draft = sub(draft, /[\\w.+-]+\\s*[\\[(]\\s*at\\s*[\\])]\\s*[\\w.-]+\\.[a-z]{2,}/gi, 'email');
draft = sub(draft, /[\\w.+-]+＠[\\w.-]+\\.[a-z]{2,}/gi, 'email');
draft = sub(draft, /[\\w.+-]+\\s+at\\s+[\\w-]+(?:\\s+dot\\s+[a-z]+)+/gi, 'email');
draft = sub(draft, /[\\w.+-]+@[\\w-]+(?:\\.[\\w-]+)+/g, 'email');
draft = sub(draft, /\\b(?:(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)\\.){3}(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)\\b/g, 'ip');
draft = sub(draft, /\\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+(?:ly|me|be|gl)(?:\\/[^\\s<>"']*)?/gi, 'link');
draft = sub(draft, /\\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+(?:com|org|net|io|dev|co|app|ai|ph|au|uk|info|edu|gov|example|test)\\b/gi, 'link');
draft = sub(draft, /\\b(?:\\d{4}[ -]?){3}\\d{4}\\b/g, 'card');
draft = sub(draft, /\\+\\d[\\d\\s().-]{7,}\\d/g, 'phone');
draft = sub(draft, /%2B\\d[\\d%s().-]{7,}\\d/gi, 'phone');
draft = sub(draft, /\\b63[\\s-]?\\d{3}[\\s-]?\\d{3}[\\s-]?\\d{3,4}\\b/g, 'phone');
draft = sub(draft, /\\(\\d{1,4}\\)\\s*\\d{3,5}[\\s.-]?\\d{3,5}\\b/g, 'phone');
draft = sub(draft, /\\b\\d{3,4}[\\s.-]\\d{3,4}[\\s.-]\\d{3,4}\\b/g, 'phone');
draft = sub(draft, /\\b(?:0\\d{9,12}|63\\d{8,12})\\b/g, 'phone');
draft = sub(draft, /\\b9\\d{9}\\b/g, 'phone');
draft = sub(draft, /\\b(?:sk|pk|ghp|gho|github_pat|xox[a-z]|AIza|ya29)[-_][A-Za-z0-9_-]{8,}\\b/g, 'secret');
draft = sub(draft, /\\beyJ[A-Za-z0-9_-]{10,}\\.[A-Za-z0-9_-]{10,}\\.[A-Za-z0-9_-]{10,}\\b/g, 'token');
draft = sub(draft, /\\b[0-9a-f]{32,}\\b/gi, 'token');
draft = sub(draft, /\\b[A-Za-z0-9_-]{32,}\\b/g, 'token');
`;

const redactJs = `// Redact the draft and build the approval prompt. Nothing here is sent anywhere.
const b = $input.first().json.body ?? $input.first().json;
const required = ['runLabel', 'action', 'preparedBy', 'draft'];
const missing = required.filter((k) => b[k] === undefined || b[k] === '');
if (missing.length) throw new Error('Missing fields: ' + missing.join(', '));
let draft = String(b.draft);
${redactSteps}
return [{ json: { runLabel: b.runLabel, action: b.action, preparedBy: b.preparedBy, draft, redactions } }];`;

const editJs = `// Apply the human's edited draft (redacted again with the same rules) and keep the original for the audit trail.
const gate = $input.first().json.body ?? $input.first().json;
const prev = $('Redact + Build Approval Prompt').first().json;
let draft = String(gate.editedDraft ?? '');
${redactSteps}
if (draft.trim().length < 10) throw new Error('Edited draft is too short');
return [{ json: { ...prev, draft, redactions: prev.redactions + redactions, decision: 'edit' } }];`;

const nodes = [
  n(uid(1), "Webhook: Draft Ready", "n8n-nodes-base.webhook", 2, [0, 0], { httpMethod: "POST", path: "agent-draft-ready", responseMode: "onReceived", options: {} }, { webhookId: "e4000000-0000-4000-8000-000000000001" }),
  n(uid(2), "Redact + Build Approval Prompt", "n8n-nodes-base.code", 2, [240, 0], { jsCode: redactJs }),
  n(uid(3), "Post Approval Request", "n8n-nodes-base.httpRequest", 4.2, [480, 0], {
    method: "POST",
    url: "https://chat.example.com/hooks/approval-requests",
    sendBody: true,
    specifyBody: "json",
    jsonBody: "={{ JSON.stringify({ title: 'Approval needed: ' + $json.action, run: $json.runLabel, preparedBy: $json.preparedBy, draft: $json.draft, options: ['approve', 'edit', 'cancel'], resumeUrl: $execution.resumeUrl }) }}",
    options: {},
  }),
  n(uid(4), "Wait: Human Decision", "n8n-nodes-base.wait", 1.1, [720, 0], { resume: "webhook", httpMethod: "POST", options: { webhookSuffix: "decision" } }, { webhookId: "e4000000-0000-4000-8000-000000000002" }),
  n(uid(5), "Decision?", "n8n-nodes-base.switch", 3.2, [960, 0], {
    rules: {
      values: [
        { conditions: { options: { caseSensitive: true, leftValue: "", typeValidation: "strict", version: 2 }, conditions: [{ id: "f4000000-0000-4000-8000-000000000001", leftValue: "={{ $json.body.decision }}", rightValue: "approve", operator: { type: "string", operation: "equals" } }], combinator: "and" }, renameOutput: true, outputKey: "approve" },
        { conditions: { options: { caseSensitive: true, leftValue: "", typeValidation: "strict", version: 2 }, conditions: [{ id: "f4000000-0000-4000-8000-000000000002", leftValue: "={{ $json.body.decision }}", rightValue: "edit", operator: { type: "string", operation: "equals" } }], combinator: "and" }, renameOutput: true, outputKey: "edit" },
      ],
    },
    options: { fallbackOutput: "extra", renameFallbackOutput: "cancel" },
  }),
  n(uid(6), "Apply Edit", "n8n-nodes-base.code", 2, [1200, 120], { jsCode: editJs }),
  n(uid(7), "Send Approved Output (placeholder)", "n8n-nodes-base.httpRequest", 4.2, [1440, 0], {
    method: "POST",
    url: "https://outbox.example.com/v1/messages",
    sendBody: true,
    specifyBody: "json",
    jsonBody: "={{ JSON.stringify({ run: $('Redact + Build Approval Prompt').item.json.runLabel, text: $json.draft ?? $('Redact + Build Approval Prompt').item.json.draft }) }}",
    options: {},
  }),
  n(uid(8), "Write Audit Entry", "n8n-nodes-base.httpRequest", 4.2, [1680, 120], {
    method: "POST",
    url: "https://db.example.com/rest/v1/audit_log",
    sendBody: true,
    specifyBody: "json",
    jsonBody: "={{ JSON.stringify({ run: $('Redact + Build Approval Prompt').item.json.runLabel, actor: 'human', gate: $('Wait: Human Decision').item.json.body.decision, result: $('Wait: Human Decision').item.json.body.decision === 'cancel' ? 'cancelled' : 'ok' }) }}",
    options: {},
  }),
];

const links = [
  ["Webhook: Draft Ready", "Redact + Build Approval Prompt"],
  ["Redact + Build Approval Prompt", "Post Approval Request"],
  ["Post Approval Request", "Wait: Human Decision"],
  ["Wait: Human Decision", "Decision?"],
  ["Decision?", "Send Approved Output (placeholder)", 0],
  ["Decision?", "Apply Edit", 1],
  ["Decision?", "Write Audit Entry", 2],
  ["Apply Edit", "Send Approved Output (placeholder)"],
  ["Send Approved Output (placeholder)", "Write Audit Entry"],
];
const connections = {};
for (const [from, to, out = 0] of links) {
  connections[from] ??= { main: [] };
  while (connections[from].main.length <= out) connections[from].main.push([]);
  connections[from].main[out].push({ node: to, type: "main", index: 0 });
}

const wf = {
  name: "Approval gate pattern: draft ready, human decision, send or stop (DEMO)",
  nodes,
  pinData: {},
  connections,
  active: false,
  settings: { executionOrder: "v1", timezone: "Asia/Manila" },
  versionId: "00000000-0000-4000-8000-000000000003",
  meta: { templateCredsSetupCompleted: false, note: "Demo blueprint with example.com endpoints and no credentials. Add your own connections after import. Nothing is sent until a human approves." },
  tags: [],
};
writeFileSync("public/blueprints/workflow-approval-n8n.json", JSON.stringify(wf, null, 2) + "\n");
console.log("wrote approval-gate n8n blueprint");
