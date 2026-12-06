import React, { useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";

const phases = ["Discover", "Sign", "Check", "Commit"];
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
  const [step, setStep] = useState(3);
  const atBank = step >= 2;
  const book = lanes.map((lane, i) => {
    const repriced = (i === 1 && scenario >= 1) || (i === 2 && scenario === 2);
    return { ...lane, price: lane.price + (atBank && repriced ? 2 : 0) };
  });
  const best = chooseSplit(book);
  const allowed = best.allIn <= buyLimit && best.fee <= feeLimit;
  const committed = step === 3 && allowed;
  const split = best.lots
    .flatMap((q, i) => (q ? [q + " lots from " + book[i].name] : []))
    .join(" and ");
  const title = [
    "The SDK finds three candidates.",
    "The trader signs the limits.",
    "Clearing reads the landing quotes.",
    allowed ? "Two maker legs commit together." : "The order rolls back.",
  ][step];
  const body = [
    "The preview considers A, B and C. Their quoted lots are offers. The trader has yet to authorize a fill.",
    `Buy ${orderLots} lots from these makers for up to ${buyLimit.toLocaleString("en-US")} units in total, with a fee ceiling of ${feeLimit} units. The final split is open.`,
    "A quotes all 100 lots at the lowest price. Its collateral supports only 40 here. Clearing checks both sides of each candidate split.",
    allowed
      ? `${split} fill the order for ${best.allIn.toLocaleString("en-US")} units including a ${best.fee}-unit fee. Positions, used depth and risk membership update together.`
      : `The cheapest funded split costs ${best.allIn.toLocaleString("en-US")} units including fees, above the signed ceiling. Positions and maker depth stay as they were.`,
  ][step];
  return (
    <div className="execution-lab">
      <div className="lab-order">
        <strong>Buy 100 lots</strong>
        <span>Illustrative order · quote units</span>
      </div>
      <div className="lab-stages" role="group" aria-label="Order stage">
        {phases.map((phase, i) => (
          <button
            key={phase}
            aria-pressed={step === i}
            onClick={() => setStep(i)}
          >
            {phase}
          </button>
        ))}
      </div>
      <div className="book-scroll">
        <table className="book-table">
          <caption className="sr">
            Example maker asks and quantities in lots
          </caption>
          <thead>
            <tr>
              {["Maker", "Ask", "Offered", "Funded¹", "Filled"].map((s) => (
                <th key={s} scope="col">
                  {s}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {book.map((lane, i) => (
              <tr
                key={lane.name}
                className={committed && best.lots[i] ? "winning-row" : ""}
              >
                <th scope="row">{lane.name}</th>
                <td>{lane.price}</td>
                <td>{lane.quoted}</td>
                <td>{atBank ? lane.funded : "—"}</td>
                <td>{step === 3 ? (committed ? best.lots[i] : 0) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="table-note">
        ¹ Maximum accepted size in this example. Other books can admit some
        sizes and skip others.
      </p>
      <div className="lab-result" aria-live="polite" aria-atomic="true">
        <div className="stage-report" key={step + "-" + scenario}>
          <h3>{title}</h3>
          <p>{body}</p>
        </div>
      </div>
      <div className="lab-tools">
        <label>
          At landing
          <select
            value={scenario}
            onChange={(e) => {
              setScenario(Number(e.target.value));
              setStep(3);
            }}
          >
            {stories.map((s, i) => (
              <option key={s} value={i}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <div className="step-tools">
          <button
            onClick={() => setStep(step - 1)}
            disabled={step === 0}
            aria-label="Previous order stage"
          >
            <ArrowLeft size={16} />
          </button>
          <button onClick={() => setStep((step + 1) % phases.length)}>
            {step === 3 ? (
              <>
                Replay <RotateCcw size={14} />
              </>
            ) : (
              <>
                Next <ArrowRight size={14} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
