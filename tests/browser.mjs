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
  await page.getByRole("link", {name:"Open Liquidity research"}).waitFor();
  await page.getByRole("link", {name:"Execution architecture"}).waitFor();
  const maker = page.locator("#makers");
  for (const name of ["Community pool", "Strategy vault", "Professional firm"]) {
    await maker.getByRole("button", {name,exact:true}).click();
    assert.equal(await maker.getByRole("button",{name:"Canonical curve",exact:true}).getAttribute("aria-pressed"), "true");
  }
  assert.equal(await maker.getByRole("button", { name: /\d+ lots/ }).count(), 0);
  for (const [method, title] of [
    ["Canonical curve", "Canonical curve"],
    ["Ladder", "Binding ladder"],
    ["Spline", "Binding spline"],
    ["Sparse menu", "Binding sparse menu"],
    ["Maker program", "Proprietary quote program"],
  ]) {
    await maker.getByRole("button", { name: method, exact: true }).click();
    await maker.getByRole("heading", { name: title, exact: true }).waitFor();
    assert.deepEqual(await maker.locator(".flow-inputs span").allTextContents(), ["Private capital", method]);
    assert.doesNotMatch(await maker.innerText(), /Quote for 60 lots|gross units/);
  }
  for (const [id, scenes] of [["execution",5],["risk",3],["clearing",3]]) {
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
    ["0 ETH","0 ETH","0 ETH"],
  ];
  for (const [i, expected] of fills.entries()) {
    assert.deepEqual(await routes.nth(i).locator(".leg-amount").allTextContents(), expected);
  }
  assert.doesNotMatch((await routes.allInnerTexts()).join(" "), /Illustrative order|Cost with fee|Proceeds after fee|Signed maximum|Signed minimum/);
  assert.match(await routes.nth(2).innerText(),/1 BTC from Passive pool/);
  assert.match(await routes.nth(4).innerText(),/rolls back/);
  const risk = page.locator("#risk .sequence-frame");
  const parallel = page.locator("#clearing .sequence-frame");
  for(const [i,n] of [0,2,2].entries()) assert.equal(await risk.nth(i).locator(".band-review").count(),n);
  for(const [i,n] of [2,0,1].entries()) assert.equal(await parallel.nth(i).locator(".lock-node.hot").count(),n);
  assert.match(await risk.nth(2).getByRole("img").getAttribute("aria-label"), /93 to 85/);
  assert.equal(await risk.first().locator(".risk-cursor").evaluate(el=>getComputedStyle(el).transitionDuration),"0s");
  assert.equal(await page.locator("#architecture .market-diagram").count(),3);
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
