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
test("three published books can show greater depth than one atomic route", () => {
  for (const side of ["buy", "sell"]) {
    const rows = ladder(book[side]);
    assert.equal(rows.at(-1).cumulative, 5200);
    assert.match(preview("BTC", side, "4.5", book, mid).error, /3.950 BTC/);
    assert.equal(preview("BTC", side, "3.95", book, mid).legs.length, 2);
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
      assert.equal(maxOrderLots(updated[side]), maxOrderLots(opening[side]));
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
