import React from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import { Landing } from "./Landing.jsx";
import { Terminal } from "./Terminal.jsx";
import { useMarkets } from "./useMarkets.js";
import "./styles.css";

function App() {
  const markets = useMarkets();
  return location.pathname.replace(/\/$/, "") === "/app" ? (
    <Terminal markets={markets} />
  ) : (
    <Landing markets={markets} />
  );
}
createRoot(document.getElementById("root")).render(<App />);
