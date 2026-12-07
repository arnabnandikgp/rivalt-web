import { defineConfig } from "vite";
import prices from "./api/prices.js";

function installPrices(server) {
  server.middlewares.use("/api/prices", (req, res) => {
    res.status = (code) => {
      res.statusCode = code;
      return res;
    };
    res.json = (data) => {
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify(data));
    };
    return prices(req, res);
  });
}

export default defineConfig({
  build: {
    rollupOptions: {
      input: ["index.html", "brand/kit.html", "brand/convergence.html"],
    },
  },
  plugins: [
    {
      name: "local-oracle",
      configureServer: installPrices,
      configurePreviewServer: installPrices,
    },
  ],
});
