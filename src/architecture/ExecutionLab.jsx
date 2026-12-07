import React, { useState } from "react";

const stories = ["Original quotes", "Maker B reprices", "Limit breached"];
const orderLots = 100;
const buyLimit = 10130;
const feeLimit = 3;
const lanes = [
  { name: "Maker A", quoted: 100, funded: 40, price: 100 },
  { name: "Maker B", quoted: 60, funded: 60, price: 101 },
  { name: "Maker C", quoted: 100, funded: 100, price: 102 },
];

// In this exhibit each lane has a flat price and a contiguous funded range.
// Compare every one- or two-lane allocation. The protocol supports more complex admission.
function chooseSplit(book) {
  let best;
  for (let a = 0; a < book.length; a++) {
    for (let b = a + 1; b < book.length; b++) {
      for (let q = 0; q <= orderLots; q++) {
        const remaining = orderLots - q;
        if (q > book[a].funded || remaining > book[b].funded) continue;
        const gross = q * book[a].price + remaining * book[b].price;
        const fee = Math.ceil((gross * 2) / 10000);
        const allIn = gross + fee;
        if (best && allIn >= best.allIn) continue;
        const lots = Array(book.length).fill(0);
        lots[a] = q;
        lots[b] = remaining;
        best = { lots, allIn, fee };
      }
    }
  }
  return best;
}

export function ExecutionLab() {
  const [scenario, setScenario] = useState(0);
  const book = lanes.map((lane, i) => {
    const repriced = (i === 1 && scenario >= 1) || (i === 2 && scenario === 2);
    return { ...lane, price: lane.price + (repriced ? 2 : 0) };
  });
  const best = chooseSplit(book);
  const allowed = best.allIn <= buyLimit && best.fee <= feeLimit;
  const lots = allowed ? best.lots : [0, 0, 0];
  return (
    <figure className="execution-lab routing-map">
      <figcaption className="lab-order">
        <strong>Buy 100 lots</strong>
        <span>Illustrative order</span>
      </figcaption>
      <div className="map-choices" role="group" aria-label="Routing scenario">
        {stories.map((label, i) => (
          <button
            key={label}
            aria-pressed={scenario === i}
            onClick={() => setScenario(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <svg
        key={scenario}
        viewBox="0 0 460 223"
        role="img"
        aria-label={book
          .map(
            (lane, i) =>
              lane.name +
              " asks " +
              lane.price +
              " and fills " +
              lots[i] +
              " lots",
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
                Ask {lane.price}
              </text>
              <path
                className="flow"
                pathLength="1"
                d={`M92 ${y} H140 C202 ${y},225 ${end},${active ? 289 : 237} ${end} H${active ? 348 : 250}`}
              />
              <text x="107" y={y - 9} className="leg-amount">
                {lots[i]} lots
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
      <div className="lab-result" aria-live="polite" aria-atomic="true">
        <h3>
          {allowed
            ? lots
                .flatMap((q, i) => (q ? [q + " from " + book[i].name] : []))
                .join(" + ")
            : "The order rolls back."}
        </h3>
        <p>
          {allowed ? "Total cost" : "Cheapest funded split"} ·{" "}
          {best.allIn.toLocaleString("en-US")} units including fees. Signed
          limit · {buyLimit.toLocaleString("en-US")} units.
        </p>
      </div>
    </figure>
  );
}
