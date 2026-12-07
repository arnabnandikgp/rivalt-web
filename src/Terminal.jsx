import React, { useMemo, useState } from "react";
import { ChevronDown, Layers3, ChartCandlestick } from "lucide-react";
import { assets, usd, compact, makeBook, utc } from "./market.js";
import { Brand, Coin } from "./shared.jsx";
import { CandleChart } from "./Chart.jsx";
import { Wallet } from "./Wallet.jsx";

import { OrderBook } from "./OrderBook.jsx";
import { OrderTicket } from "./OrderTicket.jsx";
import { Positions } from "./Positions.jsx";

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
  const [minutes, setMinutes] = useState(15),
    [depth, setDepth] = useState(false);
  const { point, series, source } = markets[symbol],
    mid = series.at(-1).close;
  const book = useMemo(() => makeBook(symbol, mid), [symbol, mid]);
  const change = (mid / series[0].open - 1) * 100;
  const date = new Date(point.time * 1000).toISOString().slice(0, 10);
  function changeMarket(s) {
    setSymbol(s);
    history.replaceState(null, "", "/app?market=" + s);
  }
  return (
    <div className="terminal">
      <header className="terminal-nav">
        <Brand />
        <span className="terminal-label">Terminal</span>
        <div className="wallet-group">
          <span className="demo-tag">
            <i className="dot orange" />
            Demo
          </span>
          <rivalt-theme></rivalt-theme>
          <Wallet />
        </div>
      </header>
      <main className="desk">
        <section className="ticker" aria-label="Market overview">
          <div className="instrument">
            <Coin symbol={symbol} />
            <div>
              <label className="sr" htmlFor="market">
                Market
              </label>
              <div className="select-wrap">
                <select
                  id="market"
                  value={symbol}
                  onChange={(e) => changeMarket(e.target.value)}
                >
                  {Object.keys(assets).map((s) => (
                    <option key={s} value={s}>
                      {s}-PERP
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} />
              </div>
              <small>{assets[symbol].name} perpetual</small>
            </div>
          </div>
          <Stat label="Demo mid">${usd(mid)}</Stat>
          <Stat label="24h change" tone={change >= 0 ? "positive" : "negative"}>
            {change >= 0 ? "+" : ""}
            {change.toFixed(2)}%
          </Stat>
          <Stat label="Risk mark">{usd(point.value)}</Stat>
          <Stat label="Oracle index">{usd(point.value)}</Stat>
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
        <div className="workspace">
          <div className="analysis-pane">
            <div className={"visuals" + (depth ? " show-book" : "")}>
              <section className="chart panel">
                <div className="chart-head">
                  <div className="panel-title">
                    <ChartCandlestick size={17} />
                    <h2>Price chart</h2>
                  </div>
                  <div className="chart-tools">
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
                    <button
                      className={"depth-toggle" + (depth ? " active" : "")}
                      aria-pressed={depth}
                      onClick={() => setDepth(!depth)}
                    >
                      <Layers3 size={14} />
                      Depth
                    </button>
                  </div>
                </div>
                <div className="chart-caption">
                  <span>{symbol}/USD</span>Demo market price
                </div>
                <CandleChart
                  symbol={symbol}
                  series={series}
                  minutes={minutes}
                />
              </section>
              {depth && <OrderBook book={book} symbol={symbol} mid={mid} />}
            </div>
            <Positions markets={markets} />
          </div>
          <OrderTicket key={symbol} symbol={symbol} book={book} mid={mid} />
        </div>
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
