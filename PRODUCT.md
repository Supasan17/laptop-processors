# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML/CSS/JS: `index.html`, `styles.css`, `app.js`. No build step, no framework. Served locally with `python -m http.server 5178`.

## Users

People choosing a laptop who want plain-language help working out which processor fits how they use a computer. They aren't assumed to know the jargon (P-cores, TOPS, process nodes).

## Product Purpose

Die Shot is a one-page field guide to current laptop processors from Apple, Intel, AMD and Qualcomm. It explains what's inside a chip, compares the current lineup on verifiable specs, and recommends a chip from three questions (main task, OS, battery vs. performance).

It's mainly a portfolio/showcase piece: its success is how well it shows design craft, recreating the style of a dark, lime-accented SaaS landing page seen in an Instagram reel, applied to a new subject. It still has to read as a credible, useful guide for buyers.

## Positioning

An independent explainer that sticks to manufacturer-published specs and explains what they mean, instead of ranking chips by benchmark scores or pushing purchases.

## Capabilities and Constraints

- Interactive die map that explains each SoC block (P/E cores, cache, GPU, NPU, media engine, memory controller, I/O).
- Spec table of 10 chips, filterable by maker and sortable by core count and NPU TOPS.
- NPU TOPS chart with the 40-TOPS Copilot+ threshold marked.
- Use-case tiers (Everyday / Creator / Workstation).
- Three-question chooser, computed client-side. Nothing is stored and there's no sign-up.
- Data is as of mid-2026 and maintained by hand in `app.js`.
- No binding constraints on routes, deployment or monetization so far (user said "nothing specific").

## Evidence on Hand

- Spec data comes from manufacturer launch figures (cores, core layout, GPU, NPU TOPS, process node). Apple hasn't published an M5 TOPS figure, so it shows as n/a.
- There are no benchmark scores, prices, testimonials or user counts. Future work must not invent them.
- Chipmaker logos aren't used. Makers appear by name only.

## Product Principles

1. Explain, don't hype: every spec on the page comes with a plain-language meaning.
2. Only verifiable numbers. If a figure isn't published, say so instead of estimating.
3. Recommend by use case, not by brand.
4. Showcase-grade craft: the page has to hold up as a portfolio piece.
