import { useEffect, useState } from "react";
import { assets, marketSeries, snapshot } from "./market.js";
function initial() {
  return Object.fromEntries(
    Object.keys(assets).map((symbol) => [
      symbol,
      {
        point: snapshot[symbol],
        series: marketSeries(symbol, snapshot[symbol]),
        source: "Snapshot",
        demoTime: snapshot[symbol].time,
      },
    ]),
  );
}
export function useMarkets(active = true) {
  const [markets, setMarkets] = useState(initial);
  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    let timer;
    let lastTick = performance.now();
    // Let the simulated tape move around the last known index, even between oracle publications.
    // Its clock never changes the oracle source timestamp or the freshness indicator.
    const animation = setInterval(() => {
      const now = performance.now();
      const elapsed = Math.floor((now - lastTick) / 1000);
      if (elapsed < 1) return;
      lastTick += elapsed * 1000;
      setMarkets((old) =>
        Object.fromEntries(
          Object.entries(old).map(([symbol, m]) => {
            const demoTime = m.demoTime + elapsed;
            return [
              symbol,
              {
                ...m,
                demoTime,
                series: marketSeries(
                  symbol,
                  { value: m.point.value, time: demoTime },
                  m.series,
                ),
              },
            ];
          }),
        ),
      );
    }, 5000);
    async function poll() {
      try {
        const res = await fetch("/api/prices", { signal: controller.signal });
        if (!res.ok) throw Error("Unavailable");
        const values = await res.json();
        const now = Date.now() / 1000;
        for (const symbol of Object.keys(assets)) {
          const point = values[symbol];
          if (
            !Number.isFinite(point?.value) ||
            point.value <= 0 ||
            !Number.isSafeInteger(point.time) ||
            point.time <= 0 ||
            point.time > now + 30
          )
            throw Error("Invalid data");
        }
        if (controller.signal.aborted) return;
        setMarkets((old) =>
          Object.fromEntries(
            Object.keys(assets).map((symbol) => {
              const previous = old[symbol];
              const point =
                values[symbol].time >= previous.point.time
                  ? values[symbol]
                  : previous.point;
              const demoTime = Math.max(previous.demoTime, point.time);
              return [
                symbol,
                {
                  point,
                  demoTime,
                  source: now - point.time > 180 ? "Delayed" : "Live oracle",
                  series:
                    point.time === previous.point.time
                      ? previous.series
                      : marketSeries(
                          symbol,
                          { value: point.value, time: demoTime },
                          previous.source === "Snapshot"
                            ? undefined
                            : previous.series,
                        ),
                },
              ];
            }),
          ),
        );
      } catch {
        if (controller.signal.aborted) return;
        setMarkets((old) =>
          Object.fromEntries(
            Object.entries(old).map(([s, m]) => [
              s,
              {
                ...m,
                source: m.source === "Snapshot" ? "Snapshot" : "Last received",
              },
            ]),
          ),
        );
      }
      if (!controller.signal.aborted) timer = setTimeout(poll, 30000);
    }
    poll();
    return () => {
      controller.abort();
      clearTimeout(timer);
      clearInterval(animation);
    };
  }, [active]);
  return markets;
}
