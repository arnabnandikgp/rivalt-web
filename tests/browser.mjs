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
    /Perpetuals with\s*competing makers/,
  );
  await page.evaluate(() => document.fonts.ready);
  if (process.env.SCREEN_DIR)
    await page.screenshot({
      path: process.env.SCREEN_DIR + "/rivalt-home.png",
    });
  const sectionNav = page.getByRole("navigation", { name: "Main" });
  for (const [label, id] of [
    ["Liquidity", "liquidity"],
    ["Execution", "execution"],
    ["Risk engine", "risk"],
    ["Markets", "markets"],
  ]) {
    await sectionNav.getByRole("link", { name: label, exact: true }).click();
    assert.equal(new URL(page.url()).hash, "#" + id);
  }
  const example = page.locator("#execution");
  await example.getByRole("button", { name: "0.1 BTC", exact: true }).click();
  assert.equal(await example.locator(".allocation-row").count(), 1);
  await example.getByRole("button", { name: "0.5 BTC", exact: true }).click();
  assert.equal(await example.locator(".allocation-row").count(), 2);
  await page.getByText("Local scheduling measurement").click();
  assert.equal(await page.locator("details[open]").count(), 1);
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
  const depth = page.getByRole("button", { name: "Depth", exact: true });
  assert.equal(await depth.getAttribute("aria-pressed"), "false");
  await depth.click();
  await page.getByRole("heading", { name: "Maker depth" }).waitFor();
  await page.getByLabel("Order size").fill("0.5");
  await page.getByRole("button", { name: "Preview order" }).click();
  const dialog = page.getByRole("dialog");
  assert.match(await dialog.textContent(), /Kestrel/);
  assert.match(await dialog.textContent(), /Meridian/);
  await page.keyboard.press("Escape");
  await page.getByLabel("Order size").fill("4.5");
  assert.equal(
    await page.getByRole("button", { name: "Preview order" }).isDisabled(),
    true,
  );
  await page.getByRole("button", { name: "Sell / Short" }).click();
  await page.getByLabel("Order size").fill("0.5");
  await page.getByRole("button", { name: "1h", exact: true }).click();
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
    "Landing, BTC/ETH, depth, split preview, capacity refusal, history, wallet connection/disconnection, offline fallback and responsive layouts passed.",
  );
} finally {
  await browser.close();
}
