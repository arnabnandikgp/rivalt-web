export const snapshot = {
  BTC: { value: 42916.39522209, time: 1796484656 },
  ETH: { value: 1309.89815849, time: 1796484656 },
};
export const assets = {
  BTC: { name: "Bitcoin", step: 0.001, decimals: 3, scale: 1, demoSize: "0.5" },
  ETH: { name: "Ethereum", step: 0.01, decimals: 2, scale: 3, demoSize: "15" },
};
export const makers = ["Kestrel", "Meridian", "Orbit"];
export const usd = (n, digits = 2) =>
  n.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
export const compact = (n) =>
  new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(n);
export const utc = (t) => new Date(t * 1000).toISOString().slice(11, 16);
const interval = 300;
function noise(n) {
  const wave = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return wave - Math.floor(wave);
}
function midPrice(point, symbol) {
  const offset =
    (symbol === "BTC" ? 1 : -1) * (1.1 + Math.sin(point.time / 83) * 0.7);
  return Math.round(point.value * (1 + offset / 10000) * 100) / 100;
}
function bar(t, open, close, seed) {
  const wick = open * (0.00019 + noise(seed) * 0.00075);
  return {
    t,
    open,
    close,
    high: Math.max(open, close) + wick,
    low: Math.min(open, close) - wick * 0.8,
    volume: open * (0.14 + 15 * noise(seed + 8) ** 3),
  };
}
export function marketSeries(symbol, point, previous) {
  const end = Math.floor(point.time / interval) * interval;
  const mid = midPrice(point, symbol);
  const last = previous?.at(-1);
  if (last && end >= last.t && end - last.t < 86400) {
    const result = previous.slice();
    if (end === last.t) {
      result[result.length - 1] = {
        ...last,
        close: mid,
        high: Math.max(last.high, mid),
        low: Math.min(last.low, mid),
      };
    } else {
      const count = (end - last.t) / interval;
      for (let i = 1; i <= count; i++) {
        const t = last.t + i * interval;
        result.push(
          bar(
            t,
            result.at(-1).close,
            last.close + ((mid - last.close) * i) / count,
            t,
          ),
        );
      }
    }
    return result.slice(-288);
  }
  const series = [];
  let close = mid;
  for (let i = 0; i < 288; i++) {
    const t = end - interval * i;
    const seed = t / interval + (symbol === "BTC" ? 9 : 210);
    const change =
      (noise(seed) - 0.49) * 0.0037 + Math.sin(seed / 12) * 0.00048;
    const open = close / (1 + change);
    series.push(bar(t, open, close, seed));
    close = open;
  }
  return series.reverse();
}

export function groupBars(series, minutes) {
  const groups = [];
  for (const bar of series) {
    const t = Math.floor(bar.t / (minutes * 60)) * minutes * 60;
    const prior = groups.at(-1);
    if (prior?.t === t) {
      prior.high = Math.max(prior.high, bar.high);
      prior.low = Math.min(prior.low, bar.low);
      prior.close = bar.close;
      prior.volume += bar.volume;
    } else groups.push({ ...bar, t });
  }
  return groups;
}

// Each tier adds quantity at its own price. All trading math uses cents and whole lots.
const tiers = [
  [
    [0.7, 240],
    [3.8, 530],
    [8.6, 480],
  ],
  [
    [1.4, 520],
    [4.6, 650],
    [9.8, 770],
  ],
  [
    [2.0, 320],
    [5.3, 740],
    [11.3, 950],
  ],
];
export function makeBook(symbol, mid, quoteTick = 0) {
  const asset = assets[symbol];
  function levels(sign) {
    return tiers
      .flatMap((rows, maker) => {
        // Move depth between each maker's two closest levels while preserving total capacity.
        const seed =
          quoteTick * 24 + maker * 2 + asset.scale * 6 + (sign > 0 ? 1 : 0);
        const shift = quoteTick
          ? Math.round(rows[0][1] * (noise(seed) - 0.5) * 0.7)
          : 0;
        const adjustments = [shift, -shift, 0];
        return rows.map(([bps, lots], tier) => ({
          maker: makers[maker],
          lots: (lots + adjustments[tier]) * asset.scale,
          cents:
            Math.round(mid * 100) +
            sign * Math.max(1, Math.round((mid * 100 * bps) / 10000)),
        }));
      })
      .sort((a, b) => sign * (a.cents - b.cents));
  }
  return { buy: levels(1), sell: levels(-1) };
}
export function ladder(levels) {
  const rows = [];
  let cumulative = 0;
  for (const { lots, cents } of levels) {
    cumulative += lots;
    if (rows.at(-1)?.cents === cents) {
      rows.at(-1).lots += lots;
      rows.at(-1).cumulative = cumulative;
    } else rows.push({ cents, lots, cumulative });
  }
  return rows;
}
function makerPairs(levels) {
  return makers.flatMap((maker, index) =>
    makers
      .slice(index + 1)
      .map((other) =>
        levels.filter(
          (level) => level.maker === maker || level.maker === other,
        ),
      ),
  );
}
export function maxOrderLots(levels, symbol) {
  if (symbol === "BTC") {
    return levels.reduce((sum, level) => sum + level.lots, 0);
  }
  return Math.max(
    0,
    ...makerPairs(levels).map((pair) =>
      pair.reduce((sum, level) => sum + level.lots, 0),
    ),
  );
}
export function preview(symbol, side, input, book, mid) {
  const { step, decimals } = assets[symbol];
  const quantity = Number(input);
  const lots = Math.round(quantity / step);
  if (
    !Number.isSafeInteger(lots) ||
    lots <= 0 ||
    Math.abs(lots * step - quantity) > 1e-9 ||
    !new RegExp("^\\d*(?:\\.\\d{0," + decimals + "})?$").test(input)
  )
    return {
      error:
        "Enter a positive size in increments of " + step + " " + symbol + ".",
    };
  const levels = book[side];
  // The browser demo showcases a three-maker route for BTC orders above 1 BTC.
  const useAllMakers = symbol === "BTC" && lots > 1 / step;
  let best;
  for (const available of useAllMakers ? [levels] : makerPairs(levels)) {
    let left = lots,
      cost = 0;
    const legs = new Map();
    const fills = [];
    const remainingMakers = new Set(useAllMakers ? makers : []);
    for (const level of available) {
      // Leave one lot for each maker whose best level is still ahead.
      remainingMakers.delete(level.maker);
      const take = Math.min(level.lots, left - remainingMakers.size);
      if (!take) continue;
      cost += take * level.cents;
      legs.set(level.maker, (legs.get(level.maker) || 0) + take);
      fills.push({ cents: level.cents, lots: take });
      left -= take;
      if (left === 0) break;
    }
    if (
      !left &&
      remainingMakers.size === 0 &&
      (!best || (side === "buy" ? cost < best.cost : cost > best.cost))
    )
      best = {
        cost,
        fills,
        legs: [...legs].map(([maker, size]) => ({
          maker,
          quantity: size * step,
        })),
      };
  }
  if (!best)
    return {
      error:
        "Maximum demo size is " +
        (maxOrderLots(levels, symbol) * step).toFixed(decimals) +
        " " +
        symbol +
        ".",
    };
  const average = best.cost / lots / 100;
  const value = (best.cost * step) / 100;
  return {
    quantity,
    average,
    value,
    fee: value * 0.0002,
    legs: best.legs,
    fills: ladder(best.fills),
    impact: ((side === "buy" ? average - mid : mid - average) / mid) * 100,
  };
}
