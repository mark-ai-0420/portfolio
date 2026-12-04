// Generates the static blueprint files in public/blueprints/.
// Run: node scripts/build-blueprints.mjs  (no network, no credentials)
import { writeFileSync, mkdirSync } from "node:fs";

mkdirSync("public/blueprints", { recursive: true });

/* ------------------------------ n8n ------------------------------ */
const quoteJs = `// Validate & scope the site-visit intake, then build a quote object.
const body = $input.first().json.body ?? $input.first().json;
const required = ['businessName', 'contactName', 'suburb', 'state', 'service', 'quantity'];
const missing = required.filter((k) => body[k] === undefined || body[k] === '');
if (missing.length) {
  throw new Error('Missing required fields: ' + missing.join(', '));
}
const rates = {
  solar: { unit: 'kW', rate: 1450, assessment: 180, materialsPct: 0.18 },
  fitout: { unit: 'm2', rate: 650, assessment: 350, materialsPct: 0.22 },
  landscape: { unit: 'm2', rate: 420, assessment: 220, materialsPct: 0.3 },
};
const urgency = { standard: 0, priority: 0.15, emergency: 0.3 };
const r = rates[body.service];
if (!r) throw new Error('Unknown service: ' + body.service);
const labour = body.quantity * r.rate;
const materials = labour * r.materialsPct;
const base = r.assessment + labour + materials;
const subtotal = base * (1 + (urgency[body.urgency] ?? 0));
const gst = subtotal * 0.1;
const round = (n) => Math.round(n * 100) / 100;
const quoteId = 'Q-' + new Date().getFullYear() + '-' + Date.now().toString().slice(-4);
return [{
  json: {
    quoteId,
    businessName: body.businessName,
    contactName: body.contactName,
    site: body.suburb + ', ' + body.state,
    service: body.service,
    quantity: body.quantity,
    subtotal: round(subtotal),
    gst: round(gst),
    total: round(subtotal + gst),
    currency: 'AUD',
  },
}];`;

const digestJs = `// Build the daily ops digest from quotes + payment outcomes.
const quotes = $('Get Quotes (Today)').all().map((i) => i.json);
const payments = $('Get Payment Outcomes (Today)').all().map((i) => i.json);
const sum = (a, k) => a.reduce((t, x) => t + Number(x[k] || 0), 0);
const recovered = payments.filter((p) => p.status === 'recovered');
const escalated = payments.filter((p) => p.status === 'escalated');
const lines = [
  'Daily Ops Digest',
  'Quotes generated: ' + quotes.length + ' (pipeline AUD ' + sum(quotes, 'total').toFixed(2) + ')',
  'Payments recovered: ' + recovered.length + ' (AUD ' + sum(recovered, 'amount').toFixed(2) + ')',
  'Payments escalated: ' + escalated.length + ' (AUD ' + sum(escalated, 'amount').toFixed(2) + ' at risk)',
];
return [{ json: { text: lines.join('\\n') } }];`;

const cond = (id, left, right) => ({
  conditions: {
    options: { caseSensitive: true, leftValue: "", typeValidation: "strict", version: 2 },
    conditions: [
      { id, leftValue: left, rightValue: right, operator: { type: "string", operation: "equals" } },
    ],
    combinator: "and",
  },
  options: {},
});

const supaUpdate = (status) => ({
  operation: "update",
  tableId: "payment_failures",
  filterType: "manual",
  matchType: "allFilters",
  filters: { conditions: [{ keyName: "id", condition: "eq", keyValue: "={{ $json.id }}" }] },
  fieldsUi: { fieldValues: [{ fieldId: "status", fieldValue: status }] },
});

const retryHttp = (attempt) => ({
  method: "POST",
  url: "https://payments.example.com/v1/charges/retry",
  sendBody: true,
  specifyBody: "json",
  jsonBody: `={{ JSON.stringify({ payment_failure_id: $json.id, attempt: ${attempt} }) }}`,
  options: {},
});

const n = (id, name, type, typeVersion, position, parameters, extra = {}) => ({
  id,
  name,
  type,
  typeVersion,
  position,
  parameters,
  ...extra,
});

const nodes = [
  // ---- Flow A: site-visit-to-quote ----
  n("a1000000-0000-4000-8000-000000000001", "Webhook: Site Visit Intake", "n8n-nodes-base.webhook", 2, [0, 0],
    { httpMethod: "POST", path: "site-visit-intake", responseMode: "onReceived", options: {} },
    { webhookId: "b1000000-0000-4000-8000-000000000001" }),
  n("a1000000-0000-4000-8000-000000000002", "Validate & Scope + Quote", "n8n-nodes-base.code", 2, [240, 0], { jsCode: quoteJs }),
  n("a1000000-0000-4000-8000-000000000003", "Create CRM Deal", "n8n-nodes-base.httpRequest", 4.2, [480, 0], {
    method: "POST",
    url: "https://crm.example.com/api/deals",
    sendBody: true,
    specifyBody: "json",
    jsonBody: "={{ JSON.stringify({ title: $json.quoteId + ' — ' + $json.businessName, amount: $json.total, currency: $json.currency }) }}",
    options: {},
  }),
  n("a1000000-0000-4000-8000-000000000004", "Create Drive Folder", "n8n-nodes-base.googleDrive", 3, [720, 0], {
    resource: "folder",
    operation: "create",
    name: "={{ $('Validate & Scope + Quote').item.json.quoteId }}",
    driveId: { __rl: true, mode: "list", value: "My Drive" },
    folderId: { __rl: true, mode: "id", value: "REPLACE_WITH_PARENT_FOLDER_ID" },
    options: {},
  }),

  // ---- Flow B: failed-payment retry & alert ----
  n("a1000000-0000-4000-8000-000000000011", "Schedule: Retry Failed Payments", "n8n-nodes-base.scheduleTrigger", 1.2, [0, 360],
    { rule: { interval: [{ field: "hours", hoursInterval: 6 }] } }),
  n("a1000000-0000-4000-8000-000000000012", "Get Failed Payments", "n8n-nodes-base.supabase", 1, [240, 360],
    { operation: "getAll", tableId: "payment_failures", returnAll: true, filterType: "string", filterString: "status=eq.failed" }),
  n("a1000000-0000-4000-8000-000000000013", "Retry Charge (Attempt 1)", "n8n-nodes-base.httpRequest", 4.2, [480, 360], retryHttp(1)),
  n("a1000000-0000-4000-8000-000000000014", "Attempt 1 Approved?", "n8n-nodes-base.if", 2.2, [720, 360],
    cond("c1000000-0000-4000-8000-000000000001", "={{ $json.result }}", "approved")),
  n("a1000000-0000-4000-8000-000000000015", "Mark Recovered", "n8n-nodes-base.supabase", 1, [960, 260], supaUpdate("recovered")),
  n("a1000000-0000-4000-8000-000000000016", "Send Reminder (Email)", "n8n-nodes-base.emailSend", 2.1, [960, 460], {
    fromEmail: "billing@example.com",
    toEmail: "={{ $('Get Failed Payments').item.json.member_email }}",
    subject: "Your membership payment didn't go through",
    text: "Hi, your payment couldn't be processed. We'll retry automatically in 48 hours. Update your card: https://example.com/update-payment",
    options: {},
  }),
  n("a1000000-0000-4000-8000-000000000017", "Wait 48h", "n8n-nodes-base.wait", 1.1, [1200, 460],
    { resume: "timeInterval", amount: 48, unit: "hours" }),
  n("a1000000-0000-4000-8000-000000000018", "Retry Charge (Attempt 2)", "n8n-nodes-base.httpRequest", 4.2, [1440, 460], retryHttp(2)),
  n("a1000000-0000-4000-8000-000000000019", "Attempt 2 Approved?", "n8n-nodes-base.if", 2.2, [1680, 460],
    cond("c1000000-0000-4000-8000-000000000002", "={{ $json.result }}", "approved")),
  n("a1000000-0000-4000-8000-00000000001a", "Mark Recovered (After Reminder)", "n8n-nodes-base.supabase", 1, [1920, 360], supaUpdate("recovered")),
  n("a1000000-0000-4000-8000-00000000001b", "Mark Escalated", "n8n-nodes-base.supabase", 1, [1920, 560], supaUpdate("escalated")),
  n("a1000000-0000-4000-8000-00000000001c", "Alert Ops (Slack)", "n8n-nodes-base.slack", 2.3, [2160, 560], {
    select: "channel",
    channelId: { __rl: true, mode: "name", value: "#ops-alerts" },
    text: "=🚨 Payment escalated — member {{ $('Get Failed Payments').item.json.member_ref }} · AUD {{ $('Get Failed Payments').item.json.amount }} at risk. Suggested: call within 24h.",
    otherOptions: {},
  }),

  // ---- Flow C: daily digest ----
  n("a1000000-0000-4000-8000-000000000021", "Schedule: Daily Digest 18:00", "n8n-nodes-base.scheduleTrigger", 1.2, [0, 760],
    { rule: { interval: [{ field: "cronExpression", expression: "0 18 * * *" }] } }),
  n("a1000000-0000-4000-8000-000000000022", "Get Quotes (Today)", "n8n-nodes-base.supabase", 1, [240, 760],
    { operation: "getAll", tableId: "quotes", returnAll: true, filterType: "string", filterString: "=created_at=gte.{{ $now.startOf('day').toUTC().toISO() }}" }),
  n("a1000000-0000-4000-8000-000000000023", "Get Payment Outcomes (Today)", "n8n-nodes-base.supabase", 1, [480, 760],
    { operation: "getAll", tableId: "payment_failures", returnAll: true, filterType: "string", filterString: "=updated_at=gte.{{ $now.startOf('day').toUTC().toISO() }}" }),
  n("a1000000-0000-4000-8000-000000000024", "Build Digest", "n8n-nodes-base.code", 2, [720, 760], { jsCode: digestJs }),
  n("a1000000-0000-4000-8000-000000000025", "Post Digest (Slack)", "n8n-nodes-base.slack", 2.3, [960, 760], {
    select: "channel",
    channelId: { __rl: true, mode: "name", value: "#ops-daily" },
    text: "={{ $json.text }}",
    otherOptions: {},
  }),
];

const link = (from, to, outIdx = 0) => ({ from, to, outIdx });
const links = [
  link("Webhook: Site Visit Intake", "Validate & Scope + Quote"),
  link("Validate & Scope + Quote", "Create CRM Deal"),
  link("Create CRM Deal", "Create Drive Folder"),
  link("Schedule: Retry Failed Payments", "Get Failed Payments"),
  link("Get Failed Payments", "Retry Charge (Attempt 1)"),
  link("Retry Charge (Attempt 1)", "Attempt 1 Approved?"),
  link("Attempt 1 Approved?", "Mark Recovered", 0),
  link("Attempt 1 Approved?", "Send Reminder (Email)", 1),
  link("Send Reminder (Email)", "Wait 48h"),
  link("Wait 48h", "Retry Charge (Attempt 2)"),
  link("Retry Charge (Attempt 2)", "Attempt 2 Approved?"),
  link("Attempt 2 Approved?", "Mark Recovered (After Reminder)", 0),
  link("Attempt 2 Approved?", "Mark Escalated", 1),
  link("Mark Escalated", "Alert Ops (Slack)"),
  link("Schedule: Daily Digest 18:00", "Get Quotes (Today)"),
  link("Get Quotes (Today)", "Get Payment Outcomes (Today)"),
  link("Get Payment Outcomes (Today)", "Build Digest"),
  link("Build Digest", "Post Digest (Slack)"),
];
const connections = {};
for (const l of links) {
  connections[l.from] ??= { main: [] };
  while (connections[l.from].main.length <= l.outIdx) connections[l.from].main.push([]);
  connections[l.from].main[l.outIdx].push({ node: l.to, type: "main", index: 0 });
}

const n8n = {
  name: "Ops: Site-Visit-to-Quote + Payment Retry + Daily Digest (DEMO)",
  nodes,
  pinData: {},
  connections,
  active: false,
  settings: { executionOrder: "v1", timezone: "Australia/Sydney" },
  versionId: "00000000-0000-4000-8000-000000000001",
  meta: {
    templateCredsSetupCompleted: false,
    note: "Demo blueprint. Synthetic endpoints (example.com). Add your own credentials after import; nothing here contains secrets.",
  },
  tags: [],
};
writeFileSync("public/blueprints/ops-quote-and-retry-n8n.json", JSON.stringify(n8n, null, 2) + "\n");



/* ------------------------------ Make ------------------------------ */
const pos = (x, y) => ({ designer: { x, y } });
const make = {
  name: "Ops: Intake-to-Quote + Payment Retry (DEMO)",
  flow: [
    {
      id: 1,
      module: "gateway:CustomWebHook",
      version: 1,
      parameters: { hook: null, maxResults: 1 },
      mapper: {},
      metadata: { designer: { x: 0, y: 0 }, restore: { parameters: { hook: { label: "Choose or create a webhook" } } } },
    },
    {
      id: 2,
      module: "builtin:BasicRouter",
      version: 1,
      mapper: null,
      metadata: pos(300, 0),
      routes: [
        {
          flow: [
            {
              id: 3,
              module: "util:SetVariables",
              version: 1,
              parameters: {},
              filter: {
                name: "Site visit intake",
                conditions: [[{ a: "{{1.type}}", b: "site_visit_intake", o: "text:equal" }]],
              },
              mapper: {
                scope: "roundtrip",
                variables: [
                  { name: "quoteSubtotal", value: "{{round(1.quantity * 1450 * 1.18 + 180; 2)}}" },
                  { name: "quoteTotal", value: "{{round(quoteSubtotal * 1.1; 2)}}" },
                ],
              },
              metadata: pos(600, -150),
            },
            {
              id: 4,
              module: "http:ActionSendData",
              version: 3,
              parameters: { handleErrors: true, useNewZLibDeCompress: true },
              mapper: {
                url: "https://crm.example.com/api/deals",
                method: "post",
                headers: [],
                qs: [],
                bodyType: "raw",
                parseResponse: true,
                contentType: "application/json",
                data: '{"title":"{{1.businessName}}","amount":{{quoteTotal}},"currency":"AUD"}',
                timeout: "",
                shareCookies: false,
                ca: "",
                rejectUnauthorized: true,
                followRedirect: true,
                useQuerystring: false,
                gzip: true,
                useMtls: false,
                followAllRedirects: false,
              },
              metadata: pos(900, -150),
            },
            {
              id: 5,
              module: "google-drive:createAFolder",
              version: 4,
              parameters: { __IMTCONN__: null },
              mapper: {
                select: "map",
                name: "Quote — {{1.businessName}}",
                destination: "drive",
                folderId: "REPLACE_WITH_PARENT_FOLDER_ID",
              },
              metadata: pos(1200, -150),
            },
          ],
        },
        {
          flow: [
            {
              id: 6,
              module: "http:ActionSendData",
              version: 3,
              parameters: { handleErrors: true, useNewZLibDeCompress: true },
              filter: {
                name: "Payment failed",
                conditions: [[{ a: "{{1.type}}", b: "payment_failed", o: "text:equal" }]],
              },
              mapper: {
                url: "https://payments.example.com/v1/charges/retry",
                method: "post",
                headers: [],
                qs: [],
                bodyType: "raw",
                parseResponse: true,
                contentType: "application/json",
                data: '{"payment_failure_id":"{{1.id}}","attempt":1}',
                timeout: "",
                shareCookies: false,
                ca: "",
                rejectUnauthorized: true,
                followRedirect: true,
                useQuerystring: false,
                gzip: true,
                useMtls: false,
                followAllRedirects: false,
              },
              metadata: pos(600, 200),
            },
            {
              id: 7,
              module: "builtin:BasicRouter",
              version: 1,
              mapper: null,
              metadata: pos(900, 200),
              routes: [
                {
                  flow: [
                    {
                      id: 8,
                      module: "http:ActionSendData",
                      version: 3,
                      parameters: { handleErrors: true, useNewZLibDeCompress: true },
                      filter: {
                        name: "Approved",
                        conditions: [[{ a: "{{6.data.result}}", b: "approved", o: "text:equal" }]],
                      },
                      mapper: {
                        url: "https://db.example.com/rest/v1/payment_failures?id=eq.{{1.id}}",
                        method: "patch",
                        headers: [],
                        qs: [],
                        bodyType: "raw",
                        parseResponse: true,
                        contentType: "application/json",
                        data: '{"status":"recovered"}',
                        timeout: "",
                        rejectUnauthorized: true,
                      },
                      metadata: pos(1200, 100),
                    },
                  ],
                },
                {
                  flow: [
                    {
                      id: 9,
                      module: "email:ActionSendEmail",
                      version: 7,
                      parameters: { account: null },
                      filter: {
                        name: "Declined — send reminder",
                        conditions: [[{ a: "{{6.data.result}}", b: "approved", o: "text:notEqual" }]],
                      },
                      mapper: {
                        to: ["{{1.member_email}}"],
                        subject: "Your membership payment didn't go through",
                        html: "<p>We'll retry automatically in 48 hours. Update your card: https://example.com/update-payment</p>",
                      },
                      metadata: pos(1200, 300),
                    },
                    {
                      id: 10,
                      module: "slack:CreateMessage",
                      version: 4,
                      parameters: { __IMTCONN__: null },
                      mapper: {
                        channelType: "name",
                        channelWType: "list",
                        channelId: "#ops-alerts",
                        text: "Payment retry scheduled for member {{1.member_ref}} (AUD {{1.amount}}). Attempt 2 runs via the scheduled scenario; escalate if it fails.",
                      },
                      metadata: pos(1500, 300),
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  metadata: {
    instant: true,
    version: 1,
    scenario: {
      roundtrips: 1,
      maxErrors: 3,
      autoCommit: true,
      autoCommitTriggerLast: true,
      sequential: false,
      slots: null,
      confidential: false,
      dataloss: false,
      dlq: false,
      freshVariables: false,
    },
    designer: { orphans: [] },
    zone: "eu1.make.com",
    notes: [
      "Demo blueprint with synthetic endpoints (example.com). Re-select connections after import.",
      "Attempt 2 / escalation runs in a companion scheduled scenario reading the retry queue (Make sleep is capped).",
    ],
  },
};
writeFileSync("public/blueprints/ops-quote-and-retry-make.json", JSON.stringify(make, null, 2) + "\n");
console.log("wrote n8n + make blueprints");
