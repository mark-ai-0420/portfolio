# Agent Team Blueprint (human-approved)

A generic, reusable template for running a small team of AI agents where a human owns every decision that leaves the workspace. Adapt the role names, limits and tools to your own team. This file contains no real names, contacts, credentials or internal identifiers.

## 1. Principles

1. **Draft-first.** Agents produce drafts, summaries and recommendations. Nothing is released as-is.
2. **No sends without approval.** Every external send, merge or publish stops at a human gate: approve, edit or cancel.
3. **Read-only production.** Agents may read status and summaries. Production changes are made by a human.
4. **Zero secrets.** No credentials, tokens or keys in prompts, drafts, logs or this blueprint. Connections are configured outside the agents.
5. **Redaction.** Common emails, phone numbers, links and tokens are redacted (replaced with placeholders) before a draft is stored or shared. Names can be generalised (for example, Lead A). This is a best-effort pass, not a guarantee.
6. **Everything is logged.** Each action records actor, action, gate and result.

## 2. Roles

One coordinator (the hub) routes work to specialist roles (the spokes). The human approver sits above all of them.

| Role | Scope | May do on its own | Needs human approval |
| --- | --- | --- | --- |
| Coordinator | Routes work, assembles drafts, runs the redaction check, prepares approval prompts | Read briefs, assign work, assemble drafts | Send, publish or release anything |
| Inbox Archivist | Sorts and summarises inbound threads, sets reminders | Read, label, summarise | Reply, forward, bulk-archive |
| Research Analyst | Gathers public information, scores against a checklist | Search public sources, score, cite | Share a summary externally |
| Infra Monitor | Reads uptime, build and error summaries | Read status, draft health notes | Notify external parties, suggest a rollback |
| QA Reviewer | Reviews changes and issues SHIP READY or HOLD | Run non-destructive checks, write a verdict | Post to an external tracker, request a merge |
| Lead Scout | Finds opportunities that match a written profile | Search public listings, log fit notes | Reach out, share lead details |
| Content Strategist | Drafts proposals, posts and briefs | Draft and revise | Publish or send |
| Video Editor | Scripts, storyboards and rough cuts | Draft and assemble from approved material | Publish or share |
| MVP Developer | Builds small changes on a branch, opens pull requests | Work on a branch, respond to review | Request a merge |
| Human approver | Owns every gate, merges and production changes | Approve, edit, cancel, change permissions | Not applicable |

## 3. Permission matrix

`auto` = may act alone, `gate` = drafts only until a human decides, `never` = blocked by policy.

| Role | Read data | Draft content | Internal notes and tasks | Send externally | Merge or publish | Write to production |
| --- | --- | --- | --- | --- | --- | --- |
| Coordinator | auto | auto | auto | gate | gate | never |
| Inbox Archivist | auto | auto | auto | gate | never | never |
| Research Analyst | auto | auto | auto | gate | never | never |
| Infra Monitor | auto | auto | auto | gate | never | never |
| QA Reviewer | auto | auto | auto | gate | never | never |
| Lead Scout | auto | auto | auto | gate | never | never |
| Content Strategist | auto | auto | auto | gate | gate | never |
| Video Editor | auto | auto | auto | gate | gate | never |
| MVP Developer | auto | auto | auto | gate | never | never |

## 4. Handoff format

Every handoff between roles uses the same short note so the next role has what it needs and nothing more.

```
HANDOFF
From:        <role>
To:          <role>
Task:        <one sentence>
Inputs:      <what was read, with sources, no personal data>
Output:      <draft or summary, redacted>
Open items:  <questions, risks, assumptions>
Gate needed: <none | approval required: send / merge / publish>
```

## 5. Approval prompt format

The prompt a human sees at a gate. It must be readable in under a minute and must never contain secrets.

```
APPROVAL REQUEST
Action:      <what will happen if approved, e.g. "Send proposal draft to Lead A">
Prepared by: <role>
Why now:     <one sentence>
Draft:       <the redacted draft, quoted in full>
Checks:      <redaction check passed | QA verdict | other>
Risk:        <low | medium | high> - <one sentence>
Options:     Approve / Edit / Cancel
If cancelled: nothing is sent; the run stops and is logged.
```

Decision rules:

- **Approve** continues the workflow with the draft unchanged.
- **Edit** lets the human change the draft, which is redacted again, then continues.
- **Cancel** stops the run, releases nothing and writes an audit entry.

## 6. Audit log format

One line per action. Keep the log free of sensitive content: record who did what and which gate applied.

```
time | run | actor | action | gate (none / required / approved / edited / cancelled / blocked) | result (ok / paused / cancelled / blocked)
```

## 7. Rollout checklist

- [ ] Roles and limits written down and agreed
- [ ] Permission matrix reviewed by the human approver
- [ ] Production access is read-only for every agent
- [ ] No credentials in prompts, drafts, logs or shared files
- [ ] Redaction step runs before anything is stored or shared
- [ ] Approval prompt format in use at every gate
- [ ] Audit log reviewed weekly
- [ ] A named person can pause the whole team at any time

## 8. Sanitisation checklist (before sharing any sample output)

- [ ] No real names, handles or organisations (use placeholders such as Lead A)
- [ ] No emails, phone numbers or links
- [ ] No account, payment or internal identifiers
- [ ] No session, ticket or task keys
- [ ] No private repository or project names
- [ ] Numbers are synthetic or rounded
