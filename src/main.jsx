import React from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const root = createRoot(document.getElementById("root"));
if (location.pathname.replace(/\/$/, "") === "/app") {
  const [{ Terminal }, { useMarkets }] = await Promise.all([
    import("./Terminal.jsx"),
    import("./useMarkets.js"),
  ]);
  function DemoTerminal() {
    const markets = useMarkets();
    return <Terminal markets={markets} />;
  }
  root.render(<DemoTerminal />);
} else {
  const { Landing } = await import("./Landing.jsx");
  root.render(<Landing />);
}
