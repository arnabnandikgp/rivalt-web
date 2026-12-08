import test from "node:test";
import assert from "node:assert/strict";
import {
  makeBook,
  maxOrderLots,
  preview,
  ladder,
  assets,
  snapshot,
  marketSeries,
  groupBars,
} from "../src/market.js";
import { decodePrice, readPrices } from "../api/prices.js";

const mid = 50000,
  book = makeBook("BTC", mid);
test("a small order uses one maker and a larger order earns the cheaper split", () => {
  const small = preview("BTC", "buy", "0.1", book, mid);
  assert.deepEqual(small.legs, [{ maker: "Kestrel", quantity: 0.1 }]);
  assert.equal(small.average, 50003.5);
  const split = preview("BTC", "buy", "0.5", book, mid);
  assert.deepEqual(split.legs, [
    { maker: "Kestrel", quantity: 0.24 },
    { maker: "Meridian", quantity: 0.26 },
  ]);
  assert.equal(split.value, 0.24 * 50003.5 + 0.26 * 50007);
  assert.equal(split.fee, split.value * 0.0002);
  const sell = preview("BTC", "sell", "0.5", book, mid);
  assert.equal(sell.average, 2 * mid - split.average);
});
test("BTC previews use three makers above one BTC and show the chosen price levels", () => {
  const atThreshold = preview("BTC", "buy", "1.0", book, mid);
  assert.deepEqual(atThreshold.fills, [
    { cents: 5000350, lots: 240, cumulative: 240 },
    { cents: 5000700, lots: 520, cumulative: 760 },
    { cents: 5001900, lots: 240, cumulative: 1000 },
  ]);

  const aboveThreshold = preview("BTC", "buy", "1.001", book, mid);
  assert.deepEqual(aboveThreshold.fills, [
    { cents: 5000350, lots: 240, cumulative: 240 },
    { cents: 5000700, lots: 520, cumulative: 760 },
    { cents: 5001000, lots: 241, cumulative: 1001 },
  ]);
  assert.equal(aboveThreshold.legs.length, 3);
  assert.equal(preview("BTC", "buy", "5.2", book, mid).legs.length, 3);
  assert.match(preview("BTC", "buy", "5.201", book, mid).error, /5.200 BTC/);
});
test("three-maker BTC preview leaves a lot for the third maker when cheaper depth could fill", () => {
  const buy = [
    { maker: "Kestrel", cents: 5000100, lots: 700 },
    { maker: "Meridian", cents: 5000200, lots: 500 },
    { maker: "Orbit", cents: 5000300, lots: 10 },
  ];
  const result = preview("BTC", "buy", "1.001", { buy }, mid);
  assert.deepEqual(result.fills.map(({ lots }) => lots), [700, 300, 1]);
});
test("ETH published depth can exceed one two-maker route", () => {
  const ethBook = makeBook("ETH", 1500);
  for (const side of ["buy", "sell"]) {
    const rows = ladder(ethBook[side]);
    assert.equal(rows.at(-1).cumulative, 15600);
    assert.match(preview("ETH", side, "120", ethBook, 1500).error, /118.50 ETH/);
    assert.equal(preview("ETH", side, "118.50", ethBook, 1500).legs.length, 2);
  }
});
test("invalid sizes cannot be rounded into a larger or smaller trade", () => {
  for (const size of ["", "0", "0.0009", "-1", "1e-3", "abc", "Infinity"])
    assert.ok(preview("BTC", "buy", size, book, mid).error);
});
test("the ladder groups overlapping levels and sums incremental sizes", () => {
  assert.deepEqual(
    ladder([
      { cents: 101, lots: 3 },
      { cents: 101, lots: 5 },
      { cents: 102, lots: 2 },
    ]),
    [
      { cents: 101, lots: 8, cumulative: 8 },
      { cents: 102, lots: 2, cumulative: 10 },
    ],
  );
});
test("simulated quotes move near-mid quantities while preserving prices and capacity", () => {
  for (const symbol of Object.keys(assets)) {
    const opening = makeBook(symbol, mid);
    const updated = makeBook(symbol, mid, 1);
    for (const side of ["buy", "sell"]) {
      assert.notEqual(updated[side][0].lots, opening[side][0].lots);
      assert.deepEqual(
        updated[side].map(({ cents }) => cents),
        opening[side].map(({ cents }) => cents),
      );
      assert.deepEqual(updated[side].slice(6), opening[side].slice(6));
      assert.ok(updated[side].every(({ lots }) => Number.isInteger(lots) && lots > 0));
      assert.equal(maxOrderLots(updated[side], symbol), maxOrderLots(opening[side], symbol));
    }
  }
});
test("chart mid matches the book, and later ticks preserve closed candles", () => {
  for (const s of Object.keys(assets)) {
    const p = snapshot[s],
      daily = marketSeries(s, p);
    assert.equal(daily.length, 288);
    assert.deepEqual(daily, marketSeries(s, p));
    const mid = daily.at(-1).close,
      book = makeBook(s, mid);
    assert.ok(
      Math.abs((book.buy[0].cents + book.sell[0].cents) / 200 - mid) < 0.00001,
    );
    const later = marketSeries(
      s,
      { value: p.value * 1.01, time: p.time + 300 },
      daily,
    );
    assert.deepEqual(later.slice(0, -1), daily.slice(1));
    const grouped = groupBars(daily, 60);
    assert.equal(grouped.at(-1).close, mid);
    assert.equal(
      Math.max(...grouped.map((b) => b.high)),
      Math.max(...daily.map((b) => b.high)),
    );
  }
});

const feed = "e62df6c8b4a85fe1a67db44dc12de5db330f7ac66b72dc658afedf0f4a415b43";
const wire = Buffer.from(
  "IvEjY51+9M01pwwRFi+/Wg5/fS+W4Z+XsCJGoVaH7mcnlIl0SOZY3gHmLfbItKhf4aZ9tE3BLeXbMw96xmty3GWK/t8PSkFbQ6EzpjnnAwAAY1RsrwAAAAD4////MC4UawAAAAAvLhRrAAAAAMCzWfHiAwAAA5p0tgAAAAAzFXscAAAAAAA=",
  "base64",
);
const account = (data) => ({
  owner: "rec5EKMGg6MxZYaMdyBfgwp4d5rB9T1VQH5pJv5LtFJ",
  data: [data.toString("base64"), "base64"],
});
test("sponsored account bytes bind owner, discriminator, verification, feed and source time", () => {
  const now = wire.readInt32LE(93);
  const p = decodePrice(account(wire), feed, now);
  assert.equal(p.time, now);
  assert.ok(p.value > 0);
  assert.throws(() =>
    decodePrice({ ...account(wire), owner: "other" }, feed, now),
  );
  for (const offset of [0, 40, 41]) {
    const other = Buffer.from(wire);
    other[offset] ^= 1;
    assert.throws(() => decodePrice(account(other), feed, now));
  }
  assert.throws(() => decodePrice(account(wire), feed, now - 60));
});
test("RPC failures are surfaced without inventing an oracle price", async () => {
  await assert.rejects(readPrices(async () => ({ ok: false })));
  await assert.rejects(
    readPrices(async () => ({
      ok: true,
      json: async () => ({ error: { code: 429 } }),
    })),
  );
});
