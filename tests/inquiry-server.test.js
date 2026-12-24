import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import handler from "../api/inquiries.js";

const secret = "test-only-secret-12345678901234567890";
const example = {
  requestId: "14d848aa-7701-4182-b3ec-2699838d2765",
  type: "Contact Enquiry",
  full_name: "QA Person", company_name: "Test company", phone: "+919876543210",
  email: "", location: "Test site", service: "Horizontal Directional Drilling",
  message: "=IMPORTDATA(\"unsafe\")", start_date: "", crossing_length: "",
  pipe_diameter: "", pipe_material: "", crossing_type: "", website: "", consent: "on",
};

function mockCrm({ flush, busy = false } = {}) {
  const rows = [[]];
  const cache = new Map();
  const properties = { INQUIRY_SHARED_SECRET: secret, CRM_SPREADSHEET_ID: "private-crm" };
  const range = (row, col, height = 1, width = 1) => ({
    createTextFinder(value) {
      const matches = rows.slice(row - 1, row - 1 + height)
        .flatMap((entry, i) => entry[col - 1] === value ? [{ getRow: () => i + row }] : []);
      return { matchEntireCell: () => ({ findNext: () => matches[0], findAll: () => matches }) };
    },
    getValue: () => rows[row - 1][col - 1],
    getValues: () => [rows[row - 1].slice(col - 1, col - 1 + width)],
    setValues: values => { rows[row - 1] = values[0]; },
  });
  const context = {
    Date,
    Utilities: {
      DigestAlgorithm: { SHA_256: "SHA_256" },
      computeDigest: (_, input) => [...createHash("sha256").update(input).digest()],
      formatDate: (_, zone, pattern) => {
        assert.equal(zone, "Asia/Kolkata");
        assert.equal(pattern, "yyyyMMdd");
        return "20261224";
      },
      getUuid: randomUUID,
    },
    LockService: { getScriptLock: () => ({ tryLock: () => !busy, releaseLock() {} }) },
    CacheService: { getScriptCache: () => ({ get: key => cache.get(key), put: (key, count) => cache.set(key, count) }) },
    SpreadsheetApp: {
      openById: id => {
        assert.equal(id, "private-crm");
        return { getSheetByName: () => ({ getLastRow: () => rows.length, getMaxRows: () => 1000, getRange: range }) };
      },
      flush: flush ?? (() => {}),
    },
    PropertiesService: { getScriptProperties: () => ({ getProperty: key => properties[key] }) },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: data => ({ setMimeType: () => JSON.parse(data) }) },
  };
  runInNewContext(readFileSync(new URL("../apps-script/Code.gs", import.meta.url), "utf8"), context);
  return {
    rows,
    submit: (fields = {}) => context.doPost({
      postData: { contents: JSON.stringify({ ...example, secret, rateKey: "a".repeat(64), ...fields }) },
    }),
  };
}

test("Apps Script validates and authenticates before writing", () => {
  const crm = mockCrm();
  assert.equal(crm.submit({ secret: "incorrect" }).code, "unauthorized");
  for (const fields of [
    { phone: "9876543210" }, { email: "invalid@" }, { company_name: " " },
    { start_date: "2026-02-30" }, { website: "bot" }, { consent: "" }, { service: "Unknown" },
  ]) assert.equal(crm.submit(fields).code, "invalid");
  assert.equal(crm.rows.length, 1);
});

test("Apps Script stores dates, protects formulas and returns one receipt for retries", () => {
  const crm = mockCrm();
  const result = crm.submit();
  assert.equal(result.ok, true);
  assert.match(result.id, /^PHX-20261224-[A-F0-9]{16}$/);
  assert.equal(result.duplicate, false);
  assert.equal(crm.rows[1][2], "New");
  assert(crm.rows[1][1] instanceof Date);
  assert.equal(crm.rows[1][6], "'+919876543210");
  assert.equal(crm.rows[1][11], "'=IMPORTDATA(\"unsafe\")");
  assert.deepEqual(crm.submit(), { ...result, duplicate: true });
  assert.deepEqual(crm.submit({ requestId: randomUUID() }), { ...result, duplicate: true });
  assert.equal(crm.submit({ location: "A different location" }).code, "conflict");
  assert.equal(crm.rows.length, 2);
});

test("Apps Script limits repeated new requests and handles a busy lock", () => {
  assert.equal(mockCrm({ busy: true }).submit().code, "busy");
  const crm = mockCrm();
  for (let i = 0; i < 8; i++) assert.equal(crm.submit({ requestId: randomUUID(), message: "Project " + i }).ok, true);
  assert.equal(crm.submit({ requestId: randomUUID(), message: "Another project" }).code, "rate_limit");
  assert.equal(crm.rows.length, 9);
});

test("Vercel proxy verifies the caller and accepts only a confirmed receipt", async t => {
  const variables = {
    INQUIRY_APPS_SCRIPT_URL: "https://script.google.com/macros/s/TEST_abc123/exec",
    INQUIRY_SHARED_SECRET: secret,
  };
  for (const [key, value] of Object.entries(variables)) {
    const previous = process.env[key];
    process.env[key] = value;
    t.after(() => {
      if (previous === undefined) delete process.env[key];
      else process.env[key] = previous;
    });
  }
  const forward = t.mock.method(globalThis, "fetch", async (_, options) => {
    const incoming = JSON.parse(options.body);
    assert.equal(incoming.secret, secret);
    assert.match(incoming.rateKey, /^[a-f0-9]{64}$/);
    return Response.json({ ok: true, id: "PHX-20261224-AABBCCDDEEFF0011", submittedAt: "2026-12-24T08:00:00.000Z", duplicate: false });
  });
  const origin = "https://pheronix-hdd-website.vercel.app";
  const request = { method: "POST", headers: { origin, "content-type": "application/json", "x-vercel-forwarded-for": "198.51.100.2" }, body: example };
  const response = {
    statusCode: 0,
    setHeader(name, value) { if (name === "Cache-Control") assert.equal(value, "no-store"); },
    status(code) { this.statusCode = code; return this; },
    json(data) { this.data = data; },
  };
  await handler({ ...request, headers: { ...request.headers, origin: "https://example.invalid" } }, response);
  assert.equal(response.statusCode, 403);
  await handler({ ...request, method: "GET" }, response);
  assert.equal(response.statusCode, 405);
  assert.equal(forward.mock.callCount(), 0);
  await handler(request, response);
  assert.equal(response.statusCode, 200);
  assert.equal(response.data.id, "PHX-20261224-AABBCCDDEEFF0011");
  assert(!JSON.stringify(response.data).includes(secret));
  forward.mock.mockImplementation(async () => Response.json({ ok: true, id: "bad" }));
  await handler(request, response);
  assert.deepEqual(response.data, { ok: false, code: "unavailable" });
  assert.equal(response.statusCode, 503);
  forward.mock.mockImplementation(async () => { throw Error("test network error"); });
  await handler(request, response);
  assert.equal(response.statusCode, 503);
});
