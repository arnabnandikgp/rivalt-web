import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Brand, Coin } from "./shared.jsx";
import { assets, usd } from "./market.js";
import { useMarkets } from "./useMarkets.js";
import { Spark } from "./Chart.jsx";
import { RouteFigure } from "./RouteFigure.jsx";
import { MakerGallery } from "./architecture/MakerGallery.jsx";
import { ExecutionLab } from "./architecture/ExecutionLab.jsx";
import { RiskIndex } from "./architecture/RiskIndex.jsx";
import { ParallelClearing } from "./architecture/ParallelClearing.jsx";
import { MarketStructures } from "./architecture/MarketStructures.jsx";
import "./landing.css";

const repo = "https://github.com/arnabnandikgp/rivalt/blob/";
const r02 =
  repo + "3e06874c0e9c5234aa5d40897c6817bc25a90d99/research/r02/phase6/";
const implementation =
  repo + "27fec2b41b1a6a7351c78afa1e63e7627c1dbfb8/docs/unified-execution.md";
const readings = [
  [
    "R01",
    "Financial admission",
    "Reuse a participant’s financial check when the quantity, notional and financial inputs match. Run the full settlement plan for the winner.",
    r02 + "03-finance.md",
  ],
  [
    "R02",
    "Maker interfaces",
    "Translate distinct pricing models into the same signed quantities and authenticated gross amounts.",
    r02 + "01-architecture-decision.md",
  ],
  [
    "R03",
    "Parallel clearing",
    "Move fee accrual off the common cash ledger. Coordinate the counters when the fees are spent.",
    repo +
      "9048e17b4f302c3894f9e20e98dfc196f65701bd/research/r03/02-results.md",
  ],
  [
    "Risk",
    "Indexed maintenance",
    "Derive a risk key for each isolated position. Keep the index and the financial state in step as positions change.",
    repo +
      "1c42cc8b1b5fc36efa8884b391a8dab21bd8779b/docs/design/01-architecture-and-math.md#3-risk-key-derivation-isolated",
  ],
];
const links = [
  ["Architecture", "architecture"],
  ["Makers", "makers"],
  ["Execution", "execution"],
  ["Risk", "risk"],
  ["Research", "research"],
];
function MarketLinks() {
  const container = useRef(null);
  const [nearViewport, setNearViewport] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setNearViewport(entry.isIntersecting),
      { rootMargin: "200px" },
    );
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);
  const markets = useMarkets(nearViewport);
  return (
    <div
      ref={container}
      className="demo-markets"
      aria-label="Simulated demo markets"
    >
      {Object.entries(markets).map(([symbol, { series }]) => {
        const price = series.at(-1).close;
        const change = (price / series[0].open - 1) * 100;
        return (
          <a key={symbol} href={"/app?market=" + symbol}>
            <Coin symbol={symbol} />
            <span>
              <strong>{symbol}-PERP</strong>
              <small>{assets[symbol].name} · simulated</small>
            </span>
            <Spark series={series} />
            <span className="demo-price">
              <b>${usd(price)}</b>
              <small className={change >= 0 ? "gain" : "loss"}>
                {change >= 0 ? "+" : ""}
                {change.toFixed(2)}% · 24h
              </small>
            </span>
            <ArrowUpRight size={16} />
          </a>
        );
      })}
    </div>
  );
}
function ArchitecturePath() {
  return (
    <ol className="arch-path" aria-label="Order path">
      <li>
        <strong>Trader + SDK</strong>
        <span>Shortlist makers, sign limits</span>
      </li>
      <li>
        <strong>On-chain router</strong>
        <span>Read current terms</span>
      </li>
      <li>
        <strong className="maker-trio">
          <i>A</i>
          <i>B</i>
          <i>C</i>
        </strong>
        <span>Independently funded makers</span>
      </li>
      <li>
        <strong>Common clearing</strong>
        <span>Verify and commit</span>
      </li>
    </ol>
  );
}
export function Landing() {
  return (
    <div className="landing">
      <a className="skip" href="#overview">
        Skip to content
      </a>
      <header className="site-header">
        <div className="site-nav landing-wrap">
          <Brand tone="ink" />
          <nav aria-label="Main">
            {links.map(([name, id]) => (
              <a key={id} href={"#" + id}>
                {name}
              </a>
            ))}
          </nav>
          <a className="nav-demo" href="/app">
            Demo terminal <ArrowUpRight size={15} />
          </a>
        </div>
      </header>
      <main id="overview">
        <section className="intro landing-wrap" aria-labelledby="intro-title">
          <div className="intro-copy">
            <p className="kicker">
              <span className="brand-rule" /> Solana perpetuals
            </p>
            <h1 id="intro-title">
              Programmable liquidity for <em>perpetuals.</em>
            </h1>
            <p className="hero-lead">
              Rivalt is a Solana perpetual exchange where independent market
              makers compete for your order. The router picks the split on-chain
              and clearing commits it in one transaction.
            </p>
            <div className="hero-actions">
              <a className="primary-link" href="#architecture">
                Explore architecture <ArrowRight size={17} />
              </a>
              <a className="text-link" href="/app">
                Try the demo <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
          <RouteFigure />
        </section>
        <section
          id="architecture"
          className="chapter landing-wrap opportunity"
          aria-labelledby="architecture-title"
        >
          <div className="editorial-intro">
            <div>
              <p className="kicker">Market structure</p>
              <h2 id="architecture-title">
                Spot liquidity evolved.
                <br />
                Perpetuals can too.
              </h2>
            </div>
            <p>
              On Solana spot markets, a trading firm can run its own pricing
              model and compete for flow through aggregators. Perps add a harder
              question. Who can carry the position after the trade?
            </p>
          </div>
          <MarketStructures />
          <ArchitecturePath />
        </section>
        <section
          id="makers"
          className="chapter maker-chapter"
          aria-labelledby="maker-title"
        >
          <div className="landing-wrap">
            <div className="editorial-intro">
              <div>
                <p className="kicker">Maker liquidity</p>
                <h2 id="maker-title">
                  Different strategies.
                  <br />
                  One execution venue.
                </h2>
              </div>
              <p>
                A maker can keep its strategy private and publish firm prices
                for specific sizes. Every interface supplies a quantity and a
                gross amount before fees. Clearing authenticates the quote,
                checks margin and updates balances. Makers have no authority
                over trader collateral.
              </p>
            </div>
            <MakerGallery />
          </div>
        </section>
        <section id="execution" className="chapter ink-section">
          <div className="landing-wrap execution-spread">
            <div className="spread-copy">
              <p className="kicker">Just-in-time execution</p>
              <h2>The route is decided when the trade lands.</h2>
              <p>
                The SDK finds candidates. You sign the size, makers, fee ceiling
                and price limit. When the order lands, clearing reads the latest
                quotes and checks the trader and each maker at the proposed
                size.
              </p>
              <p>
                A low ask can exceed a maker’s capacity once clearing accounts
                for inventory, reserved collateral and outstanding claims.
                Reprice a maker after signing to see the split change.
              </p>
              <details>
                <summary>What does “best” cover?</summary>
                <p>
                  The canonical route searches up to three signed makers and
                  fills with up to two. It can refuse if its work budget runs
                  out. The explicit route fixes the split. The local integration
                  also lets a trader sign a menu of exact splits for clearing to
                  compare.
                </p>
              </details>
            </div>
            <ExecutionLab />
          </div>
        </section>
        <section className="chapter landing-wrap risk-spread" id="risk">
          <div className="spread-copy">
            <p className="kicker">SVM risk engine</p>
            <h2>Find the positions a price move puts at risk.</h2>
            <p>
              Clearing groups isolated positions by a risk key derived from
              their size, entry and collateral. The keys sit in indexed bands
              spread across Solana accounts. A change in the oracle price or
              funding moves the threshold across those bands.
            </p>
            <p>
              Keepers can locate candidates directly. Clearing checks exact
              maintenance before a liquidation. Cross-margin portfolios require
              a separate, whole-account check.
            </p>
            <details>
              <summary>When does a profit become cash?</summary>
              <p>
                Closing profitable lots creates a claim. Clearing credits the
                trader’s funded balance when the market has settlement resources
                to pay it. Open trading gains cannot be withdrawn.
              </p>
            </details>
          </div>
          <RiskIndex />
        </section>
        <section className="chapter parallel-chapter" id="clearing">
          <div className="landing-wrap parallel-spread">
            <div className="spread-copy">
              <p className="kicker">Parallel clearing</p>
              <h2>
                One vault.
                <br />
                Separate writes.
              </h2>
              <p>
                On Solana, two trades can run in parallel when their account
                access permits it. A common writable fee account can make
                otherwise independent trades wait.
              </p>
              <p>
                Rivalt’s local integration keeps one collateral vault. Ordinary
                fills post fees to separate counters where possible. Spending
                those fees reconciles every counter for that market in the same
                transaction.
              </p>
            </div>
            <ParallelClearing />
          </div>
        </section>
        <section
          className="chapter landing-wrap research-chapter"
          id="research"
        >
          <div className="editorial-intro">
            <div>
              <p className="kicker">Research notes</p>
              <h2>Inside the architecture.</h2>
            </div>
            <p>
              Four design questions shaped the exchange. The notes trace each
              decision back to its financial assumptions, implementation and
              limits.
            </p>
          </div>
          <div className="research-list">
            {readings.map(([id, name, summary, url]) => (
              <a key={id} href={url}>
                <span>{id}</span>
                <h3>{name}</h3>
                <p>{summary}</p>
                <ArrowUpRight size={19} />
              </a>
            ))}
          </div>
        </section>
        <section
          className="outlook landing-wrap"
          aria-label="Who Rivalt serves"
        >
          <div>
            <h3>For makers</h3>
            <p>
              Compete on the sizes and prices you can fund. Reprice your
              liquidity as your inventory changes.
            </p>
          </div>
          <div>
            <h3>For traders</h3>
            <p>
              Set one spending limit and reach multiple counterparties in a
              single fill. A failed leg rolls back the order.
            </p>
          </div>
          <div>
            <h3>For builders</h3>
            <p>
              Explore new ways to quote against the same custody, margin and
              settlement rules.
            </p>
          </div>
        </section>
        <section className="demo-section" id="markets">
          <div className="landing-wrap">
            <div className="demo-copy">
              <div>
                <p className="kicker">Development status</p>
                <h2>Explore Rivalt.</h2>
              </div>
              <div>
                <p>
                  Canonical maker execution is the local baseline. A separate
                  integration has exercised binding ladders, splines and
                  partitioned fee accounting on local validators. Independent
                  maker onboarding and production activation remain open.
                </p>
                <p>
                  The browser terminal uses simulated liquidity. Connect a
                  wallet to explore BTC and ETH order previews.
                </p>
                <div className="hero-actions">
                  <a className="primary-link" href="/app">
                    Explore terminal <ArrowUpRight size={16} />
                  </a>
                  <a className="text-link" href={implementation}>
                    Implementation notes <ArrowUpRight size={15} />
                  </a>
                </div>
              </div>
            </div>
            <MarketLinks />
          </div>
        </section>
      </main>
      <footer className="landing-wrap landing-footer">
        <Brand tone="ink" />
        <a href="/brand/kit.html">
          Brand kit <ArrowUpRight size={14} />
        </a>
        <a href="#overview">Back to top ↑</a>
      </footer>
    </div>
  );
}
