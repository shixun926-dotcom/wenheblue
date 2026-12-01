---
title: DhuStore — campus mall
slug: dhustore
lang: en
summary: A separated-front-and-back mall for campus life — people buy, people sell, admins review and run it, and every block on the homepage is configured rather than coded.
stack: [Java 17, Spring Boot 4.1, MyBatis, MySQL 8, Vue 3, Aliyun OSS]
role: Solo developer (full stack)
period: 2026.10 – 2026.12
status: completed
cover: /assets/covers/dhustore.jpg
coverTitle: DhuStore
coverSubtitle: People buy, people sell, admins review
coverNote: Listings review · configurable home · OSS uploads
coverPosition: center 18%
repo: https://github.com/shixun926-dotcom/DhuStore
order: 3
---

## What is actually hard in a mall

Product lists and detail pages are grunt work. The parts that break are these four: whether the money is computed in one place, whether the same order can be placed twice, how user-submitted listings enter the catalogue, and whether changing the homepage banner needs a deploy.

Each of them is reduced to a single exit point.

## One calculator for money

`PricingService` is the only place that computes money, and **checkout preview and real ordering call the same method**. Line totals are recomputed server-side from the current price — client-submitted amounts are ignored. Shipping is threshold-based (free over ¥99, otherwise ¥10). Coupons must satisfy both a minimum spend and an applicable scope, and the discount is capped at the applicable subtotal so an order can never go negative.

The client does no arithmetic; it renders what the server returns.

## Idempotent checkout

Opening checkout issues a one-time `submitToken` (stored in `order_submit_token`) which is returned with the submit request. A network retry, a double click, or going back and submitting again produces exactly one order; a consumed or expired token is rejected.

## A submitted listing is not a product

The rule is that applications and products are separate tables:

```
forms + 1–9 images
      ↓  product_apply / product_apply_image
      ↓
   admin review
   ├─ reject: keep the record and the reason
   └─ approve (one transaction): create product → copy images
                                 → write seller_id
```

Approval is a single transaction: if copying images fails, the product is rolled back. An application that has already been reviewed cannot be reviewed twice (business code `2005`). Nothing a user submits ever sits half-way inside the live catalogue.

## Stock and cart boundaries

- Add-to-cart and quantity changes are capped by current stock on the server, not by the input widget;
- `uk_user_product` on `cart_item` plus `INSERT ... ON DUPLICATE KEY UPDATE` keeps one row per user per product;
- Deleted, delisted or sold-out rows are greyed out and excluded from checkout via a join, so they neither count toward the total nor block the order; the checkout page reports how many rows were excluded;
- Stock deduction and order creation share one transaction; cancellation returns the stock.

Buy-now is a separate source of lines that reuses the same pricing and deduction logic without touching the cart — the earlier "silently add to cart, then check out" approach used to sweep up whatever else was in the cart.

## The homepage belongs to operations

Carousel (up to five), promo slots and category cover cards all come from configuration tables behind an API, so changing them needs no deploy. With nothing configured, the page falls back to live products instead of showing an empty shell. Flash sales work the same way.

## The rest

- Auth: stateless JWT with roles (guest / user / admin); SMS-code login via Aliyun, with an account created on first login;
- Images: OSS with a local-disk fallback, validated by extension, magic number and size, 1–9 per listing;
- Messaging: WebSocket pushes order events, with unread badges in the sidebar and header;
- Flow: cart or buy-now → checkout → cashier → ship → receive → after-sales review.

## Status

Runs locally and in a course demo environment; not publicly deployed. The cover above is a live capture of the admin dashboard. The API list, state machine and business codes are documented in the repository README.
