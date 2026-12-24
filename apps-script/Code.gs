const CRM = {
  sheetName: 'Inquiries',
  timezone: 'Asia/Kolkata',
  statuses: ['New', 'Contacted', 'In Progress', 'Completed', 'Rejected'],
  columns: [
    'Inquiry ID', 'Submitted at (IST)', 'Status', 'Follow-up date', 'Internal notes',
    'Full name', 'Mobile', 'Email', 'Company', 'Project location', 'Service required',
    'Project requirements', 'Enquiry type', 'Expected start date', 'Crossing length (m)',
    'Pipe diameter (mm)', 'Pipe material', 'Crossing type', 'Request ID', 'Fingerprint'
  ],
  types: [
    'Project Quotation Request', 'Contact Enquiry', 'General Business Enquiry',
    'Service Enquiry', 'Equipment Enquiry', 'Business Partnership Enquiry'
  ],
  services: ['Horizontal Directional Drilling', 'Equipment', 'Other / Not sure'],
  duplicateWindowMs: 15 * 60 * 1000
};

function setupInquiryCrm() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  if (!book) throw new Error('Run setup from a script bound to the private CRM spreadsheet.');
  const props = PropertiesService.getScriptProperties();
  const configuredBook = props.getProperty('CRM_SPREADSHEET_ID');
  if (configuredBook && configuredBook !== book.getId()) throw new Error('This script is already connected to a different spreadsheet.');
  book.setSpreadsheetTimeZone(CRM.timezone);
  const sheet = book.getSheetByName(CRM.sheetName) || book.insertSheet(CRM.sheetName);
  if (sheet.getLastRow() && sheet.getRange(1, 1, 1, CRM.columns.length).getDisplayValues()[0].join('|') !== CRM.columns.join('|')) {
    throw new Error('The Inquiries sheet already contains different headers.');
  }
  sheet.getRange(1, 1, 1, CRM.columns.length).setValues([CRM.columns])
    .setBackground('#19162b').setFontColor('#ffffff').setFontWeight('bold');
  sheet.setRowHeight(1, 36);
  sheet.setFrozenRows(1);
  sheet.setFrozenColumns(1);
  const widths = [240, 175, 130, 135, 280, 180, 150, 210, 180, 175, 205, 340, 205, 150, 145, 135, 150, 175];
  widths.forEach((width, i) => sheet.setColumnWidth(i + 1, width));
  formatInquiryRows_(sheet, 2, sheet.getMaxRows() - 1);
  sheet.hideColumns(19, 2);
  if (!sheet.getFilter()) sheet.getRange(1, 1, sheet.getMaxRows(), CRM.columns.length).createFilter();
  const colors = ['#fff1c8', '#dbeafe', '#eee6ff', '#dcfce7', '#fee2e2'];
  const rules = CRM.statuses.map((status, i) => SpreadsheetApp.newConditionalFormatRule()
    .whenTextEqualTo(status).setBackground(colors[i])
    .setRanges([sheet.getRange('C2:C')]).build());
  sheet.setConditionalFormatRules(rules);
  const label = 'System-generated inquiry fields';
  const existing = sheet.getProtections(SpreadsheetApp.ProtectionType.RANGE).find(range => range.getDescription() === label);
  if (!existing) sheet.getRange('A:B').protect().setDescription(label).setWarningOnly(true);
  props.setProperty('CRM_SPREADSHEET_ID', book.getId());
}

function formatInquiryRows_(sheet, start, count) {
  sheet.getRange(start, 2, count, 1).setNumberFormat('dd mmm yyyy HH:mm:ss');
  sheet.getRange(start, 3, count, 1).setDataValidation(SpreadsheetApp.newDataValidation()
    .requireValueInList(CRM.statuses, true).setAllowInvalid(false).build());
  sheet.getRange(start, 4, count, 1).setNumberFormat('dd mmm yyyy')
    .setDataValidation(SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(false).build());
  sheet.getRange(start, 5, count, 1).setWrap(true);
  sheet.getRange(start, 12, count, 1).setWrap(true);
}

function doPost(e) {
  try {
    const body = e && e.postData && e.postData.contents;
    if (typeof body !== 'string' || body.length > 18000) return json_({ ok: false, code: 'invalid' });
    let request;
    try {
      request = JSON.parse(body);
    } catch (_) {
      return json_({ ok: false, code: 'invalid' });
    }
    const props = PropertiesService.getScriptProperties();
    const secret = props.getProperty('INQUIRY_SHARED_SECRET');
    if (!secret || !sameSecret_(secret, request && request.secret)) return json_({ ok: false, code: 'unauthorized' });
    const bookId = props.getProperty('CRM_SPREADSHEET_ID');
    if (!bookId) return json_({ ok: false, code: 'unavailable' });
    const item = validatedInquiry_(request);
    if (!item) return json_({ ok: false, code: 'invalid' });
    return json_(saveInquiry_(item, bookId, request.rateKey));
  } catch (_) {
    return json_({ ok: false, code: 'unavailable' });
  }
}

function sameSecret_(expected, received) {
  if (typeof received !== 'string' || received.length !== expected.length) return false;
  let difference = 0;
  for (let i = 0; i < expected.length; i++) difference |= expected.charCodeAt(i) ^ received.charCodeAt(i);
  return difference === 0;
}

function validatedInquiry_(request) {
  if (typeof request.requestId !== 'string' || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(request.requestId)) return null;
  if (!CRM.types.includes(request.type) || request.consent !== 'on' || request.website !== '') return null;
  if (typeof request.rateKey !== 'string' || !/^[a-f0-9]{64}$/.test(request.rateKey)) return null;
  const limits = {
    full_name: 160, phone: 28, email: 254, company_name: 160, location: 160, service: 80,
    message: 4000, start_date: 10, crossing_length: 160, pipe_diameter: 160,
    pipe_material: 160, crossing_type: 160
  };
  const item = { requestId: request.requestId.toLowerCase(), type: request.type };
  for (const [field, limit] of Object.entries(limits)) {
    const value = request[field];
    if (typeof value !== 'string' || value.length > limit || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value)) return null;
    item[field] = value.trim();
  }
  for (const field of ['full_name', 'company_name', 'location', 'message']) {
    if (!item[field]) return null;
  }
  if (!/^\+[1-9]\d{6,14}$/.test(item.phone) || !CRM.services.includes(item.service)) return null;
  if (item.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(item.email)) return null;
  if (item.start_date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(item.start_date)) return null;
    const date = new Date(item.start_date + 'T00:00:00Z');
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== item.start_date) return null;
  }
  return item;
}

function saveInquiry_(item, bookId, rateKey) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) return { ok: false, code: 'busy' };
  try {
    const sheet = SpreadsheetApp.openById(bookId).getSheetByName(CRM.sheetName);
    if (!sheet) return { ok: false, code: 'unavailable' };
    const last = sheet.getLastRow();
    const { requestId, ...details } = item;
    const normalized = Object.values(details).map(value => value.replace(/\s+/g, ' ').toLowerCase());
    const fingerprint = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, JSON.stringify(normalized))
      .map(byte => (byte & 255).toString(16).padStart(2, '0')).join('');
    const now = new Date();
    if (last > 1) {
      const previous = sheet.getRange(2, 19, last - 1, 1).createTextFinder(requestId).matchEntireCell(true).findNext();
      if (previous) {
        const row = previous.getRow();
        if (sheet.getRange(row, 20).getValue() !== fingerprint) return { ok: false, code: 'conflict' };
        return receipt_(sheet, row, true);
      }
      const matches = sheet.getRange(2, 20, last - 1, 1).createTextFinder(fingerprint).matchEntireCell(true).findAll();
      for (const cell of matches) {
        const when = sheet.getRange(cell.getRow(), 2).getValue();
        if (when instanceof Date && now.getTime() - when.getTime() <= CRM.duplicateWindowMs) {
          return receipt_(sheet, cell.getRow(), true);
        }
      }
    }
    const cache = CacheService.getScriptCache();
    const quotaKey = 'inquiries:' + rateKey;
    const used = Number(cache.get(quotaKey) || 0);
    if (used >= 8) return { ok: false, code: 'rate_limit' };
    const id = 'PHX-' + Utilities.formatDate(now, CRM.timezone, 'yyyyMMdd') + '-' +
      Utilities.getUuid().replace(/-/g, '').slice(0, 16).toUpperCase();
    const row = last + 1;
    if (row > sheet.getMaxRows()) {
      sheet.insertRowsAfter(last, 250);
      formatInquiryRows_(sheet, row, 250);
      const filter = sheet.getFilter();
      const criteria = filter ? CRM.columns.map((_, i) => filter.getColumnFilterCriteria(i + 1)) : [];
      if (filter) filter.remove();
      const expanded = sheet.getRange(1, 1, sheet.getMaxRows(), CRM.columns.length).createFilter();
      criteria.forEach((criterion, i) => { if (criterion) expanded.setColumnFilterCriteria(i + 1, criterion); });
    }
    const customerCells = [
      item.full_name, item.phone, item.email, item.company_name, item.location, item.service,
      item.message, item.type, item.start_date, item.crossing_length, item.pipe_diameter,
      item.pipe_material, item.crossing_type
    ].map(value => value ? "'" + value : '');
    sheet.getRange(row, 1, 1, CRM.columns.length)
      .setValues([[id, now, 'New', '', '', ...customerCells, requestId, fingerprint]]);
    SpreadsheetApp.flush();
    cache.put(quotaKey, String(used + 1), 600);
    return { ok: true, id, submittedAt: now.toISOString(), duplicate: false };
  } finally {
    lock.releaseLock();
  }
}

function receipt_(sheet, row, duplicate) {
  const [id, timestamp] = sheet.getRange(row, 1, 1, 2).getValues()[0];
  return { ok: true, id, submittedAt: timestamp.toISOString(), duplicate };
}

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
