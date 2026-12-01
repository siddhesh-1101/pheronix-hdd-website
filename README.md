# Pheronix Infrastructure

Frontend-only corporate website built with React, Vite and npm. The quote form and contact form share the official EmailJS browser SDK.

## Local development

Use Node.js 24 and run `npm ci`. Copy `.env.example` to `.env.local` and enter the EmailJS service ID, template ID and browser public key. Run `npm run dev` for development. Run `npm run build` followed by `npm run preview` to inspect production output.

## Vercel

Import this folder as a Vite project. Use `npm ci` for installation, `npm run build` for the build and `dist` for output. The site includes the public EmailJS identifiers below. Set these build-time variables and redeploy if you need to override them for Production or Preview.

| Variable | Value |
| --- | --- |
| VITE_EMAILJS_SERVICE_ID | service_j9swlbr |
| VITE_EMAILJS_TEMPLATE_ID | template_pheronix |
| VITE_EMAILJS_PUBLIC_KEY | qy3gATGIePGNG9zFq |

These three browser identifiers are public. Keep private keys, SMTP credentials and Gmail passwords out of Vite variables. The build creates an HTML entry for each canonical route and a sitemap. Vercel clean URLs serve the entries directly. Update the production origin in `vite.config.js` and the sitemap address in `public/robots.txt` if the hostname changes.

## Email delivery

In the EmailJS dashboard confirm the connected email service, set the template's **To Email** to **pheronixinfrastructure@gmail.com**, set Reply-To to `{{email}}`, and use the supplied subject `New {{enquiry_type}} | Pheronix Infrastructure`. Contact submissions therefore have the subject `New Contact Enquiry | Pheronix Infrastructure`. Confirm allowed production and approved preview origins in the account's security settings. CAPTCHA integration requires matching template and frontend configuration. This version uses a honeypot, duplicate guard, cooldown and SDK headless blocking and rate limits. Client-side checks alone cannot protect the provider endpoint.

Submit a clearly labeled test quote and contact enquiry through the deployed site in an ordinary browser. Compare the displayed reference, email subject, received fields and reply address in the official inbox. A successful SDK response records provider acceptance. Inbox receipt requires a separate check.

## Quality checks

Run `npm run build` first. With Playwright and Chromium available in your QA environment, run `node tests/site.cjs` and `node tests/enquiries.cjs`. The scripts accept an optional `PLAYWRIGHT_MODULE` path and `CHROME_EXECUTABLE` path. The site test serves the production output locally. The enquiry suite substitutes an EmailJS provider in its development server and exercises all six submission types without sending mail. This JavaScript project has no configured lint or type-check command.

## Content awaiting company approval

- Supply the company profile at `src/assets/Pheronix-Infrastructure.pdf` and rebuild to activate the About page download.
- The site uses the owner-supplied 2012 operational-experience date. The previous live About page listed 2018. Confirm the distinction and verify incorporation and GST records. The previous site uses both Balsaheb and Balasaheb for one leader, so confirm the spelling and role before adding that entry.
- Supply Pheronix-specific case studies, authorized client/contractor roles, project dates, scope, status and image permissions before adding portfolio cards and category filters.
- Confirm client logo permissions, business affiliations and legal group relationships. The RJ Square profile describes a separate partnership.
- Confirm manufacturer, model, capacities, ownership and availability for equipment listings. Field images illustrate operations. Confirm publication rights for all supplied imagery.
- The office address and phones come from the previous live Contact and About pages. Directions use that street address. Confirm the exact map pin, WhatsApp Business number and any corporate social accounts before adding them.
- Review the privacy text against actual enquiry handling, mailbox access and retention practices before release.

Unused source media is retained under `images` outside the public build. Assets used by the production website are under `public/images`.
