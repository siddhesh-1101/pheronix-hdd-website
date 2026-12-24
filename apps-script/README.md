# Pheronix Inquiry CRM

## Google setup

1. In the company Google account, create a blank Google Sheet named **Pheronix Inquiry CRM**. Keep General access set to **Restricted** and share it only with staff who handle enquiries.
2. In the sheet, open **Extensions → Apps Script**. Replace the contents of `Code.gs` with the repository's [Code.gs](Code.gs) and save. Select `setupInquiryCrm` in the function menu, click Run, and authorize spreadsheet access in Google. This creates an **Inquiries** tab and sets the spreadsheet time zone to Asia/Kolkata.
3. Generate a shared secret securely outside the browser, for example `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. In Apps Script **Project settings → Script properties**, add `INQUIRY_SHARED_SECRET`. Keep this value private and use the same value in Vercel. The setup function adds `CRM_SPREADSHEET_ID` automatically.
4. Choose **Deploy → New deployment → Web app**. Use **Execute as Me** and **Who has access Anyone** so the Vercel function can call it. This deploys the write endpoint separately from the private spreadsheet. The endpoint requires the shared secret and has no sheet-reading action. Copy the deployment URL ending in `/exec`.

## Vercel setup

In the current project, open **Settings → Environment Variables** and set the following in Production. Preview should use a separate test spreadsheet and Apps Script deployment if it needs to accept test enquiries.

| Name | Value |
| --- | --- |
| `INQUIRY_APPS_SCRIPT_URL` | The Apps Script URL ending in `/exec` |
| `INQUIRY_SHARED_SECRET` | The same secret saved in Apps Script |
| `INQUIRY_SITE_ORIGIN` | Optional custom production origin, for example `https://pheronix.com`, without a trailing slash |

Use sensitive environment variables where available. The frontend never receives these values. Push or redeploy after setting the production variables. To update Apps Script code after deploying, save it and edit the active deployment to point to a new version.

## Verify and operate

- Submit a clearly labeled test enquiry from the live site and compare its receipt with the new row in the private Sheet. The row should have an IST timestamp and **New** status.
- Retry the same submission within 15 minutes and confirm it reuses the existing receipt. The same request ID always returns its existing receipt when the submitted details match.
- Open the WhatsApp fallback button and verify its recipient and prefilled details. The customer presses Send in WhatsApp. Long requirements remain in the CRM and the draft points to the enquiry ID.
- Use the column filters for status, date, service and customer details. Use Sheets Find (Ctrl+F or Command+F) to locate a reference. Update status, follow-up date and internal notes in the existing row.
- EmailJS sends a separate notification after a newly saved enquiry. A popup block or email failure has no effect on the saved row. Actual inbox delivery depends on the existing EmailJS template, provider quota and browser availability.
- Keep the sheet restricted. Share only with authorized staff and avoid creating a public view or export. Rotate the shared secret in both Apps Script and Vercel if it is exposed.
