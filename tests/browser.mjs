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
    /Programmable liquidity for perpetuals/,
  );
  await page.evaluate(() => document.fonts.ready);
  if (process.env.SCREEN_DIR)
    await page.screenshot({
      path: process.env.SCREEN_DIR + "/rivalt-home.png",
    });
  const sections = [
    ["Architecture", "architecture"],
    ["Makers", "makers"],
    ["Execution", "execution"],
    ["Risk", "risk"],
  ];
  const sectionNav = page.getByRole("navigation", { name: "Main" });
  for (const [label, id] of sections) {
    await sectionNav.getByRole("link", { name: label, exact: true }).click();
    assert.equal(new URL(page.url()).hash, "#" + id);
  }
  assert.equal(await page.locator('#research, a[href="#research"], main a[href*="github.com"]').count(), 0);
  for (const asset of ["btc", "eth"]) {
    await page.locator(`.demo-markets .coin[src="/markets/${asset}.svg"]`).evaluate(image => image.decode());
  }
  const maker = page.locator("#makers");
  async function quote(method, size, value) {
    await maker.getByRole("button", { name: method, exact: true }).click();
    await maker
      .getByRole("button", { name: size + " lots", exact: true })
      .click();
    assert.equal(await maker.locator("output").textContent(), value);
  }
  await quote("Ladder", 40, "4,040 gross units");
  await quote("Spline", 40, "4,031.2 gross units");
  await quote("Sparse menu", 40, "No quote at this size");
  await quote("Sparse menu", 60, "6,180 gross units");
  await quote("Maker program", 40, "4,040 gross units");
  const lab = page.locator("#execution");
  const fills = () => lab.locator(".leg-amount").allTextContents();
  assert.deepEqual(await fills(), ["40 lots", "60 lots", "0 lots"]);
  assert.match(await lab.locator(".lab-result").textContent(), /10,063/);
  await lab.getByRole("button", { name: "Maker B reprices" }).click();
  assert.deepEqual(await fills(), ["40 lots", "0 lots", "60 lots"]);
  assert.match(await lab.locator(".lab-result").textContent(), /10,123/);
  await lab.getByRole("button", { name: "Limit breached" }).click();
  assert.deepEqual(await fills(), ["0 lots", "0 lots", "0 lots"]);
  assert.match(
    await lab.locator(".lab-result").textContent(),
    /rolls back.*10,183/,
  );
  await page.emulateMedia({ colorScheme: "light" });
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Switch to light mode" }).waitFor();
  const risk = page.locator("#risk");
  for (const [name, bands] of [
    ["Initial book", 0],
    ["Price falls", 2],
    ["Add collateral", 2],
  ]) {
    await risk.getByRole("button", { name }).click();
    assert.equal(await risk.locator(".band-review").count(), bands);
  }
  assert.match(
    await risk.locator(".risk-explanation").textContent(),
    /93 to 85/,
  );
  const parallel = page.locator("#clearing");
  for (const [label, hot] of [
    ["Shared accounting", 2],
    ["Partitioned fees", 0],
    ["Shared nominee", 1],
  ]) {
    await parallel.getByRole("button", { name: label }).click();
    assert.equal(await parallel.locator(".lock-node.hot").count(), hot);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(
    await page
      .locator(".route-trace")
      .first()
      .evaluate((el) => getComputedStyle(el).animationName),
    "none",
  );
  assert.equal(
    await risk
      .locator(".risk-cursor")
      .evaluate((el) => getComputedStyle(el).transitionDuration),
    "0s",
  );
  await page.getByRole("link", { name: "Brand kit" }).click();
  await page.getByRole("heading", { name: "Brand kit" }).waitFor();
  for (const href of await page
    .locator("a[download]")
    .evaluateAll((links) => links.map((a) => a.href))) {
    const res = await page.request.get(href);
    assert.equal(res.status(), 200, href);
    assert.doesNotMatch(res.headers()["content-type"], /text\/html/, href);
  }
  await page.getByRole("link", { name: "Return to site" }).click();
  await page.getByRole("link", { name: "Explore terminal" }).click();
  await page.getByRole("heading", { name: "Order intent" }).waitFor();
  await page.getByRole("button", { name: "Switch to light mode" }).click();
  const depth = page.getByRole("button", { name: "Depth", exact: true });
  assert.equal(await depth.getAttribute("aria-pressed"), "true");
  await depth.click();
  assert.equal(await page.getByRole("heading", { name: "Maker depth" }).count(), 0);
  await depth.click();
  await page.getByRole("heading", { name: "Maker depth" }).waitFor();
  await page.getByRole("button", {name:"Change depth units"}).click();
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
  await page.keyboard.press("Escape");
  await page.getByLabel("Order size", {exact:true}).fill("4.5");
  assert.equal(
    await page.getByRole("button", { name: "Preview order" }).isDisabled(),
    true,
  );
  await page.getByRole("button", { name: "Sell / Short" }).click();
  await page.getByLabel("Order size", {exact:true}).fill("0.5");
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
  await page.getByLabel("Market", { exact: true }).selectOption("ETH");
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
    for (const path of ["/", "/brand/kit.html", "/app"]) {
      await fixture.goto(origin + path);
      await fixture.getByRole("main").waitFor();
      assert.ok(
        await fixture.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path + " overflow at " + width,
      );
      if (width === 375 && path !== "/brand/kit.html" && process.env.SCREEN_DIR)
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
    "Maker gallery, JIT repricing and rollback, indexed risk, accounting locks, reduced motion, terminal and wallet flows, offline fallback and responsive layouts passed.",
  );
} finally {
  await browser.close();
}
