// Writes ready-to-paste Grok Imagine video prompts for the 5 best live deals on ubottega.com.
// Usage: node tools/grok-prompts.mjs [--category top] [--max-price 50] [--min-off 40] [--out marketing/grok]
// Picks the biggest real markdowns, one product per type (no five watches), and writes one short
// clip prompt per product, plus an intro and an ending clip, captions, and the product photo links.
import { mkdir, writeFile } from 'node:fs/promises';

const arg = (name, dflt) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : dflt; };
const CATEGORY = arg('category', 'top');
const MAX_PRICE = Number(arg('max-price', 60));
const MIN_OFF = Number(arg('min-off', 40));
const OUT = arg('out', 'marketing/grok');
const SITE = 'https://www.ubottega.com';

// Product type -> a short visual scene for the clip. Order matters: first match wins.
const TYPES = [
  ['watch', /\b(watch|smartwatch)\b/i, 'rests on a dark slate surface; the camera slowly orbits as soft light glints across the face and band'],
  ['audio', /\b(earbuds?|headphones?|speaker|ear buds)\b/i, 'sits on a clean desk; the charging case lid pops open and the earbuds lift slightly, with soft blue light pulses'],
  ['camera', /\b(security camera|outdoor camera|doorbell|dash ?cam|trail cam(era)?)\b/i, 'is mounted on a cozy front porch at dusk; its small light blinks on as a light breeze moves a wreath nearby'],
  ['shoes', /\b(slippers?|boots?|shoes|sneakers?|clogs?|loafers?)\b/i, 'sits on a fluffy rug by a crackling fireplace; the camera glides in low as warm light flickers'],
  ['cozy', /\b(blanket|throw|robe|pajama|socks?|hoodie|sweater|cardigan|fleece)\b/i, 'is folded on a sofa near a decorated Christmas tree; it gently unfolds as twinkle lights glow in the background'],
  ['kitchen', /\b(kitchen|mitts?|pan|skillet|knife|mug|coffee|blender|air fryer|cookware)\b/i, 'sits on a bright kitchen counter with flour dust and fresh cookies; steam drifts past in soft morning light'],
  ['beauty', /\b(serum|lotion|cream|perfume|mist|nail|makeup|lash|hair|brush|skincare)\b/i, 'stands on a marble vanity with fresh flowers; soft sparkles drift through warm window light'],
  ['toy', /\b(toy|lego|game|puzzle|plush|kids|monopoly|rc|remote[- ]control)\b/i, 'sits on a playroom floor beside wrapped presents; it gives a playful little hop as confetti falls'],
  ['tech', /\b(webcam|laptop|tablet|charger|mouse|keyboard|monitor|tracker|tile|roku|streaming)\b/i, 'sits on a minimalist desk; the screen or lights wake up with a soft glow as the camera pushes in'],
  ['fashion', /\b(jacket|coat|jeans|shorts|dress|leggings|bag|handbags?|tote|crossbody|purse|wallet|hat|beanie|gloves|scarf|sunglasses|earrings?|necklace|bracelet)\b/i, 'is styled on a soft neutral backdrop; fabric or metal catches the light as the camera slowly sweeps past'],
  ['book', /\b(book|novel|paperback|hardcover|kindle)\b/i, 'lies open on a cozy armchair next to a mug of cocoa; pages flutter gently as snow falls outside the window'],
];
const kind = (t) => TYPES.find(([, re]) => re.test(t)) ?? ['other', null, 'sits on a clean tabletop in soft natural light; the camera slowly pushes in as sparkles drift past'];
const shortName = (t) => t.split(/[|,(]| - | – | with | for /i)[0]
  .replace(/\b(men'?s?|women'?s?|male|female|2026|2027|new|fashion|business)\b/gi, '').replace(/\s+/g, ' ').trim().split(' ').slice(0, 6).join(' ');

const res = await fetch(`${SITE}/api/deals?category=${encodeURIComponent(CATEGORY)}`);
if (!res.ok) throw new Error(`Could not load deals: HTTP ${res.status}`);
const { items = [] } = await res.json();
const seen = new Set(); const picks = [];
for (const it of items) {
  if (!it.image || !(it.priceAmount > 0) || it.priceAmount > MAX_PRICE || it.savingsPct < MIN_OFF) continue;
  const [type] = kind(it.title);
  if (seen.has(type)) continue; seen.add(type); picks.push(it);
  if (picks.length === 5) break;
}
if (picks.length < 5) console.warn(`Only ${picks.length} deals matched; try --max-price or --min-off.`);

const day = new Date().toISOString().slice(0, 10);
const STYLE = 'Vertical 9:16, photorealistic product video, bright cinematic lighting, shallow depth of field, smooth slow camera move, cozy holiday mood. No text, no logos added, no people\'s faces.';
const md = [`# Grok video prompts: 5 best Amazon deals (${day})`, '',
  `Pulled live from ${SITE} (${CATEGORY} list, under $${MAX_PRICE}, ${MIN_OFF}%+ off). Prices change fast: re-check before posting.`, '',
  '## How to use', '',
  '1. In Grok Imagine, make one clip per prompt below (intro, 5 products, ending).',
  '2. For each product clip, **upload its photo first** (links below) so Grok keeps the real product, then paste the prompt.',
  '3. Send the clips back here and they get stitched with price tags, captions and sound.', '',
  '## The 5 deals', '',
  '| # | Product | Price | Was | Off | Photo |', '|---|---|---|---|---|---|',
  ...picks.map((p, i) => `| ${i + 1} | ${shortName(p.title)} | ${p.price} | ${p.listPrice ?? ''} | ${p.savingsPct}% | [photo](${p.image}) |`), '',
  '## Clip 0: intro', '', '```',
  `${STYLE} A cheerful shopping cart rolls into frame on a snowy, softly lit street, filled with wrapped presents; it stops center frame and the presents bounce slightly as warm string lights twinkle. Festive, inviting, about 6 seconds.`,
  '```', '',
  ...picks.flatMap((p, i) => {
    const [, , scene] = kind(p.title);
    return [`## Clip ${i + 1}: ${shortName(p.title)}`, '', '```',
      `${STYLE} Use the uploaded photo as the exact product: keep its shape, colors and details. The ${shortName(p.title)} ${scene}. Product fills about half the frame and stays in sharp focus. About 6 seconds.`,
      '```', ''];
  }),
  '## Clip 6: ending', '', '```',
  `${STYLE} Five neatly wrapped gift boxes with satin bows sit on a cozy table by a glowing Christmas tree; the camera slowly pulls back as gentle snow falls past the window. About 6 seconds.`,
  '```', '',
  '## Captions', '',
  '**Instagram / Facebook / Pinterest**', '', '```',
  `The 5 best Amazon deals today 🛍️✨ ${picks.map((p, i) => `${i + 1}️⃣ ${shortName(p.title)}`).join(' · ')}`,
  'Which one are you grabbing? 👇 All on UBottega, link in bio 🔗',
  'Prices subject to change. I earn from qualifying purchases.',
  '#amazonfinds #amazondeals #dealsoftheday #giftideas #christmasgifts #founditonamazon',
  '```', '',
  '**TikTok** (no links, no website, no Amazon mentions: TikTok Shop rules)', '', '```',
  'The 5 best finds this week 🛍️✨ Which number would you pick? 👇',
  '#giftideas #christmasgifts #holidayshopping #finds #fyp',
  '```', '',
  '## Notes', '',
  '- Turn on the AI-generated label when posting.',
  '- Amazon Associates rules don\'t allow Amazon prices or product photos in social posts; showing them is your call.',
  '- No fake reviews or "I tried it" claims for products you haven\'t used.', ''].join('\n');

await mkdir(OUT, { recursive: true });
const file = `${OUT}/${day}.md`;
await writeFile(file, md);
console.log(md);
console.log(`\nSaved ${file}`);
