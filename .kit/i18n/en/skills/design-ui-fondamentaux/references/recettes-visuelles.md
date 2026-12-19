# Visual recipes — precise techniques

Reference file of the `design-ui-fondamentaux` skill. Read it when a precise problem comes up; each recipe says **when** to use it.
Learning sources: see the kit's `docs/SOURCES-APPRENTISSAGE.md` (talks by Steve Schoger, videos by Kole Jain, Laws of UX, etc.). Texts rephrased, no quotations.

## Colour
| Problem | Recipe |
|---|---|
| I don't know which colours to pick | Start from a single main colour (the brand), then build its range of 9–10 shades from very light to very dark. Add an accent colour only if needed. Take inspiration from real, high-quality sites rather than picking at random in a colour picker. |
| Too many almost identical colours in the CSS | **Constrained** palette: replace the dozens of neighbouring greys and reds with the shades of the range. |
| Secondary text on a coloured background | Do not use grey or reduce opacity (dull rendering). Pick a shade **of the background colour**, lighter (dark background) or darker (light background). |
| Lightening a colour without washing it out | Rotate the hue slightly towards a naturally brighter hue (blue → cyan, red → orange) instead of only raising lightness. Same for darkening (towards blue/purple). |
| Yellow or green button unreadable with white text | Reverse it: bright background, **dark text of the same hue** (yellow → dark brownish-orange text). |
| Badge or alert | Very light background + dark text of the same hue (e.g. red 100 background, red 800 text): more readable and more discreet than white on bright red. |
| Dull interface | "Greys don't have to be grey": saturate the greys slightly towards blue (cool mood) or brown/yellow (warm). Raise the saturation of the very light and very dark shades a little to keep the same temperature. |
| State colours | Stable meaning: blue = information/trust, green = success, yellow/orange = warning, red = danger. Colour serves a purpose, not decoration. |
| Checking a contrast | `node scripts/contraste.mjs "<text>" "<background>" --corriger` (4.5:1 normal text, 3:1 large text and interface elements). |

## Typography
- Apps: the system font is an excellent choice. Marketing pages: a more personal typeface can be justified.
- Choosing an interface typeface: sans-serif, suited to paragraphs, neither too bold nor too narrow or wide, a large x-height (more readable on screen), soft geometric shapes if the tone is friendly.
- A single family is almost always enough.
- Number of sizes: about 6 at most for a site; for a dashboard, a tighter range (rarely above 24 px).
- **Large headings**: tighten letter spacing by −2% to −3% and line height to 110–120%: an immediately professional effect.
- A typeface changes "visual weight": after changing typeface, readjust sizes and weights.

## Hierarchy and content
- Section titles that only label (table headers, footer columns): small, bold, uppercase, muted colour. They support the content instead of stealing attention from it.
- **Remove obvious labels**: an amount with its currency or a web address does not need "Price:" or "Site:". You gain the freedom to emphasise the important information.
- In a comparison table, do not repeat the label in every column: add a **label column**.
- Group secondary information under the main information, smaller and lighter.
- Use icons and alignment to express a relationship (departure → arrival) instead of words.
- Make the most important element **different** from the rest (size, colour, position): that difference creates the hierarchy (isolation effect).

## Space and layout
- Start with **too much** space, then reduce.
- The navigation does not need to be locked in a bar: placed on the background, it breathes; a thin translucent border is enough to delimit it.
- A section that is too tall: use the horizontal space by splitting it into columns.
- Alternate the background colour of the large sections of a marketing page to distinguish them (possibly with a discreet pattern).
- 12-column grids and multiples of 4/8: useful guides for repetitive content and responsive design, not laws.

## Forms
- **Field width = expected length** of the input (short postcode, long address).
- Generous field height: 40 to 48 px.
- A field barely visible on a white background: a light off-white background inside the field, without it looking disabled.
- Icons in fields: a softer colour than the text (a solid icon looks heavier than text of the same colour). Never replace the label with the icon.
- Replace the browser's checkboxes, radio buttons and select arrows with versions consistent with the rest of the interface.
- Placeholder text lighter than the entered value, but still readable.

## Buttons and links
- Four states minimum: default, hover, pressed, disabled; plus loading if the action takes time.
- Secondary button: a soft background in the text colour rather than an outline only or a solid button.
- Comfortable proportions: horizontal padding ≈ 2 × the vertical.
- A link that must look clickable: brand colour + a small chevron (›) rather than a heavy underline.
- "Ghost" button: no background until hover (side navigation, secondary action).
- Every action produces a visible response; a micro-interaction confirms the result (e.g. "Copied" appearing after copying).

## Depth
- A scale of 4–5 shadows: small (buttons, fields), medium (dropdowns), large (important panels), extra large (modal windows). The bigger the shadow, the closer the element looks.
- A realistic shadow has **two layers**: a short, dark, sharp one (ambient light) + a long, soft one offset downwards (direct light). For a very elevated element, soften the direct layer (negative spread).
- If the shadow is the first thing you notice, it is too strong: lower the opacity, increase the blur.
- Lighter elements look closer: a white panel on a light grey background "floats".
- Overlapping two sections (negative margin) creates depth without decoration.
- Dark mode: no visible shadows; depth comes from surfaces **lighter** than the background. Less contrasted borders, desaturated bright colours. Possible backgrounds: navy, but also very dark purples, reds or greens.

## Images
- Text on a photo: semi-transparent overlay; or desaturate the photo and tint it with the brand colour ("multiply" mode); or a linear gradient from the image to a readable background; possibly a progressive blur.
- Images of different proportions in cards: a fixed-size frame with automatic cropping (`object-fit: cover` / `background-size: cover`).
- Clickable cards (like accommodation or video listings) do not need a button: the image and the title are enough.
- Small, low-detail icons: do not enlarge them; keep them at their size and place them in a coloured circle to give them weight.
- Icon size ≈ line height of the neighbouring text.

## Tables
- Text aligned left; amounts and sometimes dates aligned **right**, with tabular numerals (`font-variant-numeric: tabular-nums`).
- Fewer borders: alternating stripes or simple spacing.
- Generous row height (≈ 48–60 px for dense but readable data).
- Section title rows: light grey background, no border, slightly shorter.
- On mobile: horizontal scroll with a visual hint (cut-off column, fade), or accordions per section; prototype to choose.

## Navigation and scrolling
- Avoid "scroll jacking" on an information page: it hinders reading and tables.
- Tabs must **change the view**, not scroll the page; only one tab is highlighted (not a rainbow of colours).
- What is important and urgent (deadline, balance) can stay visible while scrolling.
