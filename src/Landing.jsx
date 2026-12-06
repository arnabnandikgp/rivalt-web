import React, { useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { assets, makeBook, preview, usd } from "./market.js";
import { Spark } from "./Chart.jsx";
import { Brand, Coin } from "./shared.jsx";
import { RouteFigure } from "./RouteFigure.jsx";
import "./landing.css";

const sections = [
  ["Liquidity", "liquidity"],
  ["Execution", "execution"],
  ["Risk engine", "risk"],
  ["Markets", "markets"],
];

function ExecutionExample({ mid }) {
  const [size, setSize] = useState("0.5");
  const fill = preview("BTC", "buy", size, makeBook("BTC", mid), mid);
  return (
    <div className="execution-example">
      <div className="example-top">
        <strong>Buy BTC-PERP</strong>
        <span className="small-type">Simulation</span>
      </div>
      <div
        className="size-choices"
        role="group"
        aria-label="Example order size"
      >
        {["0.1", "0.5", "1"].map((q) => (
          <button key={q} aria-pressed={size === q} onClick={() => setSize(q)}>
            {q} BTC
          </button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true" className="allocation">
        <p>Maker allocation</p>
        <div className="allocation-track">
          {fill.legs.map((leg, i) => (
            <i
              key={leg.maker}
              className={"leg-" + i}
              style={{ flex: leg.quantity }}
            />
          ))}
        </div>
        {fill.legs.map((leg, i) => (
          <div className="allocation-row" key={leg.maker}>
            <span>
              <i className={"dot leg-" + i} />
              {leg.maker}
            </span>
            <b>{leg.quantity.toFixed(2)} BTC</b>
          </div>
        ))}
      </div>
      <div className="example-total">
        <span>Estimated average fill</span>
        <b>${usd(fill.average)}</b>
      </div>
    </div>
  );
}
function Markets({ markets }) {
  return (
    <section
      id="markets"
      aria-labelledby="markets-title"
      className="market-section landing-wrap"
    >
      <div className="market-heading">
        <h2 id="markets-title">Demo markets</h2>
        <span>Simulated prices and 24h change</span>
      </div>
      <div className="landing-markets">
        {Object.entries(markets).map(([symbol, { series }]) => {
          const price = series.at(-1).close,
            change = (price / series[0].open - 1) * 100;
          return (
            <a
              key={symbol}
              className="instrument-link"
              href={"/app?market=" + symbol}
            >
              <Coin symbol={symbol} />
              <div className="instrument-name">
                <b>{symbol}-PERP</b>
                <small>{assets[symbol].name} perpetual</small>
              </div>
              <Spark series={series} />
              <div className="instrument-quote">
                <b>${usd(price)}</b>
                <small className={change >= 0 ? "rising" : "falling"}>
                  {change >= 0 ? "+" : ""}
                  {change.toFixed(2)}%
                </small>
              </div>
              <ArrowUpRight size={17} />
            </a>
          );
        })}
      </div>
    </section>
  );
}

export function Landing({ markets }) {
  return (
    <div className="landing">
      <a className="skip" href="#overview">
        Skip to content
      </a>
      <header className="site-header">
        <div className="landing-wrap site-nav">
          <Brand tone="ink" />
          <nav aria-label="Main">
            {sections.map(([name, id]) => (
              <a key={id} href={"#" + id}>
                {name}
              </a>
            ))}
          </nav>
          <a href="/app" className="header-launch">
            Open terminal <ArrowUpRight size={15} />
          </a>
        </div>
      </header>
      <main id="overview">
        <section className="intro landing-wrap" aria-labelledby="intro-title">
          <div className="intro-copy">
            <p className="section-label">
              <i />
              Solana perpetuals
            </p>
            <h1 id="intro-title">
              Perpetuals with <br />
              competing makers.
            </h1>
            <p className="lead">
              Independent makers quote against their own capital. Rivalt brings
              their liquidity together to fill your order in one Solana
              transaction.
            </p>
            <a href="/app" className="launch">
              Explore terminal <ArrowUpRight size={17} />
            </a>
          </div>
          <RouteFigure />
        </section>
        <section
          id="liquidity"
          className="liquidity-section landing-wrap"
          aria-labelledby="liquidity-title"
        >
          <div>
            <p className="section-label">
              <i />
              Liquidity
            </p>
            <h2 id="liquidity-title">
              From spot markets
              <br />
              to perpetuals.
            </h2>
          </div>
          <div className="section-copy">
            <p>
              On Solana spot markets, proprietary automated market makers (prop
              AMMs) quote a price for the size you want to swap. Each firm sets
              its prices and commits its own inventory.
            </p>
            <p>
              Rivalt brings that model to perpetuals. Makers publish two-sided
              quotes backed by market-specific collateral. A common
              clearinghouse records the positions and margin for both sides of
              the trade.
            </p>
          </div>
        </section>
        <section
          id="execution"
          className="execution-section"
          aria-labelledby="execution-title"
        >
          <div className="landing-wrap execution-inner">
            <div>
              <p className="section-label">
                <i />
                Execution
              </p>
              <h2 id="execution-title">
                One order can draw
                <br />
                on two makers.
              </h2>
              <p className="section-copy">
                You sign the eligible makers, order size and price limits. When
                the transaction lands, clearing reads their current quotes and
                checks collateral. Both legs fill together, or the entire
                order rolls back.
              </p>
              <p className="example-hint">
                Change the order size to see who fills it.{" "}
                <ArrowRight size={15} />
              </p>
            </div>
            <ExecutionExample mid={markets.BTC.series.at(-1).close} />
          </div>
        </section>
        <section
          id="risk"
          className="risk-section landing-wrap"
          aria-labelledby="risk-title"
        >
          <div>
            <p className="section-label">
              <i />
              Risk engine
            </p>
            <h2 id="risk-title">
              Margin checks built
              <br />
              for the SVM.
            </h2>
            <p className="section-copy">
              On Solana, transactions declare which accounts they read and
              write. Rivalt organizes risk around the positions a price move can
              affect.
            </p>
            <details className="risk-evidence">
              <summary>Local scheduling measurement</summary>
              <p>
                In a native Agave test, 32 simultaneous risk-page preparations
                shared writable accounts in 496 pairs when they targeted one
                leaf. Across 32 separate shards, the count fell to zero. This
                measurement covers page preparation.
              </p>
            </details>
          </div>
          <dl className="risk-notes">
            <div>
              <dt>Isolated positions</dt>
              <dd>
                Positions sit in indexed risk bands. An oracle price move points
                keepers to the relevant bands without rewriting every position.
                Shards distribute those records across separate accounts.
              </dd>
            </div>
            <div>
              <dt>Cross-margin portfolios</dt>
              <dd>
                A risk signal flags a portfolio for review. Clearing then checks
                its collateral and open positions together at the oracle marks
                before authorizing liquidation.
              </dd>
            </div>
          </dl>
        </section>
        <Markets markets={markets} />
      </main>
      <footer className="landing-footer">
        <div className="landing-wrap">
          <Brand tone="ink" />
          <a href="/brand/kit.html">
            Brand kit <ArrowUpRight size={14} />
          </a>
          <a href="/app">
            Demo terminal <ArrowUpRight size={14} />
          </a>
        </div>
      </footer>
    </div>
  );
}
