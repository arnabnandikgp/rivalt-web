import React from "react";
import { Sequence } from "./Sequence.jsx";

// Prices are whole USDC per asset. Funded depth is expressed in sample lots.
const btc = {
  symbol: "BTC",
  side: "buy",
  lotsPerUnit: 100,
  lots: 100,
  limit: 60100,
  feeLimit: 13,
  depth: [40, 60, 100],
};
const eth = {
  symbol: "ETH",
  side: "sell",
  lotsPerUnit: 10,
  lots: 100,
  limit: 30070,
  feeLimit: 7,
  depth: [100, 40, 60],
};
const scenes = [
  { ...btc, title: "Buy 1 BTC to go long", prices: [60000, 60050, 60100] },
  {
    ...btc,
    title: "Maker B raises its ask before landing",
    prices: [60000, 60200, 60100],
  },
  { ...eth, title: "Sell 10 ETH to go short", prices: [3000, 3005, 3010] },
  {
    ...eth,
    title: "Maker C cuts its bid before landing",
    prices: [3000, 3005, 3000],
  },
];
const money = (cents) =>
  (cents / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

// Compare full fills across every pair using funded depth. Buy limits include
// the taker fee; sell limits apply to proceeds after that fee.
function chooseSplit(scene, book) {
  let best;
  for (let a = 0; a < book.length; a++) {
    for (let b = a + 1; b < book.length; b++) {
      for (let q = 0; q <= scene.lots; q++) {
        const rest = scene.lots - q;
        if (q > book[a].funded || rest > book[b].funded) continue;
        const gross =
          ((q * book[a].price + rest * book[b].price) * 100) /
          scene.lotsPerUnit;
        const fee = Math.ceil((gross * 2) / 10000);
        if (fee > scene.feeLimit * 100) continue;
        const cash = scene.side === "buy" ? gross + fee : gross - fee;
        if (
          best &&
          (scene.side === "buy" ? cash >= best.cash : cash <= best.cash)
        )
          continue;
        const lots = [0, 0, 0];
        lots[a] = q;
        lots[b] = rest;
        best = { lots, cash };
      }
    }
  }
  return best;
}

export function ExecutionLab() {
  return (
    <Sequence
      label="routing sequence"
      className="execution-lab routing-map"
      titles={scenes.map((scene) => scene.title)}
    >
      {(step) => <RouteFrame scene={scenes[step]} />}
    </Sequence>
  );
}

function RouteFrame({ scene }) {
  const book = scene.prices.map((price, i) => ({
    name: ["Maker A", "Maker B", "Maker C"][i],
    price,
    funded: scene.depth[i],
  }));
  const best = chooseSplit(scene, book);
  const buy = scene.side === "buy";
  const allowed =
    best &&
    (buy ? best.cash <= scene.limit * 100 : best.cash >= scene.limit * 100);
  const lots = allowed ? best.lots : [0, 0, 0];
  const quoteLabel = buy ? "Ask" : "Bid";
  const amount = (qty) => qty / scene.lotsPerUnit + " " + scene.symbol;
  return (
    <>
      <div className="lab-order">
        <strong>
          {amount(scene.lots)} {buy ? "long" : "short"}
        </strong>
        <span>Illustrative order</span>
      </div>
      <svg
        key={scene.title}
        viewBox="0 0 460 223"
        role="img"
        aria-label={book
          .map(
            (lane, i) =>
              lane.name +
              " " +
              quoteLabel +
              " " +
              lane.price +
              " and fills " +
              amount(lots[i]),
          )
          .join(". ")}
      >
        {book.map((lane, i) => {
          const y = 38 + 72 * i;
          const active = lots[i] > 0;
          const end = active ? 110 + (i === 0 ? -4 : 4) : y;
          return (
            <g key={lane.name} className={active ? "taken" : "idle"}>
              <text x="2" y={y - 2} className="lane-name">
                {lane.name}
              </text>
              <text x="2" y={y + 16}>
                {quoteLabel} {lane.price.toLocaleString("en-US")}
              </text>
              <path
                className="flow"
                pathLength="1"
                d={`M92 ${y} H140 C202 ${y},225 ${end},${active ? 289 : 237} ${end} H${active ? 348 : 250}`}
              />
              <text x="107" y={y - 9} className="leg-amount">
                {amount(lots[i])}
              </text>
              {!active && (
                <circle cx="250" cy={end} r="3" fill="currentColor" />
              )}
            </g>
          );
        })}
        <rect
          x="348"
          y="88"
          width="108"
          height="44"
          rx="4"
          className="fill-station"
        />
        <text x="402" y="115" textAnchor="middle" className="fill-label">
          {allowed ? "Atomic fill" : "No fill"}
        </text>
      </svg>
      <div className="lab-result">
        <h3>
          {allowed
            ? lots
                .flatMap((q, i) =>
                  q ? [amount(q) + " from " + book[i].name] : [],
                )
                .join(" + ")
            : "The order rolls back."}
        </h3>
        <p>
          {buy ? "Cost with fee" : "Proceeds after fee"} ·{" "}
          {best ? money(best.cash) : "—"} USDC. Signed{" "}
          {buy ? "maximum" : "minimum"} · {scene.limit.toLocaleString("en-US")}{" "}
          USDC.
        </p>
      </div>
    </>
  );
}
