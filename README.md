# Rivalt Web

A public-facing Solana perpetuals demo. The landing page is at `/` and the terminal at `/app`. The site has its own build and uses no code or credentials from the clearinghouse repository.

## Run

Use Node 22.12+ or 24 LTS. Run `npm ci`, then `npm run dev`. Run `npm test` for the market model and price decoder, and `npm run build` for the production bundle. With the dev server running and Google Chrome installed, run `npm run test:browser` for the desktop, mobile and wallet flows. Set `DEMO_URL` for a different server or `CHROME_BIN` for a different Chromium executable.

## What the demo shows

- The read-only API fetches the sponsored BTC/USD and ETH/USD accounts together from Solana mainnet. It checks the receiver, discriminator, verification level, feed ID, price and publish time. The demo uses the oracle index for its risk mark. The interface shows source time and marks late or unavailable data. A timestamped bundled snapshot also works offline. [Pyth sponsored feeds](https://docs.pyth.network/pro/sponsored-feeds)
- Demo candles, volume, funding, three maker curves and example positions are simulated. Select **Depth** to open the collapsed orderbook. The ladder combines incremental levels across the three makers, whose quotes move size between their nearest price levels. The preview searches all maker pairs for the best full-size fill from those same levels. It estimates a 2 bps taker fee. It neither executes a trade nor consumes depth.
- Solana Wallet Standard connection is optional and shares the public address. The example account is independent of the connected wallet. The app makes no wallet signing or transaction requests.

## Vercel

Import this repository with the Vite preset and the repository root as the project directory. Vercel serves the static frontend and the read-only `api/prices.js` function. The default public RPC needs no credentials. An optional server-only `SOLANA_RPC_URL` can provide a different mainnet RPC. Keep that value out of browser-prefixed environment variables. The Vite development and preview servers serve the same price handler locally.

## Visual identity

The [brand guide](brand.md) covers the mark, typography, color and reuse. The sections on the landing page describe the protocol. The Open Liquidity showcase pairs three sources of maker capital with five pricing interfaces, including the canonical curve used by the funded pool prototype. The landing page also illustrates execution-time admission, isolated risk cohorts and fee-account contention. The animated examples compare a 1 BTC buy and a 10 ETH sell across two professional firms and a passive pool, show how a price move changes risk-index membership checks, and trace shared writes. Reduced-motion mode displays the sequence as still frames. The terminal has its own simulated BTC and ETH curves.
