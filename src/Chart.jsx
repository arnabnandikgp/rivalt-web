import React, { useEffect, useRef, useState } from "react";
import { groupBars, usd, utc } from "./market.js";

function useCanvas(paint, deps) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    function draw() {
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      const ctx = canvas.getContext("2d");
      ctx.scale(scale, scale);
      paint(ctx, width, height, getComputedStyle(canvas));
    }
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    window.addEventListener("rivalt-theme", draw);
    return () => {
      observer.disconnect();
      window.removeEventListener("rivalt-theme", draw);
    };
  }, deps);
  return ref;
}

export function Spark({ series }) {
  const ref = useCanvas(
    (ctx, w, h, style) => {
      const token = (name) => style.getPropertyValue(name).trim();
      const nums = series
        .filter((_, i) => i % 4 === 0 || i === series.length - 1)
        .map((b) => b.close);
      const low = Math.min(...nums),
        high = Math.max(...nums);
      const color =
        nums.at(-1) >= nums[0] ? token("--brand-positive") : token("--brand-negative");
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      nums.forEach((n, i) => {
        const x = (i * w) / (nums.length - 1),
          y = 3 + ((high - n) / (high - low || 1)) * (h - 6);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    },
    [series],
  );
  return <canvas ref={ref} className="spark" aria-hidden="true" />;
}

export function CandleChart({
  series,
  minutes,
  symbol,
  count,
  volume,
  crosshair,
}) {
  const [cursor, setCursor] = useState(null);
  const bars = groupBars(series, minutes).slice(-count);
  const current = bars.at(-1);
  const selected =
    !crosshair || cursor === null
      ? current
      : bars[Math.min(bars.length - 1, Math.floor(cursor * bars.length))];
  const ref = useCanvas(
    (ctx, w, h, style) => {
      const token = (name) => style.getPropertyValue(name).trim();
      const left = 5,
        top = 16,
        bottom = h - 25,
        right = w - 70;
      const high = Math.max(...bars.map((b) => b.high)),
        low = Math.min(...bars.map((b) => b.low));
      const spread = high - low || high * 0.001;
      const y = (n) => top + 9 + ((high - n) / spread) * (bottom - top - 58);
      const step = (right - left) / bars.length;
      ctx.font = '10px "IBM Plex Mono", monospace';
      ctx.lineWidth = 1;
      const line = (x1, y1, x2, y2, color) => {
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      };
      for (let i = 0; i <= 4; i++) {
        const price = low + (spread * i) / 4,
          row = y(price);
        line(left, row, right, row, token("--brand-border"));
        ctx.fillStyle = token("--brand-muted");
        ctx.fillText(usd(price, 0), right + 7, row + 3);
      }
      for (let i = 0; i < 4; i++) {
        const index = Math.floor((i * bars.length) / 4),
          x = left + (index + 0.5) * step;
        line(x, top, x, bottom, token("--brand-border"));
        ctx.fillStyle = token("--brand-muted");
        ctx.fillText(utc(bars[index].t), Math.max(2, x - 11), h - 7);
      }
      const maxVolume = Math.max(...bars.map((b) => b.volume));
      bars.forEach((b, i) => {
        const x = left + (i + 0.5) * step;
        const color = b.close >= b.open ? token("--brand-positive") : token("--brand-negative");
        const bw = Math.max(1, Math.min(13, step * 0.66));
        line(x, y(b.high), x, y(b.low), color);
        ctx.fillStyle = color;
        ctx.fillRect(
          x - bw / 2,
          Math.min(y(b.open), y(b.close)),
          bw,
          Math.max(1, Math.abs(y(b.open) - y(b.close))),
        );
        ctx.globalAlpha = 0.35;
        const vol = (b.volume / maxVolume) * (bottom - top) * 0.14;
        if (volume) ctx.fillRect(x - bw / 2, bottom - vol, bw, vol);
        ctx.globalAlpha = 1;
      });
      const lastY = y(current.close);
      ctx.setLineDash([3, 4]);
      line(left, lastY, right, lastY, token("--brand-link"));
      ctx.setLineDash([]);
      ctx.fillStyle = token("--brand-link");
      ctx.fillRect(right, lastY - 9, 70, 18);
      ctx.fillStyle = token("--brand-action-text");
      ctx.fillText(usd(current.close), right + 3, lastY + 3);
      if (crosshair && cursor !== null) {
        const x =
          left +
          (Math.min(bars.length - 1, Math.floor(cursor * bars.length)) + 0.5) *
            step;
        ctx.setLineDash([3, 3]);
        line(x, top, x, bottom, token("--brand-muted"));
        ctx.setLineDash([]);
      }
    },
    [series, minutes, cursor, count, volume, crosshair],
  );
  return (
    <>
      <div className="ohlc mono">
        <span>{utc(selected.t)} UTC</span>
        {["open", "high", "low", "close"].map((k) => (
          <span key={k}>
            {k[0].toUpperCase()} <b>{usd(selected[k])}</b>
          </span>
        ))}
      </div>
      <canvas
        className="candles"
        role="img"
        ref={ref}
        aria-label={
          symbol + " demo candlesticks. Latest close $" + usd(current.close)
        }
        onPointerMove={(e) => {
          if (!crosshair) return;
          const rect = e.currentTarget.getBoundingClientRect();
          setCursor(
            Math.max(
              0,
              Math.min(0.999, (e.clientX - rect.left - 5) / (rect.width - 75)),
            ),
          );
        }}
        onPointerLeave={() => setCursor(null)}
      />
    </>
  );
}
