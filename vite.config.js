import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { companyName, businessEmail, office, phones } from "./src/company.js";
const origin = "https://pheronix-hdd-website.vercel.app";
const pages = {
  "/": [
    "Horizontal Directional Drilling and Underground Utilities",
    "Explore Pheronix Infrastructure’s horizontal directional drilling and trenchless installation capabilities and discuss your project.",
  ],
  "/about": [
    "About Us",
    "Learn about Pheronix’s operational experience since 2012 and its approach to field planning.",
  ],
  "/services": [
    "Infrastructure Services",
    "Explore horizontal directional drilling for road crossings, pipelines and underground utility ducts.",
  ],
  "/services/horizontal-directional-drilling": [
    "Horizontal Directional Drilling",
    "Explore Pheronix HDD services for road and rail crossings, from pilot drilling and air hammer work in rock to pipe pullback.",
  ],
  "/equipment": [
    "Machinery and Equipment",
    "See the Pheronix drilling fleet, including the 45-ton GD450-LS, Zoomlion ZHD330 and Steton rigs.",
  ],
  "/projects": [
    "Project References",
    "Explore local HDD work by Pheronix across railway and road crossings, pipelines and underground utility routes.",
  ],
  "/contact": [
    "Contact Us",
    "Contact Pheronix Infrastructure for general business, equipment, service and partnership enquiries.",
  ],
  "/quote": [
    "Get a Project Quote",
    "Send your project scope, service requirements and crossing details to Pheronix Infrastructure.",
  ],
  "/privacy": [
    "Privacy Policy",
    "Read how Pheronix collects and uses website enquiry details and sends them to its business inbox.",
  ],
};
function metadata(html, path) {
  const [name, description] = pages[path],
    title = name + " | Pheronix Infrastructure",
    url = origin + (path === "/" ? "" : path);
  const organization = {
    "@type": "Organization",
    "@id": origin + "/#organization",
    name: companyName,
    url: origin,
    email: businessEmail,
    telephone: phones.map(({ number }) => number),
    address: {
      "@type": "PostalAddress",
      streetAddress: office.street,
      addressLocality: office.locality,
      addressRegion: office.region,
      postalCode: office.postalCode,
      addressCountry: "IN",
    },
    logo: origin + "/images/branding/pheronix-logo.svg",
  };
  const graph = [organization];
  if (path !== "/")
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: origin },
        { "@type": "ListItem", position: 2, name, item: url },
      ],
    });
  return html.replace(
    "<!--page-meta-->",
    "<title>" +
      title +
      '</title><meta name="description" content="' +
      description +
      '"><link rel="canonical" href="' +
      url +
      '"><meta property="og:type" content="website"><meta property="og:title" content="' +
      title +
      '"><meta property="og:description" content="' +
      description +
      '"><meta property="og:url" content="' +
      url +
      '"><meta property="og:image" content="' +
      origin +
      '/images/fleet/roadside-drilling-crew.webp"><script type="application/ld+json">' +
      JSON.stringify({ "@context": "https://schema.org", "@graph": graph }) +
      "</script>",
  );
}
export default defineConfig({
  plugins: [
    react(),
    {
      name: "page-metadata",
      transformIndexHtml(html, ctx) {
        return ctx.server
          ? metadata(
              html,
              pages[ctx.originalUrl?.split("?")[0]]
                ? ctx.originalUrl.split("?")[0]
                : "/",
            )
          : html;
      },
      generateBundle: {
        order: "post",
        handler(_, bundle) {
          const entry = bundle["index.html"];
          const base = entry.source;
          for (const path of Object.keys(pages)) {
            const source = metadata(base, path);
            if (path === "/") entry.source = source;
            else
              this.emitFile({
                type: "asset",
                fileName: path.slice(1) + ".html",
                source,
              });
          }
          this.emitFile({
            type: "asset",
            fileName: "sitemap.xml",
            source:
              '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
              Object.keys(pages)
                .map((path) => "<url><loc>" + origin + path + "</loc></url>")
                .join("") +
              "</urlset>",
          });
        },
      },
    },
  ],
});
