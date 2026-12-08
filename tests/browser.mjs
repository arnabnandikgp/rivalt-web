import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const origin = process.env.DEMO_URL ?? "http://127.0.0.1:5173";
const browser = await chromium.launch(
  process.env.CHROME_BIN
    ? { executablePath: process.env.CHROME_BIN }
    : { channel: "chrome" },
);
try {
  const errors = [];
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(origin);
  assert.match(
    await page.getByRole("heading", { level: 1 }).textContent(),
    /Many makers\.\s*One venue\./,
  );
  await page.evaluate(() => document.fonts.ready);
  if (process.env.SCREEN_DIR)
    await page.screenshot({
      path: process.env.SCREEN_DIR + "/rivalt-home.png",
    });
  const sections = [
    ["Structure", "architecture"],
    ["Liquidity", "makers"],
    ["Execution", "execution"],
    ["Risk", "risk"],
    ["Ecosystem", "ecosystem"],
  ];
  const sectionNav = page.getByRole("navigation", { name: "Main" });
  for (const [label, id] of sections) {
    await sectionNav.getByRole("link", { name: label, exact: true }).click();
    assert.equal(new URL(page.url()).hash, "#" + id);
  }
  assert.equal(await page.locator('#research, a[href="#research"]').count(), 0);
  for (const asset of ["btc", "eth"]) {
    await page.locator(`.demo-markets .coin[src="/markets/${asset}.svg"]`).evaluate(image => image.decode());
  }
  assert.equal(await page.locator("main > section").count(), 8);
  const markets = page.getByRole("region", { name: "Explore Rivalt." });
  assert.match(await markets.innerText(), /The terminal uses simulated liquidity/);
  assert.equal(await markets.locator('a[href^="https://"]').count(), 0);
  const maker = page.locator("#makers");
  const atlas = maker.getByRole("figure", { name: "Open Liquidity architecture" });
  for (const name of ["Professional market makers", "Community liquidity pools", "Strategy vaults"]) {
    assert.ok(await atlas.getByText(name, { exact: true }).isVisible());
  }
  const pricing = atlas.getByRole("button");
  assert.deepEqual(await pricing.evaluateAll(nodes => nodes.map(node => node.getAttribute("aria-label"))),
    ["Canonical curve", "Binding ladder", "Binding spline", "Sparse quotations", "Proprietary maker program"]);
  for (const button of await pricing.all()) {
    assert.ok(await button.isVisible());
    await button.hover();
    assert.equal(await atlas.locator('.atlas-wide-wire g[data-active="true"]').count(), 4);
    await button.click();
    assert.equal(await button.getAttribute("aria-pressed"), "true");
  }
  for (const op of ["On-chain JIT routing", "Financial admission", "Atomic clearing"]) {
    assert.ok(await atlas.getByText(op, { exact: true }).isVisible());
  }
  for (const [id, scenes] of [["execution",4],["risk",3],["clearing",3]]) {
    const panel = page.locator("#"+id);
    const banner = panel.locator(".sequence-banner");
    await banner.scrollIntoViewIfNeeded();
    assert.equal(await banner.getByRole("button").count(), 0);
    const first = await banner.innerText();
    const seen = new Set([first]);
    let previous = first;
    for (let i = 0; i < scenes; i++) {
      await page.waitForFunction(({id,previous}) => document.querySelector("#"+id+" .sequence-banner").innerText !== previous, {id,previous}, {timeout:5500});
      previous = await banner.innerText();
      assert.doesNotMatch(previous, /\d+\s*\/\s*\d+/);
      seen.add(previous);
    }
    assert.equal(previous, first);
    assert.equal(seen.size, scenes);
  }
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Switch to light mode" }).waitFor();
  const routes = page.locator("#execution .sequence-frame");
  const fills = [
    ["0.4 BTC","0.6 BTC","0 BTC"],
    ["0.4 BTC","0 BTC","0.6 BTC"],
    ["No margin","0 BTC","1 BTC"],
    ["0 ETH","4 ETH","6 ETH"],
  ];
  for (const [i, expected] of fills.entries()) {
    assert.deepEqual(await routes.nth(i).locator(".leg-amount").allTextContents(), expected);
  }
  assert.doesNotMatch((await routes.allInnerTexts()).join(" "), /Illustrative order|Cost with fee|Proceeds after fee|Signed maximum|Signed minimum/);
  assert.match(await routes.nth(2).innerText(),/1 BTC from Passive pool/);
  assert.deepEqual(await routes.locator(".fill-label").allTextContents(), fills.map(() => "Atomic fill"));
  const risk = page.locator("#risk .sequence-frame");
  const parallel = page.locator("#clearing .sequence-frame");
  for(const [i,n] of [0,2,2].entries()) assert.equal(await risk.nth(i).locator(".band-review").count(),n);
  for(const [i,n] of [2,0,1].entries()) assert.equal(await parallel.nth(i).locator(".lock-node.hot").count(),n);
  assert.match(await risk.nth(2).getByRole("img").getAttribute("aria-label"), /93 to 85/);
  assert.equal(await risk.first().locator(".risk-cursor").evaluate(el=>getComputedStyle(el).transitionDuration),"0s");
  assert.equal(await page.locator("#architecture .market-diagram").count(),3);
  assert.equal(await page.getByRole("link", { name: "Brand kit" }).count(), 0);
  await markets.getByRole("link", { name: "Explore terminal" }).click();
  await page.getByRole("heading", { name: "Order intent" }).waitFor();
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  assert.equal(await page.getByRole("button", { name: /switch to .* mode/i }).count(), 0);
  assert.ok(await page.getByRole("button", { name: "Portfolio" }).isDisabled());
  const market = page.getByLabel("Market", { exact: true });
  assert.deepEqual(await market.locator("option").allTextContents(), ["BTC", "ETH"]);
  assert.match(await page.locator(".leverage-badge").textContent(), /40×/);
  const margin = page.locator(".margin-mode summary");
  await margin.click();
  assert.ok(await page.getByRole("radio", { name: "Cross" }).isChecked());
  const isolated = page.getByRole("radio", { name: "Isolated" });
  await isolated.check();
  await isolated.press("Escape");
  assert.match(await margin.textContent(), /Isolated/);
  assert.equal(await isolated.isVisible(), false);
  const depth = page.getByRole("button", { name: "Depth", exact: true });
  assert.equal(await depth.getAttribute("aria-expanded"), "false");
  assert.equal(await page.getByRole("heading", { name: "Maker depth" }).count(), 0);
  await depth.click();
  await page.getByRole("heading", { name: "Maker depth" }).waitFor();
  assert.equal(await depth.getAttribute("aria-expanded"), "true");
  await page.getByRole("button", { name: "Change depth units" }).click();
  const orderSize = page.getByLabel("Order size", { exact: true });
  const highlightedAsks = page.locator(".book .ask[data-filled] .depth-fill");
  const highlightedBids = page.locator(".book .bid[data-filled] .depth-fill");
  const highlightedQuantity = async (rows) =>
    (await rows.allTextContents()).reduce((sum, quantity) => sum + Number(quantity), 0);
  await orderSize.fill("1.001");
  assert.equal(await page.locator(".route-leg").count(), 3);
  assert.ok(Math.abs(await highlightedQuantity(highlightedAsks) - 1.001) < 1e-9);
  assert.equal(await highlightedBids.count(), 0);
  const bestBidSize = ".book .book-mid + .bid span:nth-of-type(2)";
  const initialSize = await page.locator(bestBidSize).textContent();
  await page.waitForFunction(
    ({ selector, initial }) => {
      const size = document.querySelector(selector)?.textContent;
      return Boolean(size && size !== initial);
    },
    { selector: bestBidSize, initial: initialSize },
    { timeout: 7000 },
  );
  await depth.click();
  assert.equal(await depth.getAttribute("aria-expanded"), "false");
  await page.getByRole("heading", { name: "Maker depth" }).waitFor({ state: "hidden" });
  await depth.click();
  await page.getByRole("heading", { name: "Maker depth" }).waitFor();
  await page.getByRole("button", {name:"Max",exact:true}).click();
  assert.equal(await page.getByRole("button", {name:"Preview order"}).isEnabled(), true);
  await page.getByRole("button",{name:"Expand chart"}).click();
  await page.keyboard.press("Escape");
  await page.getByRole("button",{name:"Expand chart"}).waitFor();
  await page.getByLabel("Order size", {exact:true}).fill("0.5");
  await page.getByRole("button", { name: "Preview order" }).click();
  const dialog = page.getByRole("dialog");
  assert.match(await dialog.textContent(), /Kestrel/);
  assert.match(await dialog.textContent(), /Meridian/);
  assert.match(await dialog.textContent(), /Margin mode\s*Isolated/);
  await page.keyboard.press("Escape");
  await orderSize.fill("5.3");
  assert.equal(
    await page.getByRole("button", { name: "Preview order" }).isDisabled(),
    true,
  );
  assert.equal(await highlightedAsks.count(), 0);
  await page.getByRole("button", { name: "Sell / Short" }).click();
  await page.getByRole("button", { name: "Change depth units" }).click();
  await orderSize.fill("0.5");
  assert.equal(await highlightedAsks.count(), 0);
  assert.ok(Math.abs(await highlightedQuantity(highlightedBids) - 0.5) < 1e-9);
  await page.getByRole("button", { name: "1h", exact: true }).click();
  const zoomOut = page.getByRole("button", { name: "Zoom out" });
  assert.equal(await zoomOut.isDisabled(), true);
  await page.getByRole("button", { name: "Zoom in" }).click();
  assert.equal(await zoomOut.isEnabled(), true);
  await zoomOut.click();
  await page.getByRole("button", { name: "Position history" }).click();
  await page
    .getByRole("columnheader", { name: "Realized P&L", exact: true })
    .waitFor();
  if (process.env.SCREEN_DIR)
    await page.screenshot({
      path: process.env.SCREEN_DIR + "/rivalt-terminal.png",
    });
  await market.selectOption("ETH");
  assert.match(page.url(), /market=ETH/);
  await page.locator('.instrument .coin[src="/markets/eth.svg"]').evaluate(image => image.decode());
  await page.getByRole("button", { name: "Connect wallet" }).click();
  assert.match(await dialog.textContent(), /No Solana wallet detected/);
  await page.keyboard.press("Escape");

  const offline = await browser.newContext();
  const fixture = await offline.newPage();
  fixture.on("pageerror", (e) => errors.push(e.message));
  await fixture.route("**/api/prices", (route) =>
    route.fulfill({ status: 503, body: "Unavailable" }),
  );
  // A wallet with connection permissions only. A signature request would fail this flow.
  await fixture.addInitScript(() => {
    const account = {
      address: "DemoPublicAddress111111111111111111111111111",
      chains: ["solana:mainnet"],
    };
    const wallet = {
      version: "1.0.0",
      name: "Test wallet",
      chains: account.chains,
      accounts: [account],
      features: {
        "standard:connect": {
          version: "1.0.0",
          connect: async () => ({ accounts: [account] }),
        },
        "standard:disconnect": { version: "1.0.0", disconnect: async () => {} },
      },
    };
    window.addEventListener("wallet-standard:app-ready", (event) =>
      event.detail.register(wallet),
    );
  });
  await fixture.goto(origin + "/app");
  await fixture.getByText(/Snapshot · Pyth/).waitFor();
  await fixture.getByRole("button", { name: "Connect wallet" }).click();
  await fixture.getByRole("button", { name: "Test wallet" }).click();
  await fixture.getByRole("button", { name: "Demo…1111" }).click();
  await fixture.getByRole("button", { name: "Disconnect" }).click();
  await fixture.getByRole("button", { name: "Connect wallet" }).waitFor();
  for (const width of [375, 768, 1280]) {
    await fixture.setViewportSize({ width, height: 850 });
    for (const path of ["/", "/app"]) {
      await fixture.goto(origin + path);
      await fixture.getByRole("main").waitFor();
      assert.ok(
        await fixture.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path + " overflow at " + width,
      );
      if (width === 375 && process.env.SCREEN_DIR)
        await fixture.screenshot({
          path:
            process.env.SCREEN_DIR +
            (path === "/"
              ? "/rivalt-mobile-home.png"
              : "/rivalt-mobile-terminal.png"),
        });
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    "Maker gallery, JIT repricing and admission, indexed risk, accounting locks, reduced motion, terminal and wallet flows, offline fallback and responsive layouts passed.",
  );
} finally {
  await browser.close();
}
