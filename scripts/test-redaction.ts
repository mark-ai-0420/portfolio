// Unit-style checks for redact(). Run: npm run validate:redaction
import { redact, startRun, saveEditGate, buildCard } from "../src/lib/agency-demo/engine.ts";

let fails = 0;
function check(name: string, ok: boolean, extra = "") {
  if (!ok) fails += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${extra ? " — " + extra : ""}`);
}

const cases: { name: string; input: string; label: string; absent?: string[] }[] = [
  { name: "https URL", input: "see https://secret.example.org/x?token=abc then go", label: "link", absent: ["secret.example", "token=abc"] },
  { name: "any scheme:// (ftp)", input: "fetch ftp://files.example.com/a", label: "link", absent: ["ftp://", "files.example"] },
  { name: "any scheme:// (viber)", input: "open viber://chat?number=%2B639267357919", label: "link", absent: ["viber://", "%2B"] },
  { name: "bare domain + TLD", input: "visit secret.example.org today", label: "link", absent: ["secret.example.org"] },
  { name: "obfuscated email [at]", input: "jane [at] realmail.test please", label: "email", absent: ["realmail", "[at]"] },
  { name: "obfuscated email (at)", input: "jane (at) realmail.test please", label: "email", absent: ["realmail", "(at)"] },
  { name: "obfuscated email fullwidth ＠", input: "jane＠realmail.test please", label: "email", absent: ["realmail", "＠"] },
  { name: "obfuscated email at … dot", input: "write jane at realmail dot test please", label: "email", absent: ["realmail", " at "] },
  { name: "standard email", input: "reach me at someone@realmail.test thanks", label: "email", absent: ["someone@"] },
  { name: "landline (02) 8123 4567", input: "call (02) 8123 4567 tomorrow", label: "phone", absent: ["8123", "(02)"] },
  { name: "IPv4", input: "server 192.168.1.10 is up", label: "ip", absent: ["192.168"] },
  { name: "%2B-encoded phone", input: "number=%2B639123456789 is the line", label: "phone", absent: ["639123", "%2B"] },
  { name: "leftover 63 prefix (grouped)", input: "call 63 912 345 6789 next", label: "phone", absent: ["912 345"] },
  { name: "leftover 63 prefix (plain)", input: "id 639123456789 maybe", label: "phone", absent: ["639123456789"] },
  { name: "common token (sk- prefix)", input: "key sk-live-abcdefghijklmnopqrstuvwxyz1234", label: "secret", absent: ["sk-live"] },
  { name: "common token (JWT)", input: "tok eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4ifQ.abcdeffghijklmnopqrstuvw", label: "token", absent: ["eyJ"] },
  { name: "common token (long hex)", input: "secret deadbeefdeadbeefdeadbeefdeadbeefdeadbeef", label: "token", absent: ["deadbeefdeadbeef"] },
  { name: "bare 10-digit mobile starting with 9", input: "call 9123456789 next", label: "phone", absent: ["9123456789"] },
  { name: "shortener bit.ly", input: "see bit.ly/abc123 please", label: "link", absent: ["bit.ly", "abc123"] },
  { name: "shortener t.me", input: "see t.me/demo please", label: "link", absent: ["t.me/demo"] },
  { name: "shortener youtu.be", input: "watch youtu.be/dQw4w9wg please", label: "link", absent: ["youtu.be"] },
  { name: "shortener goo.gl", input: "open goo.gl/maps please", label: "link", absent: ["goo.gl"] },
  { name: "16-digit card no separators", input: "pay 4111111111111111 today", label: "card", absent: ["4111111111111111"] },
  { name: "16-digit card spaces", input: "pay 4111 1111 1111 1111 today", label: "card", absent: ["4111", "1111"] },
  { name: "16-digit card dashes (includes last group)", input: "pay 4111-1111-1111-9999 today", label: "card", absent: ["4111", "9999"] },
];

for (const c of cases) {
  const r = redact(c.input);
  const has = r.text.includes(`[${c.label} redacted]`);
  const leaked = (c.absent ?? []).filter((x) => r.text.includes(x));
  check(c.name, r.count >= 1 && has && leaked.length === 0, leaked.length ? `leaked ${leaked.join(", ")} → ${r.text}` : `count=${r.count}`);
}

check("ISO date is not a phone or token", redact("when 2026-12-04T02:30:00.000Z happens").count === 0);
check("generic 'Lead A' is left alone", redact("Hi Lead A, happy to help next week.").count === 0);

const first = redact("Hi Lead A, email someone@realmail.test or +63 912 345 6789, https://secret.example.org/x");
const second = redact(first.text);
check("first pass counts redactions", first.count === 3, `count=${first.count} text=${first.text}`);
check("second pass on already-redacted text is 0", second.count === 0, `count=${second.count}`);
check("combined passes (what the output card should show) is not 0", first.count + second.count === 3);

const started = startRun("lead", false, "Run 1");
// Jump to a gate-shaped run and apply an edit with PII
const gated = { ...started.run, status: "gate" as const, idx: started.run.steps.findIndex((s) => s.kind === "gate"), gateDraft: "please review" };
const edited = saveEditGate(gated, "Hi Lead A, email someone@realmail.test or +63 912 345 6789, details at https://secret.example.org/x and also jane [at] realmail.test.");
const card = buildCard(edited.run, "edited", "2026-12-04T03:00:00.000Z");
check("saveEdit + buildCard counts both passes (not 0)", card.redactions > 0, `redactions=${card.redactions}`);
check("output card has no leftover PII", !/realmail|912 345|secret\.example/.test(card.md), card.md.slice(0, 240));
check("card markdown reports the same total", card.md.includes(`Redaction removed ${card.redactions} item`), "");

if (fails) {
  console.error(`\n${fails} FAIL`);
  process.exit(1);
}
console.log("\nredaction checks OK");
