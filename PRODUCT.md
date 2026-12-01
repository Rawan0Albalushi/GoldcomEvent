# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The primary user is an exhibition visitor standing at a Goldcom booth touchscreen. They try one of three experiences, see the live gold price, and can download the Goldcom app. Staff administration is a separate audience on `/admin` and is outside the visitor kiosk.

## Product Purpose

Goldcom Event is the booth kiosk for جولدكم. It gives a passer-by a short, self-serve demonstration: a timed gold maze, a gold-acquisition journey, and an investment simulation based on Goldcom prices, plus the current gram price and a QR code for the app. Success means a visitor understands the offer, completes an experience, and leaves with the app.

## Positioning

The booth runs the visitor's own inputs against Goldcom's live and historical gram prices, then shows a personal result: maze rank, accumulated bars, or what monthly grams would be worth today. A generic gold-price display cannot produce that result.

## Operating Context

A landscape or portrait touch kiosk in an exhibition hall, Arabic and English, with an idle return to the home screen. The visitor may switch language, enter full screen, and move among home, maze, journey, and investment without staff. Content, prices, game rules, and copy are loaded from the Laravel API.

## Capabilities and Constraints

Visitor routes stay `/`, `/maze`, `/journey`, and `/invest`. Keep the existing copy, both languages, form rules, maze play, journey controls, investment simulation, live prices, QR download, idle timeout, and wide/tall layout modes. The Goldcom logo stays. The admin console is unchanged in this pass. The official brand-book palette and specified typefaces are not a binding constraint for the visitor screens. The current visitor look was rejected as traditional and unprofessional.

## Brand Commitments

Name: جولدكم / Goldcom. Logo files: `frontend/public/brand/logo/goldcom-wide-white.png`, `goldcom-wide-black.png`, and `goldcom-wordmark.png`. Voice stays the existing Arabic and English interface copy. No new commercial claims.

## Evidence on Hand

Real product copy lives in `frontend/src/i18n/messages.ts`. Prices, maze results, and content come from the API. Do not invent testimonials, customer counts, yields, or store ratings.

## Product Principles

- A standing visitor must see the price and the three experiences without instruction.
- Touch targets and bilingual layout (Arabic RTL and English LTR) stay first-class.
- Numbers are the product: prices, grams, time, and rank stay legible at a glance.
- Demonstration figures are for the booth, never presented as investment advice.
- The visual system may change; the tasks may not.
