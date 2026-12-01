const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const assert = require("node:assert/strict");
(async () => {
  const { createServer } = await import("vite");
  const server = await createServer({
    envDir: false,
    server: { port: 0, host: "127.0.0.1" },
    plugins: [
      {
        name: "provider-test-double",
        enforce: "pre",
        resolveId(id) {
          if (id === "@emailjs/browser") return "\0qa-provider";
        },
        load(id) {
          if (id === "\0qa-provider")
            return "export default {async send(service,template,data,options){if (!service || !template || !options.publicKey) throw Error(); window.sent.push(data); await new Promise(r=>setTimeout(r,500)); if(window.rejectSend)throw Error();return {status:200}}}";
        },
      },
    ],
  });
  await server.listen();
  const base = server.resolvedUrls.local[0];
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_EXECUTABLE,
  });
  try {
    for (const type of [
      "Project Quotation Request",
      "Contact Enquiry",
      "General Business Enquiry",
      "Service Enquiry",
      "Equipment Enquiry",
      "Business Partnership Enquiry",
    ]) {
      const page = await browser.newPage();
      await page.addInitScript(() => {
        window.sent = [];
        window.rejectSend = true;
      });
      const quote = type.startsWith("Project");
      await page.goto(
        base +
          (quote
            ? "quote?service=Horizontal%20Directional%20Drilling"
            : "contact?type=" + encodeURIComponent(type)),
      );
      await page.locator("[name=full_name]").fill(" QA team ");
      await page.locator("[name=company_name]").fill("QA company");
      await page.locator("[name=phone]").fill("1234567890");
      await page.locator("[name=email]").fill("test@example.invalid");
      if (quote) {
        await page.locator("[name=location]").fill("Test location");
        await page.locator("[name=pipe_diameter]").fill("150");
      }
      await page.locator("textarea").fill("Test request");
      await page.locator("[type=checkbox]").check();
      await page.getByText("Send enquiry", { exact: true }).click();
      await page.getByRole("alert").waitFor();
      assert.equal(await page.locator("textarea").inputValue(), "Test request");
      await page.evaluate(() => (window.rejectSend = false));
      await page.getByText("Send enquiry", { exact: true }).click();
      assert(await page.getByText("Sending Enquiry...").isDisabled());
      await page.locator("form").evaluate((el) => el.requestSubmit());
      await page.getByText(/Thank you for contacting/).waitFor();
      const calls = await page.evaluate(() => window.sent);
      assert.equal(calls.length, 2);
      const data = calls[1];
      assert.equal(data.enquiry_type, type);
      assert.equal(data.service, quote || type === "Service Enquiry" ? "Horizontal Directional Drilling" : "Not applicable");
      assert.equal(data.full_name, "QA team");
      assert.equal(data.pipe_diameter, quote ? "150" : "Not applicable");
      assert.equal(data.location, quote ? "Test location" : "Not applicable");
      assert.equal(Object.keys(data).length, 15);
      assert(
        Object.values(data).every((v) => typeof v === "string" && v.length),
      );
      assert.equal(await page.locator("textarea").inputValue(), "");
      assert(
        (await page.locator("form strong").innerText()) === data.reference_id,
      );
      await page.close();
    }
    console.log(
      "PASS: six enquiry types, provider failure and retry, loading, duplicate prevention, success, all 15 keys and reference display.",
    );
  } finally {
    await browser.close();
    await server.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
