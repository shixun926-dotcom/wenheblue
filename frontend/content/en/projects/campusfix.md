---
title: CampusFix — campus repair platform
slug: campusfix
lang: en
summary: A repair and work-order system for ten thousand students, turning paper logs into a traceable loop.
stack: [Java 17, Spring Boot 3.5, MyBatis-Plus, MySQL 8, Vue 3]
role: Solo developer (backend focus)
period: 2026.03 – 2026.05
status: completed
cover: /assets/covers/campusfix.jpg
coverTitle: CampusFix
coverSubtitle: Paper repair logs, turned into a traceable loop
coverNote: 10 states · 4 roles · 31 open tickets
coverPosition: center 22%
repo: https://github.com/shixun926-dotcom
order: 2
---

## The problem

Repairs used to happen on paper plus a WeChat group. A student posts "tap leaking in building 3", the dorm manager screenshots it to a technician, and nobody closes the ticket afterwards. Three things followed: the same fault got reported five times, nobody knew which ticket was urgent, and the year-end summary was assembled by scrolling chat history.

The scale is small — about 10,000 students, 100 technicians, 20 orders a day. At that size, many "standard practices" are over-engineering.

## Trade-offs

**A modular monolith, not microservices.** Daily traffic cannot justify the operational cost of splitting services. Four modules — orders, users, notifications, statistics — in one process, with boundaries held by package structure and interfaces.

**A hard-coded state machine.** Letting the facilities team define their own workflow sounded flexible, but what they actually wanted was to change priority. Configurable workflows explode the state space. The fixed path is: pending → dispatched → in progress → awaiting sign-off → done / cancelled.

**Deduplication on the submit side.** A repeat report for the same location within 30 minutes merges into the existing ticket and shows "3 people reported this". Rejecting it would only make the student try again.

## Implementation notes

- Ticket numbers are date + building code + daily sequence, so they can be read out loud
- Every transition is written to one transition table with actor, time and note
- Uploads are resized to 1280px on the long edge, capped near 300KB
- Dispatch prefers the same building, then the technician with the fewest open tickets
- All outbound calls (SMS, WeCom) fail soft: logged, never blocking

## Outcome

Around 20 orders a day, duplicate reports down from five a day to two a week. The real gain is traceability: the year-end report became one SQL query.

Two lessons. Notifications shipped three weeks late, so technicians kept working from WeChat and the system was only a record. And the "awaiting sign-off" state was dead on arrival — students never come back to confirm, so it became an automatic completion after seven days. **Any step that requires the user to return and act should assume they will not.**
