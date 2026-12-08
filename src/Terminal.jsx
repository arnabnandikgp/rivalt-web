import React, { useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  Layers3,
  Crosshair,
  ChartColumn,
  ZoomIn,
  ZoomOut,
  Maximize,
  Minimize,
} from "lucide-react";
import {
  assets,
  usd,
  compact,
  makeBook,
  groupBars,
  maxOrderLots,
  preview,
  utc,
} from "./market.js";
import { Brand, Coin } from "./shared.jsx";
import { CandleChart } from "./Chart.jsx";
import { Wallet } from "./Wallet.jsx";

import { OrderBook } from "./OrderBook.jsx";
import { OrderTicket } from "./OrderTicket.jsx";
import { Positions } from "./Positions.jsx";
import "./terminal-layout.css";

function Stat({ label, children, tone }) {
  return (
    <div className="stat">
      <span>{label}</span>
      <b className={tone}>{children}</b>
    </div>
  );
}
export function Terminal({ markets }) {
  const query = new URLSearchParams(location.search).get("market");
  const [symbol, setSymbol] = useState(
    Object.hasOwn(assets, query) ? query : "BTC",
  );
  const [side, setSide] = useState("buy");
  const [size, setSize] = useState(() => assets[symbol].demoSize);
  const [minutes, setMinutes] = useState(5);
  const [depth, setDepth] = useState(false);
  const [quoteTick, setQuoteTick] = useState(0);
  const [count, setCount] = useState(144);
  const [volume, setVolume] = useState(true);
  const [crosshair, setCrosshair] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [marginMode, setMarginMode] = useState("Cross");
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!document.hidden) setQuoteTick((tick) => tick + 1);
    }, 650);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!expanded) return;
    const close = (e) => {
      if (e.key === "Escape") setExpanded(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [expanded]);
  const { point, series, source } = markets[symbol],
    mid = series.at(-1).close;
  const availableBars = useMemo(
    () => groupBars(series, minutes).length,
    [series, minutes],
  );
  const visibleBars = Math.min(availableBars, count);
  const minimumBars = Math.min(availableBars, 12);
  const book = useMemo(
    () => makeBook(symbol, mid, quoteTick),
    [symbol, mid, quoteTick],
  );
  const quote = preview(symbol, side, size, book, mid);
  const change = (mid / series[0].open - 1) * 100;
  const date = new Date(point.time * 1000).toISOString().slice(0, 10);
  function changeMarket(s) {
    setSymbol(s);
    setSide("buy");
    setSize(assets[s].demoSize);
    history.replaceState(null, "", "/app?market=" + s);
  }
  return (
    <div className="terminal">
      <header className="terminal-nav">
        <Brand />
        <div className="terminal-destinations">
          <span className="terminal-label">Terminal</span>
          <button className="portfolio-tab" type="button" disabled>
            Portfolio
          </button>
        </div>
        <div className="wallet-group">
          <Wallet />
        </div>
      </header>
      <main className={"desk trade-grid" + (depth ? " with-depth" : "")}>
        <section className="ticker" aria-label="Market overview">
          <div className="instrument">
            <Coin symbol={symbol} />
            <div>
              <label className="sr" htmlFor="market">
                Market
              </label>
              <div className="instrument-heading">
                <div className="select-wrap">
                  <select
                    id="market"
                    value={symbol}
                    onChange={(e) => changeMarket(e.target.value)}
                  >
                    {Object.keys(assets).map((ticker) => (
                      <option key={ticker} value={ticker}>
                        {ticker}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={14} aria-hidden="true" />
                </div>
                <span className="leverage-badge" title="Illustrative leverage">
                  40×<span className="sr"> illustrative leverage</span>
                </span>
              </div>
              <small>{assets[symbol].name} perpetual</small>
            </div>
          </div>
          <Stat label="Last · demo">${usd(mid)}</Stat>
          <Stat label="24h change" tone={change >= 0 ? "positive" : "negative"}>
            {change >= 0 ? "+" : ""}
            {change.toFixed(2)}%
          </Stat>
          <Stat label="Mark">{usd(point.value)}</Stat>
          <Stat label="Index">{usd(point.value)}</Stat>
          <Stat label="Funding / 8h · demo">
            {symbol === "BTC" ? "+0.0100%" : "−0.0040%"}
          </Stat>
          <Stat label="24h high">
            {usd(Math.max(...series.map((b) => b.high)))}
          </Stat>
          <Stat label="24h low">
            {usd(Math.min(...series.map((b) => b.low)))}
          </Stat>
          <Stat label="24h volume · demo">
            ${compact(series.reduce((v, b) => v + b.volume, 0))}
          </Stat>
        </section>
        <section
          className={"chart panel trade-chart" + (expanded ? " expanded" : "")}
          aria-label="Price chart"
        >
          <div className="chart-head">
            <div className="intervals">
              {[5, 15, 60].map((m) => (
                <button
                  key={m}
                  onClick={() => setMinutes(m)}
                  className={minutes === m ? "active" : ""}
                  aria-pressed={minutes === m}
                >
                  {m === 60 ? "1h" : m + "m"}
                </button>
              ))}
            </div>
            <div className="chart-tools">
              <span className="chart-source">Demo price</span>
              <button
                className={"depth-toggle" + (depth ? " active" : "")}
                aria-expanded={depth}
                onClick={() => {
                  if (!depth) setQuoteTick((tick) => tick + 1);
                  setDepth(!depth);
                }}
              >
                <Layers3 size={14} />
                Depth
              </button>
              <button
                className="chart-icon"
                aria-label={expanded ? "Restore chart" : "Expand chart"}
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? <Minimize size={16} /> : <Maximize size={16} />}
              </button>
            </div>
          </div>
          <div className="plot-layout">
            <div className="plot-rail" role="group" aria-label="Chart tools">
              <button
                aria-label="Crosshair"
                aria-pressed={crosshair}
                onClick={() => setCrosshair(!crosshair)}
              >
                <Crosshair />
              </button>
              <button
                aria-label="Volume bars"
                aria-pressed={volume}
                onClick={() => setVolume(!volume)}
              >
                <ChartColumn />
              </button>
              <button
                aria-label="Zoom in"
                disabled={visibleBars <= minimumBars}
                onClick={() =>
                  setCount(Math.max(minimumBars, Math.floor(visibleBars / 2)))
                }
              >
                <ZoomIn />
              </button>
              <button
                aria-label="Zoom out"
                disabled={visibleBars >= availableBars}
                onClick={() =>
                  setCount(Math.min(availableBars, visibleBars * 2))
                }
              >
                <ZoomOut />
              </button>
            </div>
            <div className="plot-surface">
              <CandleChart
                symbol={symbol}
                series={series}
                minutes={minutes}
                count={count}
                volume={volume}
                crosshair={crosshair}
              />
            </div>
          </div>
          <div className="plot-foot">
            <span>{symbol}/USD · Simulated candles</span>
            <span>UTC · Auto scale</span>
          </div>
        </section>
        {depth && (
          <OrderBook
            book={book}
            symbol={symbol}
            mid={mid}
            orderSide={side}
            fills={quote.fills}
          />
        )}
        <Positions markets={markets} />
        <OrderTicket
          key={symbol}
          symbol={symbol}
          side={side}
          size={size}
          setSide={setSide}
          setSize={setSize}
          result={quote}
          maxLots={maxOrderLots(book[side], symbol)}
          marginMode={marginMode}
          onMarginModeChange={setMarginMode}
        />
        <div className="feed-status" role="status">
          <span>
            <i
              className={
                "dot " + (source === "Live oracle" ? "green" : "orange")
              }
            />
            {source} · Pyth · {date} {utc(point.time)} UTC
          </span>
          <span>Depth, candles, funding and positions are simulated.</span>
        </div>
      </main>
    </div>
  );
}
