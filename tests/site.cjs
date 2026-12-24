const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const { createServer } = require("node:http");
const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const server = createServer((req, res) => {
  const route = new URL(req.url, "http://localhost").pathname;
  let file = path.join("dist", route === "/" ? "index.html" : route);
  if (!path.extname(file)) file += ".html";
  if (!fs.existsSync(file)) {
    res.writeHead(404).end();
    return;
  }
  res.setHeader(
    "Content-Type",
    {
      ".js": "application/javascript",
      ".css": "text/css",
      ".html": "text/html",
      ".webp": "image/webp",
      ".svg": "image/svg+xml",
      ".jpg": "image/jpeg",
    }[path.extname(file)] || "application/octet-stream",
  );
  res.end(fs.readFileSync(file));
});
(async () => {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_EXECUTABLE,
    headless: true,
  });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const routes = [
      "/",
      "/about",
      "/services",
      "/services/horizontal-directional-drilling",
      "/equipment",
      "/projects",
      "/contact",
      "/quote",
      "/privacy",
    ];
    for (const route of routes) {
      await page.goto(base + route);
      await page.locator("h1").waitFor();
      for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920]) {
        await page.setViewportSize({ width, height: 850 });
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          route + " overflow " + width,
        );
      }
      for (const href of await page
        .locator("a")
        .evaluateAll((els) =>
          els
            .map((e) => e.getAttribute("href"))
            .filter((x) => x.startsWith("/")),
        )) {
        assert(routes.includes(new URL(href, base).pathname), href);
      }
      assert(await page.locator('meta[property="og:title"]').count());
    }
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto(base);
    await page.getByRole("button", { name: "Next field photo" }).click();
    await page.getByText("Our team with the Steton S200", { exact: true }).waitFor();
    await page.getByRole("button", { name: "Previous field photo" }).click();
    await page.getByText("Roadside drilling in Ozar", { exact: true }).waitFor();
    const clients = page.locator(".client-strip li");
    assert.equal(await clients.count(), 9);
    for (const name of ["MAS Constructions", "HPCL", "GAIL (India) Limited", "Ruchi Gas"]) {
      await clients.getByRole("img", { name, exact: true }).evaluate(img => img.decode());
    }
    const diagram = page.getByRole("region", { name: "How an HDD crossing is planned and executed" });
    const control = name => diagram.getByRole("button", { name, exact: true });
    await control("Pause").click();
    const stagePhotos = new Set();
    for (let stage = 1; stage <= 6; stage++) {
      await control("Stage " + stage).click();
      await diagram.getByText("Stage " + stage + " of 6").waitFor();
      const photo = diagram.locator("figure img");
      await photo.evaluate(img => img.decode());
      stagePhotos.add(await photo.getAttribute("src"));
    }
    assert.equal(stagePhotos.size, 6);
    for (const [stage, towardEntry] of [[3, false], [4, true], [5, true]]) {
      await control("Stage " + stage).click();
      const direction = await diagram.locator(".hdd-cutaway .bore-progress").evaluate(path => {
        const start = path.getPointAtLength(0);
        const end = path.getPointAtLength(path.getTotalLength());
        return start.x > end.x;
      });
      assert.equal(direction, towardEntry, "Wrong diagram direction at stage " + stage);
    }
    await control("Stage 6").click();
    await diagram.getByText("Handed over").waitFor();
    await page.keyboard.press("ArrowRight");
    assert.equal(await control("Stage 1").getAttribute("aria-pressed"), "true");
    await control("Previous").click();
    await page.keyboard.press("ArrowLeft");
    await diagram.getByText("Pull in the pipe or duct").waitFor();
    await control("Next stage").click();
    await diagram.getByText("Check and hand over").waitFor();
    await control("Play").click();
    await control("Pause").waitFor();
    const albums = page.locator("#gallery .site-photos button");
    const viewer = page.locator("#gallery dialog");
    const sources = new Set();
    assert.equal(await albums.count(), 9);
    for (const album of await albums.all()) {
      const count = parseInt(await album.locator(".photo-count").innerText(), 10);
      await album.click();
      for (let i = 0; i < count; i++) {
        await viewer.locator("img").evaluate(img => img.decode());
        sources.add(await viewer.locator("img").getAttribute("src"));
        await viewer.getByRole("button", { name: "Next photo" }).click();
      }
      await viewer.getByRole("button", { name: "Close photo" }).click();
    }
    assert.equal(sources.size, 54);
    assert.equal([...sources].filter(src => src.startsWith("/images/field/")).length, 27);
    await page.getByRole("button", { name: "Navigation menu" }).click();
    await page.locator("#navigation").getByRole("link", { name: "Services", exact: true }).click();
    await page.getByRole("link", { name: "Explore HDD services" }).click();
    const stages = page.locator(".hdd-workflow details");
    await stages.first().waitFor({ state: "visible" });
    assert.equal(await stages.count(), 6);
    assert(await stages.first().locator("p").isVisible());
    await stages.last().locator("summary").focus();
    await page.keyboard.press("Enter");
    assert(await stages.last().locator("p").isVisible());
    assert(!(await stages.first().locator("p").isVisible()));
    await page
      .locator("main")
      .getByText("Get a Quote", { exact: true })
      .click();
    await page.locator("[name=pipe_material]").waitFor({ state: "visible" });
    assert.equal(await page.locator("select[name=service]").count(), 0);
    await page.goto(base + "/services");
    assert.equal(await page.locator(".service-card-image").count(), 1);
    await page.getByRole("heading", { name: "Horizontal Directional Drilling" }).waitFor();
    await page.goto(base + "/equipment");
    await page.locator(".equipment-gallery .picker button").last().click();
    assert(await page.locator("dialog").isVisible());
    await page.keyboard.press("Escape");
    assert(!(await page.locator("dialog").isVisible()));
    await page.getByText("Air hammer drilling in rock").click();
    const hammer = page.locator("#air-hammer");
    await hammer.waitFor();
    await page.waitForFunction(() => document.querySelector("#air-hammer").getBoundingClientRect().top < innerHeight / 2, null, { timeout: 4000 });
    assert(await hammer.locator("svg[role=img]").isVisible());
    await page.goto(base + "/contact");
    const office = page.locator("main address");
    await office.getByText("432-Complex, Akole 422601, Maharashtra, India").waitFor();
    assert.equal(await office.locator("a[href^=tel]").count(), 2);
    assert.equal(await office.locator("a[href^=mailto]").count(), 1);
    const maps = new URL(await office.getByText("Get directions on Google Maps").getAttribute("href"));
    assert.equal(maps.searchParams.get("destination"), "432-Complex, Akole 422601, Maharashtra, India");
    await page.getByText("Send enquiry", { exact: true }).click();
    assert(await page.locator("input:invalid").count());
    await page.locator("[name=full_name]").fill("QA");
    await page.locator("[name=email]").fill("invalid");
    assert(
      !(await page
        .locator("[name=email]")
        .evaluate((el) => el.checkValidity())),
    );
    await page.locator("[name=email]").fill("qa@example.invalid");
    await page.locator("[name=phone]").fill("+91 98765 43210");
    await page.locator("[name=company_name]").fill("QA company");
    await page.locator("[name=location]").fill("QA project site");
    await page.locator("[name=service]").selectOption("Horizontal Directional Drilling");
    await page.locator("textarea").fill("Browser validation test");
    await page.locator("[name=consent]").check();
    await page.route("**/api/inquiries", route => route.abort());
    await page.getByText("Send enquiry", { exact: true }).click();
    await page.getByRole("alert").waitFor();
    assert.equal(
      await page.locator("textarea").inputValue(),
      "Browser validation test",
    );
    assert.deepEqual(errors, []);
    console.log(
      "PASS: nine routes at eight widths, links, metadata, mobile navigation, six drilling stages, air hammer deep link, 54 gallery photos, quote fields, image viewer, validation and failed send.",
    );
  } finally {
    await browser.close();
    server.close();
  }
})().catch((e) => {
  console.error(e);
  server.close();
  process.exitCode = 1;
});
