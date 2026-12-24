# Pheronix Infrastructure

Corporate website built with React, Vite and npm. The contact and quote forms save enquiries through a Vercel function and Google Apps Script. See [Inquiry CRM deployment](apps-script/README.md) for production setup.

## Local development

Use Node.js 24 and run `npm ci`. Copy `.env.example` to `.env.local` and enter the EmailJS service ID, template ID and browser public key. Run `npm run dev` for frontend development. The Vercel function requires the environment configuration in the CRM deployment guide. Run `npm run build` followed by `npm run preview` to inspect production output.

## Vercel

Import this folder as a Vite project. Use `npm ci` for installation, `npm run build` for the build and `dist` for output. The site includes the public EmailJS identifiers below. Set these build-time variables and redeploy if you need to override them for Production or Preview.

| Variable | Value |
| --- | --- |
| VITE_EMAILJS_SERVICE_ID | service_j9swlbr |
| VITE_EMAILJS_TEMPLATE_ID | template_pheronix |
| VITE_EMAILJS_PUBLIC_KEY | qy3gATGIePGNG9zFq |

These three browser identifiers are public. Keep private keys, SMTP credentials and Gmail passwords out of Vite variables. The build creates an HTML entry for each canonical route and a sitemap. Vercel clean URLs serve the entries directly. Update the production origin in `vite.config.js` and the sitemap address in `public/robots.txt` if the hostname changes.

## Email delivery

In the EmailJS dashboard confirm the connected email service, set the template's **To Email** to **pheronixinfra@gmail.com**, set Reply-To to `{{email}}`, and use the supplied subject `New {{enquiry_type}} | Pheronix Infrastructure`. Contact submissions therefore have the subject `New Contact Enquiry | Pheronix Infrastructure`. Confirm allowed production and approved preview origins in the account's security settings. CAPTCHA integration requires matching template and frontend configuration. Email is a secondary notification after Google Sheets confirms the save. The EmailJS browser SDK retains its headless and throttle settings. If the EmailJS template uses a Reply-To field, allow it to be empty for enquiries without an email address.

Submit a clearly labeled test quote and contact enquiry through the deployed site in an ordinary browser. Compare the displayed reference, email subject, received fields and reply address in the official inbox. A successful form submission confirms a private Sheets row. Inbox delivery is separate.

## Quality checks

Run `npm run build` first. With Playwright and Chromium available in your QA environment, run `node tests/site.cjs` and `node tests/enquiries.cjs`. The scripts accept an optional `PLAYWRIGHT_MODULE` path and `CHROME_EXECUTABLE` path. The site test serves the production output locally. The enquiry suite mocks the CRM and EmailJS requests and tests phone, tablet and desktop browser profiles without sending mail. Run `node --test tests/inquiry-server.test.js` for the proxy and Apps Script tests. This JavaScript project has no configured lint or type-check command.

## Content awaiting company approval

- Supply the company profile at `src/assets/Pheronix-Infrastructure.pdf` and rebuild to activate the About page download.
- The site uses the owner-supplied 2012 operational-experience date. The previous live About page listed 2018. Confirm the distinction and verify incorporation and GST records.
- Supply Pheronix-specific case studies, authorized client/contractor roles, project dates, scope, status and image permissions before adding portfolio cards and category filters.
- Confirm client logo permissions, business affiliations and legal group relationships. The RJ Square profile describes a separate partnership.
- Confirm manufacturer, model, capacities, ownership and availability for equipment listings. Field images illustrate operations. Confirm publication rights for all supplied imagery.
- The office address and phones come from the previous live Contact and About pages. Directions use that street address. Confirm the exact map pin, WhatsApp Business number and any corporate social accounts before adding them.
- Review the privacy text against actual enquiry handling, mailbox access and retention practices before release.

Unused source media is retained under `images` outside the public build. Assets used by the production website are under `public/images`.
