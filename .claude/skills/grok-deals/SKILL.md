---
name: grok-deals
description: >-
  Write ready-to-paste Grok Imagine video prompts for the 5 best live deals on ubottega.com: one
  short clip per product (made from the product photo), plus an intro and an ending clip, captions
  for Instagram/Pinterest and TikTok, and the photo links. Use when the owner says "/grok-deals",
  "Grok prompts", "make a Grok video of the top 5 deals", "5 best Amazon deals video", or wants
  today's deals turned into AI video prompts. Options: a category (her, him, kids, under-25, tech…),
  a price cap, or a minimum discount.
---

# Grok prompts for the 5 best deals

1. Run the generator (it reads the live site, so it needs no keys):

   ```bash
   node tools/grok-prompts.mjs                       # Top 100, under $60, 40%+ off
   node tools/grok-prompts.mjs --category her        # For Her list
   node tools/grok-prompts.mjs --category under-25 --min-off 50
   ```

   It picks the biggest markdowns with **one product per type** (so not five watches), and saves
   `marketing/grok/<date>.md`.

2. Read the picks before showing them. Swap any that are poor video subjects (books, replacement
   parts, adult items, near-duplicates) by re-running with other options, or edit the file by hand.
   Gift-friendly variety does best.

3. Show the owner the table and the prompts. Keep the clip prompts free of on-screen text: Grok
   garbles words, so prices and names are added in the edit afterwards.

4. When she sends the Grok clips back, stitch them with the house style from the `deal-video`
   skill: price tags, captions, sound effects (no music unless asked), the ubottega.com end card for
   Instagram/Pinterest, and a no-link, no-price version for TikTok (orange-cart wording only for
   TikTok Shop products).

## Rules

- Prices change fast: say the prices were pulled live and should be re-checked before posting.
- No fabricated reviews or first-person "I tried it" claims. No medical or results claims.
- AI-generated label on when posting. TikTok posts never mention the website, Amazon or "link in bio".
- Commit the generated file only if she wants a record; the script itself is already in the repo.
