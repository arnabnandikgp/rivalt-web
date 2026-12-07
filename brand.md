# Rivalt identity

The symbol is **Forum**. Three curved arms meet at an open ring, representing independent makers quoting into one clearing venue. Signal orange (`#F15B35`) is the primary mark color on both Paper and Ink. Pair the symbol with the Rivalt wordmark for introductions and use it alone for app icons and avatars.

## Assets

The [brand sheet](brand/kit.html) is available at `/brand/kit.html` on the running site. It links to standalone vectors and a square PNG. The horizontal lockups use outlined lettering and render independently of installed fonts.

| Use | Asset | Placement |
|---|---|---|
| Deck header, website or wordmark | [Light surface](public/brand/lockup-ink.svg) · [Dark surface](public/brand/lockup-paper.svg) | Minimum width 80 px. Leave a quarter of the symbol width clear on all sides. |
| App icon, single-color print, partner grid | [Signal](public/brand/mark-signal.svg) · [Ink](public/brand/mark-ink.svg) · [Paper](public/brand/mark-paper.svg) | Use Ink on light materials and Paper on dark ones. Use the symbol alone at 16 px. |
| Social or team profile | [Square avatar](public/brand/avatar.png) | Upload at 512 × 512. The inset leaves room for a circular crop. |

Earlier sketches and color studies are available in the [design archive](brand/convergence.html).

## Landing-page artwork

The machined shapes in `public/art/` illustrate the exchange. The silver stepped ribbon represents a maker’s pricing ladder. The orange three-arm form represents liquidity converging into one fill. Use the alternating metal finishes for the market-structure comparison and reserve orange for direct quoting. Keep the flat Forum mark for the logo and app icon.

## Color and typography

[Shared CSS tokens](public/brand/tokens.css) define the palette for the website, terminal and presentation assets.

| Color | Hex | Job |
|---|---|---|
| Ink | #18231F | Wordmark, primary text and dark surfaces |
| Paper | #F6F4EB | Editorial background and text on Ink |
| Signal | #F15B35 | Symbol, route strands and graphic emphasis |
| Sage | #DCE4D6 | Supporting surfaces and secondary strands |

Use Rust for small accent text on Paper and Signal Light for interactions on Ink. Market gains and losses use their own green and red tokens. Pair color with signs, names or quantities whenever it carries financial meaning.

Set display and body copy in DM Sans and prices, quantities and technical labels in IBM Plex Mono. Use one headline, one short explanation and one primary action in the hero. Explain execution and risk through observable mechanics. Scope performance figures to the workload and runtime that produced them. Name simulated market data where visitors encounter it.

The BTC and ETH market icons come from [Cryptocurrency Icons](https://github.com/spothq/cryptocurrency-icons), distributed under CC0.
