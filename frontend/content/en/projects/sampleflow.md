---
title: SampleFlow — sample tracking for testing labs
slug: sampleflow
lang: en
summary: A lifecycle management system for test samples: registration → QR code → storage → transfer → testing → review → report, with four independent state machines, each owning one segment so nobody can skip a step.
stack: [Java 17, Spring Boot 3, MyBatis-Plus, MySQL 8, Vue 3, Element Plus, ZXing]
role: Solo developer (full stack)
period: 2026.11 – 2026.12
status: completed
cover: /assets/covers/sampleflow.jpg
coverTitle: SampleFlow
coverSubtitle: Every sample has a way in and a way out
coverNote: 20 tables · 5 roles · 4 state machines
coverPosition: center 30%
repo: https://github.com/shixun926-dotcom/SampleFlow
order: 5
---

## Where the chain usually breaks

Sample movement in a testing lab reads like one sentence on paper: register, test, report. Split open, it is seven segments: receiving and registration → QR issuance → storage → handover → test task → result review → report generation.

**Where does it break?** Usually not because one segment is impossible to build, but because there are no constraints between segments. A sample gets a test task before it is in storage; a report goes out before the result is reviewed; during handover the receiver and the recorded handler do not match. Each step looks reasonable in isolation; strung together, they are all holes.

So the point of this system is not to render seven pages. It is to **make an illegal ordering technically impossible.**

## Four state machines, one segment each

Samples, test tasks, result reviews and sample handovers each get their own state machine, and none of them can reach into another's territory.

```text
Sample:  pending reg → pending storage → in storage → pending assign → pending test
                            ↑                            ↓
                            └──── rejected ←──────────────┘
                                → testing → pending review → completed

Task:    pending → in progress → submitted → completed
                        ↑              ↓
                        └── rejected ←┘
```

Every enum implements `canTransitTo`, and any illegal transition is rejected in the service layer.

Two bugs here are worth recording.

**One: the sample froze after review approval.** Approving a result pushed the sample from "pending review" to "pending review" — itself, which threw. The real reason: a sample may carry several test tasks, and **the sample can only advance to completed once every task is done**. Single-task samples complete at once; multi-task samples wait for the last one.

**Two: creating a task failed with "illegal transition: in storage → pending test".** The enum encoded in-storage → pending-assign → pending-test as two steps, but in the business, creating the task *is* the assignment — the intermediate state was a detour. The fix allows in-storage → pending-test directly: **the enum serves the business semantics, not the other way around.**

## QR credentials: scanning is more than reading an ID

Registering a sample issues a QR credential, and scanning it reveals the sample's details. But "it scans and shows something" and "it scans within a security boundary" are different things.

A credential is its own entity with a validity period (30 days by default), a scan limit (100 by default), a state machine (active / expired / revoked / exhausted), and support for revocation and re-issue.

Replay protection uses a `nonce`: every scan request must carry a one-time random string that the server atomically reserves. A second submission of the same nonce is rejected outright.

There is one trade-off that is easy to miss: **anonymous scans return only basic information, never sensitive data.** A logged-in user additionally receives the credential number and business ID; an anonymous user gets neither. That keeps the scan page safe to expose anywhere public without leaking sample details.

Rate limiting is the last line of defence: 60 requests per minute per key on a sliding window.

## Permissions at the method level

Five roles — system administrator, sample administrator, tester, reviewer and lab lead. Permissions are declared with method-level `@PreAuthorize`, not by hiding buttons in the UI.

Hiding a button only handles what the user cannot see; it does nothing about what the user can call directly. That layer has to be enforced on the server, and it was tested: a tester changing a sample's status gets a 403.

The same entities carry **optimistic locks** (`@Version`). In a lab, two people touching the same record at once is normal, and without a version column the later write silently overwrites the earlier one.

## Attachments bound to results

The result page needs uploaded attachments — raw measurements, chromatograms. But `file_record.biz_id` is NOT NULL, and at upload time the result ID does not exist yet.

The fix is not a schema change but a **re-binding**: uploads attach to the task ID first, and on submission the `file_record` row moves from "result attachment + task ID" to "test result + result ID". Submission verifies that the attachment belongs to this user, to this task, and has not been bound to another result.

Skipping this leads to a concrete failure: one set of raw data can be attached to a different task, and the reviewer ends up looking at a result that does not match its source data. **An attachment not bound to its result is not an attachment.**

## One command to run

The backend serves the built frontend on port 8080, so `mvn spring-boot:run` followed by opening 8080 gives you the whole application. Static resources load in priority order: the `sampleflow-frontend/dist` directory, then `classpath:/static/` inside the jar.

The value shows up most clearly in demos and handovers: **the other side needs no Node, no second service, and no knowledge of where the frontend lives.**

The cost is that frontend hot-reload needs a separate `npm run dev` — hot reload and one-command startup cannot both have their cake. That trade-off was deliberate.

## Visual language: neutral decoration, colour only for meaning

The interface follows the Slate monochrome spec: visual order is built from lightness, weight and area rather than hue.

In practice: status tags are a grey background with a semantic dot, the sidebar is a dark gradient with a solid white selected state, primary buttons are dark neutral, and destructive actions are white with red text. The blue, green and orange in the charts are ECharts defaults, confined to data visualisation and carrying no meaning of their own.

## Status

Core development is complete: 20 tables, 5 roles, 13 pages and four state machines all in place, front-end and back-end builds pass, and the end-to-end loop — register → store → create task → start → submit → review → generate report — is verified.

Additions since the first version:

- **Report PDF is done**: using OpenPDF (LGPL/MPL dual-licensed, sidestepping iText's AGPL commercial-licensing risk), reports are rendered to PDF at generation time and written to OSS or local storage, with an authenticated download endpoint and a download button in the UI.
- **WeChat mini program MVP is done**: a native mini program carries mobile scan verification (scan / login binding / profile), backed by new `/api/mini/*` endpoints and the `sys_wx_binding` table. On the web, camera scanning was narrowed to "type a token to query" as planned.
- **Barcode credentials**: CODE_128 barcodes are supported alongside QR codes, both sharing the same state machine and replay protection.
- **OSS actually wired up**: uploads default to OSS and fall back to local storage when no key is configured, switchable in both directions.

Remaining polish (none blocking the main flow): no automated tests yet, the mini program's write actions (state transitions / task start / result submission) are not implemented, and Redis is only a dependency with no real use case wired up. These are follow-up items and do not change the "core development complete" status.
