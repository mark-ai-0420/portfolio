// Generates POC #2 JSON blueprints into public/blueprints/. Run: node scripts/build-booking-blueprints.mjs
import { writeFileSync } from "node:fs";

const n = (id, name, type, typeVersion, position, parameters, extra = {}) => ({ id, name, type, typeVersion, position, parameters, ...extra });
const uid = (k) => `d2000000-0000-4000-8000-${String(k).padStart(12, "0")}`;

const planJs = `// Compute the three reminder send-times from the booking payload (studio time = UTC+8).
const b = $input.first().json.body ?? $input.first().json;
const required = ['bookingId', 'name', 'email', 'phone', 'service', 'trainer', 'startsAt', 'durationMin'];
const missing = required.filter((k) => b[k] === undefined || b[k] === '');
if (missing.length) throw new Error('Missing fields: ' + missing.join(', '));
const start = new Date(b.startsAt); // ISO 8601 with offset, e.g. 2026-12-08T18:00:00+08:00
const end = new Date(start.getTime() + b.durationMin * 60000);
const first = String(b.name).split(' ')[0];
const mk = (kind, channel, at, subject, text) => ({ json: { bookingId: b.bookingId, kind, channel, sendAt: at.toISOString(), to: channel === 'sms' ? b.phone : b.email, subject, text } });
return [
  mk('email_24h', 'email', new Date(start.getTime() - 24 * 3600000), 'Your session is tomorrow', 'Hi ' + first + ', a reminder that your ' + b.service + ' with ' + b.trainer + ' is tomorrow.'),
  mk('sms_2h', 'sms', new Date(start.getTime() - 2 * 3600000), '', 'Studio: ' + first + ', see you in 2 hours for ' + b.service + '.'),
  mk('followup', 'email', new Date(end.getTime() + 2 * 3600000), 'How was your session?', 'Hi ' + first + ', thanks for training with ' + b.trainer + '! Reply with feedback or book your next session.'),
];`;

const stockJs = `// Build one Slack message from all low-stock rows.
const rows = $input.all().map((i) => i.json);
if (!rows.length) return [];
const lines = rows.map((r) => '• ' + r.product_name + ' @ ' + r.branch_name + ': ' + r.quantity + ' left (threshold ' + r.low_stock_threshold + ')');
return [{ json: { text: 'Low-stock alert (' + rows.length + ')\\n' + lines.join('\\n'), rows } }];`;

const nodes = [
  n(uid(1), "Webhook: Booking Created", "n8n-nodes-base.webhook", 2, [0, 0], { httpMethod: "POST", path: "booking-created", responseMode: "onReceived", options: {} }, { webhookId: "e2000000-0000-4000-8000-000000000001" }),
  n(uid(2), "Compute Reminder Times", "n8n-nodes-base.code", 2, [240, 0], { jsCode: planJs }),
  n(uid(3), "Wait Until Send Time", "n8n-nodes-base.wait", 1.1, [480, 0], { resume: "specificTime", dateTime: "={{ $json.sendAt }}" }),
  n(uid(4), "Is SMS?", "n8n-nodes-base.if", 2.2, [720, 0], {
    conditions: { options: { caseSensitive: true, leftValue: "", typeValidation: "strict", version: 2 }, conditions: [{ id: "f2000000-0000-4000-8000-000000000001", leftValue: "={{ $json.channel }}", rightValue: "sms", operator: { type: "string", operation: "equals" } }], combinator: "and" },
    options: {},
  }),
  n(uid(5), "Send SMS (Gateway)", "n8n-nodes-base.httpRequest", 4.2, [960, -100], { method: "POST", url: "https://sms.example.com/v1/messages", sendBody: true, specifyBody: "json", jsonBody: "={{ JSON.stringify({ to: $json.to, text: $json.text }) }}", options: {} }),
  n(uid(6), "Send Email", "n8n-nodes-base.emailSend", 2.1, [960, 100], { fromEmail: "studio@example.com", toEmail: "={{ $json.to }}", subject: "={{ $json.subject }}", text: "={{ $json.text }}", options: {} }),
  n(uid(7), "Log Reminder", "n8n-nodes-base.supabase", 1, [1200, 0], { operation: "create", tableId: "booking_reminders_log", fieldsUi: { fieldValues: [{ fieldId: "booking_id", fieldValue: "={{ $('Wait Until Send Time').item.json.bookingId }}" }, { fieldId: "kind", fieldValue: "={{ $('Wait Until Send Time').item.json.kind }}" }, { fieldId: "status", fieldValue: "sent" }] } }),

  n(uid(11), "Schedule: Hourly Stock Check", "n8n-nodes-base.scheduleTrigger", 1.2, [0, 360], { rule: { interval: [{ field: "hours", hoursInterval: 1 }] } }),
  n(uid(12), "Get Low-Stock Rows", "n8n-nodes-base.supabase", 1, [240, 360], { operation: "getAll", tableId: "low_stock_view", returnAll: true }),
  n(uid(13), "Build Alert", "n8n-nodes-base.code", 2, [480, 360], { jsCode: stockJs }),
  n(uid(14), "Alert Ops (Slack)", "n8n-nodes-base.slack", 2.3, [720, 360], { select: "channel", channelId: { __rl: true, mode: "name", value: "#ops-stock" }, text: "={{ $json.text }}", otherOptions: {} }),
  n(uid(15), "Record Alert", "n8n-nodes-base.supabase", 1, [960, 360], { operation: "create", tableId: "low_stock_alerts", fieldsUi: { fieldValues: [{ fieldId: "message", fieldValue: "={{ $json.text }}" }] } }),
];
const links = [
  ["Webhook: Booking Created", "Compute Reminder Times"],
  ["Compute Reminder Times", "Wait Until Send Time"],
  ["Wait Until Send Time", "Is SMS?"],
  ["Is SMS?", "Send SMS (Gateway)", 0],
  ["Is SMS?", "Send Email", 1],
  ["Send SMS (Gateway)", "Log Reminder"],
  ["Send Email", "Log Reminder"],
  ["Schedule: Hourly Stock Check", "Get Low-Stock Rows"],
  ["Get Low-Stock Rows", "Build Alert"],
  ["Build Alert", "Alert Ops (Slack)"],
  ["Alert Ops (Slack)", "Record Alert"],
];
const connections = {};
for (const [from, to, out = 0] of links) {
  connections[from] ??= { main: [] };
  while (connections[from].main.length <= out) connections[from].main.push([]);
  connections[from].main[out].push({ node: to, type: "main", index: 0 });
}
const n8n = {
  name: "Booking reminders + low-stock alert (DEMO)",
  nodes,
  pinData: {},
  connections,
  active: false,
  settings: { executionOrder: "v1", timezone: "Asia/Kuala_Lumpur" },
  versionId: "00000000-0000-4000-8000-000000000002",
  meta: { templateCredsSetupCompleted: false, note: "Demo blueprint with example.com endpoints and no credentials. Add your own after import." },
  tags: [],
};
writeFileSync("public/blueprints/booking-reminders-n8n.json", JSON.stringify(n8n, null, 2) + "\n");



/* ------------------------------ Make ------------------------------ */
const pos = (x, y) => ({ designer: { x, y } });
const http = (id, url, data, x, y, extra = {}) => ({
  id, module: "http:ActionSendData", version: 3, parameters: { handleErrors: true, useNewZLibDeCompress: true },
  mapper: { url, method: "post", headers: [], qs: [], bodyType: "raw", parseResponse: true, contentType: "application/json", data, timeout: "", rejectUnauthorized: true, followRedirect: true, gzip: true },
  metadata: pos(x, y), ...extra,
});
const queue = (id, kind, expr, x, y) => ({
  id, module: "datastore:AddRecord", version: 1, parameters: { datastore: null },
  mapper: { key: `{{1.bookingId}}-${kind}`, data: { booking_id: "{{1.bookingId}}", kind, send_at: expr, status: "queued" }, overwrite: true },
  metadata: pos(x, y),
});
const make = {
  name: "Booking reminders + stock alert (DEMO)",
  flow: [
    { id: 1, module: "gateway:CustomWebHook", version: 1, parameters: { hook: null, maxResults: 1 }, mapper: {}, metadata: { designer: { x: 0, y: 0 }, restore: { parameters: { hook: { label: "Choose or create a webhook" } } } } },
    {
      id: 2, module: "builtin:BasicRouter", version: 1, mapper: null, metadata: pos(300, 0),
      routes: [
        {
          flow: [
            { id: 3, module: "email:ActionSendEmail", version: 7, parameters: { account: null }, filter: { name: "Booking created", conditions: [[{ a: "{{1.type}}", b: "booking_created", o: "text:equal" }]] }, mapper: { to: ["{{1.email}}"], subject: "Booking confirmed", html: "<p>Your session is confirmed. Add it to your calendar from your booking page (demo).</p>" }, metadata: pos(600, -200) },
            queue(4, "email_24h", '{{formatDate(addHours(parseDate(1.startsAt; "YYYY-MM-DDTHH:mm:ssZ"); -24); "YYYY-MM-DDTHH:mm:ssZ")}}', 900, -200),
            queue(5, "sms_2h", '{{formatDate(addHours(parseDate(1.startsAt; "YYYY-MM-DDTHH:mm:ssZ"); -2); "YYYY-MM-DDTHH:mm:ssZ")}}', 1200, -200),
            queue(6, "followup", '{{formatDate(addHours(parseDate(1.startsAt; "YYYY-MM-DDTHH:mm:ssZ"); 3); "YYYY-MM-DDTHH:mm:ssZ")}}', 1500, -200),
          ],
        },
        {
          flow: [
            { id: 7, module: "slack:CreateMessage", version: 4, parameters: { __IMTCONN__: null }, filter: { name: "Stock low", conditions: [[{ a: "{{1.type}}", b: "stock_updated", o: "text:equal" }, { a: "{{1.quantity}}", b: "{{1.low_stock_threshold}}", o: "number:lessorequal" }]] }, mapper: { channelType: "name", channelWType: "list", channelId: "#ops-stock", text: "Low stock: {{1.product_name}} @ {{1.branch_name}} — {{1.quantity}} left (threshold {{1.low_stock_threshold}})." }, metadata: pos(600, 200) },
            http(8, "https://db.example.com/rest/v1/low_stock_alerts", '{"message":"Low stock: {{1.product_name}} @ {{1.branch_name}} ({{1.quantity}} left)"}', 900, 200),
          ],
        },
      ],
    },
  ],
  metadata: {
    instant: true, version: 1,
    scenario: { roundtrips: 1, maxErrors: 3, autoCommit: true, autoCommitTriggerLast: true, sequential: false, slots: null, confidential: false, dataloss: false, dlq: false, freshVariables: false },
    designer: { orphans: [] },
    zone: "eu1.make.com",
    notes: [
      "Demo blueprint with example.com endpoints. Re-select connections and the data store after import.",
      "Reminders are queued in a data store; a companion scheduled scenario (every 15 min) sends records whose send_at has passed, because Make's sleep is capped.",
    ],
  },
};
writeFileSync("public/blueprints/booking-reminders-make.json", JSON.stringify(make, null, 2) + "\n");
console.log("wrote booking n8n + make blueprints");
