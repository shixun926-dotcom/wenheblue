---
title: CharityChain — on-chain proof for donations
slug: charitychain
lang: en
summary: A blockchain proof-of-record platform for charitable giving: every donation, purchase and expense is written to a contract, so anyone can check whether a record was altered afterwards.
stack: [Solidity 0.8, Spring Boot 3.5, MyBatis-Plus, MySQL 8, Vue 3, ECharts]
role: Team of three (I owned the contract and the backend foundation)
period: 2026.12
status: developing
cover: /assets/covers/charitychain.jpg
coverTitle: CharityChain
coverSubtitle: Every donation can be traced to where it went
coverNote: 26 contract tests · 46 on-chain records · fully verifiable
coverPosition: center 22%
repo: https://github.com/shixun926-dotcom/CharityChain
order: 4
---

## The problem

The usual complaint about charitable giving is not whether money was donated, but where it ended up. Projects publish screenshots and spreadsheets, and neither can be trusted after the fact — screenshots get edited, tables get rewritten, and nothing can be self-verified.

Blockchain is often treated as a universal fix. In the charity setting it solves one specific thing well: **making it impossible to quietly alter a record after the fact.** Amount, unit price, executing organisation, timestamp — once these are in a contract, any change leaves a trace.

So this project is not "putting charity on-chain". It answers a plainer question: **how does an ordinary donor confirm in a few seconds that their money was not tampered with?**

## Three design trade-offs

**Only digests live on-chain, never business data.** The contract holds no project names, no organisation details, no supporting documents — just amounts, timestamps, related record numbers and one SHA-256 digest. The full record stays in MySQL.

The reason is simple: putting business data on-chain is expensive and slow, and chain data **cannot be deleted**. Charity projects always have voided records, and being unable to remove one from-chain would be a disaster. Keeping only digests inverts the property: the chain proves that a particular string was fixed at a particular moment, while the underlying content remains queryable and correctable.

**MySQL is the single source of truth; the chain only stores proof.** Reads go to MySQL; the chain is written to and used for after-the-fact verification. This runs against the usual "the chain is the truth" claim, but it fits charity: review, withdrawal and correction must happen off-chain. The chain only keeps the receipt.

**Corrections are expressed as reversals, never edits.** A `recordExpense` entry, once written, cannot be modified or deleted. Got the amount wrong? Write a new expense entry whose `reversalOf` points at the original. The original stays on-chain, flagged as reversed.

This is the most important rule in the whole design: **mistakes are part of the business, and the system has to be able to say "this was wrong" instead of pretending it never happened.** Rewriting balances would make history unverifiable; appending only would make balances wrong. So there are two fields — `raisedAmount` (total raised) and `balance` (spendable) — and a reversal only touches the latter.

## Digest consistency: verified three ways

Digest consistency is the technical core. Every record hashes this canonical string:

```
CC|v1|recordType|bizNo|projectNo|amountCent|occurredAtEpochSecond|extra
```

Fixed field order, `|` separators, amounts in cents, timestamps in UTC seconds. Change any one of them and the digest no longer matches.

That string has **three independent implementations**: `DigestService` on the Java side, the seed-data script on the Node side, and the worked examples in the design document. All three must produce the same SHA-256 for the project to mean anything.

```
Java == Node == document vectors   →  all 7 fixed vectors agree
```

The point of being this pedantic is that on-chain verification *is* the product. If the digest algorithm has only one implementation, "the chain agrees" is just the system talking to itself. It only means something when three separately written implementations agree.

## The scheduler: the chain going down must not stop the business

Every donation and expense needs a transaction. The chain node is an external dependency: it times out, errors and restarts. **The chain's availability must not decide the business system's availability.**

So writes go through a task table and a scheduler. The business transaction only persists the row and creates a task; the chain write happens asynchronously.

- **Failures are classified**: permanent failures (bad parameters, illegal state) go straight to DEAD and mark the business record failed; transient failures (timeouts, a busy node) back off exponentially — 5s / 15s / 45s / 135s / 405s, capped at ten minutes.
- **Retries are idempotent.** Each task carries a unique business number and the chain de-duplicates on it, so a retry cannot produce a second record.
- **State converges.** When a chain write fails, PROJECT-type records stop at `PUBLISHING` waiting for an admin to re-push — they never fail silently. In charity, unexplained records about money are unacceptable.

## The frontend: verification for ordinary people

The homepage states the product in one line: **every donation can be traced to where it went.**

After donating, a donor enters their record number on the verification page and the system compares the on-chain and off-chain digests. When they disagree, the page does not simply say "verification failed" — it **shows both canonical strings side by side with the differing field highlighted**, so anyone can see at a glance whether the amount or the timestamp was altered.

## Status and boundaries

The project is still in development. What is done: 26 contract unit tests green, six database constraints verified to reject bad data, 49 consistency checks passing, 58 backend foundation tests passing, 17 browser end-to-end smoke tests passing.

What is not: the backend business modules (auth and users, persistence, projects, donations, expenses, verification and statistics) are still scheduled, and the on-chain link and chain-task writes are not yet wired end to end. In other words, **the demo runs on the mock path** — donation, on-chain polling and chain verification all work, but no chain write actually happens.

Boundaries worth stating plainly:

- **Simulated money only.** No real payment channel, no real fundraising, and on-chain records carry no legal force.
- The donor address on-chain is a **derived address, not a real wallet**.
- The hardcoded network is a local Hardhat / Anvil chain (chainId 31337). A real deployment needs a persistent node — `npx hardhat node` is in-memory and loses all chain data on restart.

One deviation from the design document: it originally specified Spring Boot 3.2.x, but the environment runs JDK 25 and 3.2.x is both unmaintained and unsupported on JDK 25, so **3.5.6** was chosen (API and layering conventions unchanged). The decision was written back into §8.6 and the revision log.

## Where I sat in the team of three

I owned the contract and the backend foundation — `CharityChain.sol` (375 lines, matching §5.3.1 of the design document verbatim), the three-way verification of `DigestService`, and the shared conventions for response bodies, error codes, exceptions, digests and record numbers.

The rest was my teammates' work. That foundation is the interface boundary for three people working together: **once it is fixed, the other two can write business modules without waiting on each other.**
