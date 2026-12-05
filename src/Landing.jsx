import React from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Layers3,
  GitMerge,
  ScanLine,
} from "lucide-react";
import { assets, usd } from "./market.js";
import { Spark } from "./Chart.jsx";
import { Brand, Coin } from "./shared.jsx";

export function Landing({ markets }) {
  return (
    <div className="landing">
      <header className="landing-nav">
        <div className="wrap nav-inner">
          <Brand />
          <nav aria-label="Main">
            <a href="#markets">Markets</a>
            <a href="#protocol">Protocol</a>
          </nav>
          <a href="/app" className="nav-launch">
            Open terminal <ArrowUpRight size={16} />
          </a>
        </div>
      </header>
      <main>
        <section className="hero">
          <div className="art" aria-hidden="true">
            <img
              src="/confluence.webp"
              width="1200"
              height="800"
              alt=""
              fetchPriority="high"
            />
          </div>
          <div className="wrap hero-inner">
            <div className="hero-copy">
              <div className="eyebrow">
                <i className="orange-line" />
                SOLANA PERPETUALS
              </div>
              <h1>
                Many makers.
                <br />
                <em>One trade.</em>
              </h1>
              <p>
                Independent market makers compete to fill your order. Rivalt
                brings their liquidity together in one atomic trade on Solana.
              </p>
              <div className="hero-actions">
                <a className="action" href="/app">
                  Explore terminal <ArrowUpRight size={17} />
                </a>
                <a className="text-link" href="#protocol">
                  How it works <ArrowDown size={15} />
                </a>
              </div>
            </div>
          </div>
        </section>
        <section id="markets" className="markets-section wrap">
          <div className="section-head">
            <h2>Markets</h2>
            <span className="meta">
              <i className="dot orange" />
              DEMO MARKETS
            </span>
          </div>
          <div className="market-list">
            {Object.entries(markets).map(([symbol, { series, source }]) => {
              const price = series.at(-1).close,
                change = (price / series[0].open - 1) * 100;
              return (
                <a
                  key={symbol}
                  className="market-card"
                  href={"/app?market=" + symbol}
                >
                  <Coin symbol={symbol} />
                  <div className="market-name">
                    <b>{symbol}-PERP</b>
                    <small>{assets[symbol].name} perpetual</small>
                  </div>
                  <Spark series={series} />
                  <div className="market-price">
                    <b>${usd(price)}</b>
                    <small className={change >= 0 ? "positive" : "negative"}>
                      {change >= 0 ? "+" : ""}
                      {change.toFixed(2)}% <span>24h</span>
                    </small>
                  </div>
                  <ArrowUpRight size={15} className="market-arrow" />
                  <span className="sr">{source}; simulated market price</span>
                </a>
              );
            })}
          </div>
        </section>
        <section id="protocol" className="protocol wrap">
          <div className="section-head">
            <h2>How Rivalt works</h2>
          </div>
          <div className="steps">
            {[
              [
                Layers3,
                "Makers publish liquidity",
                "Each maker quotes prices and sizes from its own funded market account.",
              ],
              [
                ScanLine,
                "You set the terms",
                "Your order specifies its size, price limits and eligible makers.",
              ],
              [
                GitMerge,
                "Clearing selects the fill",
                "Clearing reads current quotes and can split your order across two makers in one transaction.",
              ],
            ].map(([Icon, title, copy]) => (
              <article key={title}>
                <Icon size={24} />
                <h3>{title}</h3>
                <p>{copy}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
      <footer className="wrap">
        <Brand />
        <span>Solana perpetuals</span>
        <a href="/app">
          Demo terminal <ArrowRight size={14} />
        </a>
      </footer>
    </div>
  );
}
