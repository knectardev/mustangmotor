# Complete your setup

Clickable prototype. A rider picks a bike, sees every matching part on a diagram of it, then configures or skips each part while the total and savings add up.

Open `index.html` in a browser. Nothing to install or build.

## Where to look

| Page | Address |
| --- | --- |
| Pick a bike | `#/` |
| Landing page | `#/setup` |
| Steps | `#/build/seat`, `backrest`, `passenger`, `lids`, `tplid` |
| Review | `#/review` |
| Hand-off to checkout | `#/checkout` |
| Product pages with the setup tile | `#/product/seat`, `backrest`, `wrap`, `sissy`, `lids`, `tplid` |

Pick the 2023 Street Glide for the full flow. The Nightster shows what happens when there is no full setup for a bike.

## Placeholder or real

- **Placeholder:** the savings amounts. Change `tiers` in `js/config.js`.
- **Real:** products, options, prices, part numbers and photos, copied from the live store on December 22, 2026. They do not update.
- **Not connected:** the cart and checkout. No order can be placed.

## Files

- `js/config.js`: savings, bikes, slots, wording and pattern matching
- `js/data.js`: copy of the store catalogue for these parts
- `js/schematic.js`: the bike diagram and its highlight states
- `js/app.js`: pages, rules and the setup tile
- `css/styles.css`: styles, with colours and type carried over from `mustang-installation-guide-page.html`

"Start over" in the top bar clears the saved setup.
