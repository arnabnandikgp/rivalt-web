import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Brand, Coin } from "./shared.jsx";
import { assets, usd } from "./market.js";
import { useMarkets } from "./useMarkets.js";
import { Spark } from "./Chart.jsx";
import { MakerGallery } from "./architecture/MakerGallery.jsx";
import { ExecutionLab } from "./architecture/ExecutionLab.jsx";
import { RiskIndex } from "./architecture/RiskIndex.jsx";
import { ParallelClearing } from "./architecture/ParallelClearing.jsx";
import { MarketStructures } from "./architecture/MarketStructures.jsx";
import "./landing.css";
import "./landing-studio.css";

const docs = "https://github.com/arnabnandikgp/rivalt/blob/8b677c92";
const links = [
  ["Structure", "architecture"],
  ["Liquidity", "makers"],
  ["Execution", "execution"],
  ["Risk", "risk"],
  ["Ecosystem", "ecosystem"],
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
export function Landing() {
  const landing = useRef(null);
  const header = useRef(null);

  useLayoutEffect(() => {
    const page = landing.current;
    const navigation = header.current;
    const updateHeaderHeight = () => {
      page.style.setProperty(
        "--landing-header-height",
        `${navigation.getBoundingClientRect().height}px`,
      );
    };
    const updateHeaderSurface = () => {
      navigation.toggleAttribute("data-scrolled", window.scrollY > 8);
    };
    updateHeaderHeight();
    updateHeaderSurface();
    const observer = new ResizeObserver(updateHeaderHeight);
    observer.observe(navigation);
    window.addEventListener("scroll", updateHeaderSurface, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateHeaderSurface);
    };
  }, []);

  return (
    <div className="landing" ref={landing}>
      <a className="skip" href="#overview">
        Skip to content
      </a>
      <header className="site-header" ref={header}>
        <div className="site-nav landing-wrap">
          <Brand tone="ink" />
          <nav aria-label="Main">
            {links.map(([name, id]) => (
              <a key={id} href={"#" + id}>
                {name}
              </a>
            ))}
          </nav>
          <rivalt-theme></rivalt-theme>
          <a className="nav-demo" href="/app">
            Demo terminal <ArrowUpRight size={15} />
          </a>
        </div>
      </header>
      <main id="overview">
        <section className="hero-stage" aria-labelledby="intro-title">
          <div className="hero-field" aria-hidden="true" />
          <div className="hero-scene landing-wrap">
            <div className="hero-message">
              <p className="hero-category">
                <i aria-hidden="true" />
                Perpetuals on Solana
              </p>
              <h1 id="intro-title">
                <span>Many makers.</span>
                <br />
                <em>One venue.</em>
              </h1>
              <p className="hero-lead">
                Professional makers and independently funded pools compete for
                your trade in one perpetual market. Rivalt routes at execution
                and clears the fill in one transaction.
              </p>
              <div className="hero-actions">
                <a className="primary-link" href="/app">
                  Try the demo <ArrowUpRight size={17} />
                </a>
                <a className="text-link" href="#architecture">
                  Explore architecture <ArrowRight size={16} />
                </a>
              </div>
            </div>
          </div>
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
                Spot liquidity evolved. Perpetuals can too.
              </h2>
            </div>
            <p>
              On Solana spot markets, a pool and a professional trading firm can
              quote the same swap. Rivalt brings that competition into one perp
              venue, where each quote must also have the capital to carry the
              position.
            </p>
          </div>
          <MarketStructures />
        </section>
        <section
          id="makers"
          className="chapter maker-chapter"
          aria-labelledby="maker-title"
        >
          <div className="landing-wrap">
            <div className="editorial-intro">
              <div>
                <p className="kicker">Open Liquidity</p>
                <h2 id="maker-title">
                  Different strategies.
                  <br />
                  Different capital.
                  <br />
                  One market.
                </h2>
              </div>
              <p>
                Who funds a maker and how it quotes are separate choices. A firm
                and a community pool can use the same curve, or compete with
                different prices for the same order.
              </p>
            </div>
            <MakerGallery />
          </div>
        </section>
        <section id="execution" className="chapter ink-section">
          <div className="landing-wrap execution-spread">
            <div className="spread-copy">
              <p className="kicker">On-chain routing</p>
              <h2>The route is decided when the trade lands.</h2>
              <p>
                The SDK shortlists providers. You sign the candidates, size and
                limits. At landing, clearing compares the permitted splits at
                current prices and checks both sides’ margin.
              </p>
              <p>
                Follow a BTC buy as a firm reprices and a passive pool picks up
                the order. Even the lowest ask drops out if its maker cannot
                fund the position.
              </p>
            </div>
            <ExecutionLab />
          </div>
        </section>
        <section className="chapter landing-wrap risk-spread" id="risk">
          <div className="spread-copy">
            <p className="kicker">SVM risk engine</p>
            <h2>A risk engine designed for the SVM.</h2>
            <p>
              Each isolated position has a risk key derived from its size, entry
              and collateral. Clearing updates the position and its place in a
              sharded on-chain index together.
            </p>
            <p>
              When the oracle price moves, keepers can look in the affected
              bands. Clearing checks exact maintenance before liquidation.
              Cross-margin accounts receive a whole-portfolio check.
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
                Solana can schedule independent fills together when their
                accounts allow it. Rivalt keeps collateral in a common vault and
                posts ordinary fill fees to separate counters. Spending fees
                brings the counters back together.
              </p>
              <p>
                Two trades that need the same maker can still share a write
                lock. The diagram shows where that dependency appears.
              </p>
            </div>
            <ParallelClearing />
          </div>
        </section>
        <section
          className="product-section landing-wrap"
          id="ecosystem"
          aria-labelledby="ecosystem-title"
        >
          <h2 id="ecosystem-title">Trade. Earn. Build.</h2>
          <dl className="product-cards" aria-labelledby="ecosystem-title">
            <div className="product-trade">
              <dt>
                <a href="/app">
                  Trade <ArrowUpRight size={18} aria-hidden="true" />
                </a>
              </dt>
              <dd>
                Sign one order and reach competing makers and pools. Clearing
                checks their margin and commits the entire fill atomically.
              </dd>
            </div>
            <div>
              <dt>Earn</dt>
              <dd>
                In the proposed pool model, depositors share an independent
                operator’s market-making gains and losses. Withdrawals depend on
                available funded cash. Public deposits are not open.
              </dd>
            </div>
            <div>
              <dt>Build</dt>
              <dd>
                Design a proprietary quoting strategy, a passive AMM or an
                independent pool. Rivalt supplies routing, margin checks and
                settlement.
              </dd>
            </div>
          </dl>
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
                  The R01–R03 work on routing, maker interfaces and parallel
                  clearing is complete and merged. Funded, stateful Open
                  Liquidity prototypes demonstrated two independent pools
                  competing with professional liquidity, including LP exits and
                  redemptions. Production pool integration is pending.
                </p>
                <p>
                  The browser terminal uses simulated liquidity. Preview a BTC
                  or ETH order and see how it splits across providers.
                </p>
                <div className="reading-links">
                  <a href={docs + "/docs/unified-execution.md"}>
                    Execution architecture <ArrowUpRight size={14} />
                  </a>
                  <a href={docs + "/research/open-liquidity/IMPLEMENTATION.md"}>
                    Open Liquidity research <ArrowUpRight size={14} />
                  </a>
                </div>
                <div className="hero-actions">
                  <a className="primary-link" href="/app">
                    Explore terminal <ArrowUpRight size={16} />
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
        <a href="#overview">Back to top ↑</a>
      </footer>
    </div>
  );
}
