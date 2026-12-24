const { chromium, devices } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const assert = require("node:assert/strict");

(async () => {
  const { createServer } = await import("vite");
  const server = await createServer({
    envDir: false,
    server: { port: 0, host: "127.0.0.1" },
    plugins: [{
      name: "email-notification-test-double",
      enforce: "pre",
      resolveId(id) {
        if (id === "@emailjs/browser") return "\0qa-provider";
      },
      load(id) {
        if (id === "\0qa-provider") {
          return "export default {async send(_, __, details){window.notifications.push(details);throw Error('QA delivery failure')}}";
        }
      },
    }],
  });
  await server.listen();
  const browser = await chromium.launch({ executablePath: process.env.CHROME_EXECUTABLE });
  const base = server.resolvedUrls.local[0];
  const id = "PHX-20261224-0123456789ABCDEF";
  try {
    const profiles = [
      ["Android", devices["Pixel 7"]],
      ["iPhone", devices["iPhone 13"]],
      ["Tablet", devices["iPad Mini"]],
      ["Desktop", { viewport: { width: 1440, height: 900 } }],
    ];
    for (const [profile, configuration] of profiles) {
      const context = await browser.newContext(configuration);
      try {
        const page = await context.newPage();
        const calls = [];
        let failure = true;
        let replay = false;
        await page.addInitScript(() => {
          window.notifications = [];
          window.openAttempts = [];
          window.open = (...args) => { window.openAttempts.push(args); return null; };
        });
        await page.route("**/api/inquiries", async route => {
          calls.push(route.request().postDataJSON());
          if (failure) return route.abort("connectionreset");
          await new Promise(resolve => setTimeout(resolve, 350));
          await route.fulfill({ json: { ok: true, id, submittedAt: "2026-12-24T07:15:00Z", duplicate: replay } });
        });
        const quote = profile === "Tablet";
        await page.goto(base + (quote ? "quote" : "contact?type=General%20Business%20Enquiry"));
        await page.locator("[name=full_name]").fill(" QA team ");
        await page.locator("[name=company_name]").fill("QA company");
        await page.locator("[name=phone]").fill("9876543210");
        await page.locator("[name=location]").fill("Test site");
        if (quote) await page.locator("[name=pipe_diameter]").fill("150");
        else await page.locator("[name=service]").selectOption("Horizontal Directional Drilling");
        await page.locator("[name=message]").fill("Drainage crossing & conduit");
        await page.locator("[name=consent]").check();

        const submit = page.getByRole("button", { name: "Send enquiry", exact: true });
        await submit.click();
        assert.equal(calls.length, 0);
        assert(!(await page.locator("[name=phone]").evaluate(el => el.validity.valid)));
        await page.locator("[name=phone]").fill("+91 98765 43210");
        await submit.click();
        await page.getByRole("alert").waitFor();
        assert.equal(await page.locator("[name=message]").inputValue(), "Drainage crossing & conduit");
        assert.equal(await page.getByRole("link", { name: "Continue on WhatsApp" }).count(), 0);
        assert.equal(await page.evaluate(() => window.openAttempts.length), 0);

        failure = false;
        await submit.click();
        assert(await page.getByRole("button", { name: "Saving enquiry…" }).isDisabled());
        await page.locator("form").evaluate(form => form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })));
        const link = page.getByRole("link", { name: "Continue on WhatsApp" });
        await link.waitFor();
        assert.equal(calls.length, 2);
        assert.equal(calls[0].requestId, calls[1].requestId);
        assert.equal(calls[1].phone, "+919876543210");
        assert.equal(calls[1].email, "");
        assert.equal(calls[1].pipe_diameter, quote ? "150" : "");
        assert.equal(await page.locator("form strong").innerText(), id);
        const url = new URL(await link.getAttribute("href"));
        assert.equal(url.origin + url.pathname, "https://wa.me/917709880820");
        const message = url.searchParams.get("text");
        for (const line of [
          "New Business Inquiry", "Inquiry ID: " + id, "Customer Name: QA team",
          "Mobile Number: +919876543210", "Email: Not provided", "Company: QA company",
          "Project Location: Test site", "Service Required: Horizontal Directional Drilling",
          "Project Requirements: Drainage crossing & conduit",
        ]) assert(message.includes(line), line);
        assert.deepEqual(await page.evaluate(() => window.openAttempts.map(([href]) => href)), [url.href]);
        await page.waitForFunction(() => window.notifications.length === 1);
        assert.equal(await page.evaluate(() => window.notifications[0].reference_id), id);
        assert(await link.isVisible(), "Email failure and blocked redirect must preserve the fallback");
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

        replay = true;
        await page.locator("[name=full_name]").fill("QA team");
        await page.locator("[name=company_name]").fill("QA company");
        await page.locator("[name=phone]").fill("+91 98765 43210");
        await page.locator("[name=location]").fill("Test site");
        if (quote) await page.locator("[name=pipe_diameter]").fill("150");
        else await page.locator("[name=service]").selectOption("Horizontal Directional Drilling");
        await page.locator("[name=message]").fill("Drainage crossing & conduit");
        await page.locator("[name=consent]").check();
        await page.locator("[name=open_whatsapp]").uncheck();
        await submit.click();
        await link.waitFor();
        assert.equal(calls[1].requestId, calls[2].requestId);
        assert.equal(await page.evaluate(() => window.notifications.length), 1);
        assert.equal(await page.evaluate(() => window.openAttempts.length), 1);
        console.log("PASS " + profile + ": validation, retry, loading, saved receipt, duplicate guard and WhatsApp fallback");
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
    await server.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
