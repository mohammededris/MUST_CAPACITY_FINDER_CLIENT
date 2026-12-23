import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const configuredUrl =
  process.env.SITE_URL ||
  process.env.VITE_SITE_URL ||
  process.env.VERCEL_PROJECT_PRODUCTION_URL ||
  process.env.VERCEL_URL ||
  "http://localhost:5173";

const siteUrl = configuredUrl.startsWith("http")
  ? configuredUrl
  : `https://${configuredUrl}`;
const normalizedSiteUrl = siteUrl.replace(/\/$/, "");
const outputDirectory = resolve("dist");
const lastmod = new Date().toISOString().split("T")[0];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${normalizedSiteUrl}/</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${normalizedSiteUrl}/support</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
</urlset>
`;

// Wildcard rule allows search engines, AI answer engines, and user-triggered agents
// to read public pages while keeping the authenticated /home dashboard out of indexes.
const robots = `User-agent: *
Allow: /
Disallow: /home

Sitemap: ${normalizedSiteUrl}/sitemap.xml
`;

const llmsTxt = `# MUST Capacity Alerter

> Free 24/7 course seat monitoring and instant WhatsApp alerts for Misr University for Science and Technology (MUST) students. Built by AnyLabs (developed by Mohammed Nasser).

## What It Does
MUST Capacity Alerter watches closed courses on the MUST registration portal around the clock and sends an instant WhatsApp message the moment a seat becomes available.

## Key Facts
- Price: Free for students (0 EGP).
- Default limit: 1 active course alert per account (users can request a higher limit via WhatsApp from their dashboard).
- Required course fields: Subject Code (e.g., CSE3), Course Number (e.g., 03), CRN, and a WhatsApp number with country code.
- Notification channel: Instant WhatsApp alert when capacity opens.
- Controls: Users can edit requests or start and stop alerts at any time.

## How It Works
1. Sign up: Create a free account in seconds.
2. Submit a request: Select the Subject Code, Course Number, and CRN from the course listing, then enter your WhatsApp number.
3. Get notified: The system checks the portal 24/7 and sends a WhatsApp message when a seat opens.

## Pages
- [Home](${normalizedSiteUrl}/): Overview, how it works, and FAQ for MUST Capacity Alerter.
- [Support](${normalizedSiteUrl}/support): Ways to support hosting and share the tool with other MUST students.

## Links
- Author: Mohammed Nasser
- GitHub: https://github.com/mohammededris
- LinkedIn: https://www.linkedin.com/in/mohammed-nasser-4752bb24b/
- Ko-fi: https://ko-fi.com/mohammededris
`;

await mkdir(outputDirectory, { recursive: true });
const indexPath = resolve(outputDirectory, "index.html");
const indexHtml = await readFile(indexPath, "utf8");
await Promise.all([
  writeFile(resolve(outputDirectory, "sitemap.xml"), sitemap),
  writeFile(resolve(outputDirectory, "robots.txt"), robots),
  writeFile(resolve(outputDirectory, "llms.txt"), llmsTxt),
  writeFile(
    indexPath,
    indexHtml.replaceAll("https://example.com", normalizedSiteUrl),
  ),
]);

console.log(
  `Generated sitemap.xml, robots.txt, and llms.txt for ${normalizedSiteUrl}`,
);
