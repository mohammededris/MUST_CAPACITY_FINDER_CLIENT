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
  <url>
    <loc>${normalizedSiteUrl}/privacy</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.4</priority>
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
- Affiliation: Independent student-built tool — not officially affiliated with Misr University for Science and Technology (MUST).

## How It Works
1. Sign up: Create a free account in seconds.
2. Submit a request: Select the Subject Code, Course Number, and CRN from the course listing, then enter your WhatsApp number.
3. Get notified: The system checks the portal 24/7 and sends a WhatsApp message when a seat opens.

## Pages
- [Home](${normalizedSiteUrl}/): Overview, how it works, and FAQ for MUST Capacity Alerter.
- [Support](${normalizedSiteUrl}/support): Ways to support hosting and share the tool with other MUST students.
- [Privacy Policy & Terms](${normalizedSiteUrl}/privacy): How account details, WhatsApp numbers, and alert requests are handled.

## Links
- Author: Mohammed Nasser
- Contact: mohammededris@anylabs.dev
- GitHub: https://github.com/mohammededris
- LinkedIn: https://www.linkedin.com/in/mohammed-nasser-4752bb24b/
- Ko-fi: https://ko-fi.com/mohammededris
`;

function buildRouteHtml(baseHtml, { path, title, description, noscriptHtml }) {
  const canonical = `${normalizedSiteUrl}${path}`;
  return baseHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="description" content="${description}" />`,
    )
    .replace(
      /<link rel="canonical" href="[^"]*" \/>/,
      `<link rel="canonical" href="${canonical}" />`,
    )
    .replace(
      /<meta property="og:url" content="[^"]*" \/>/,
      `<meta property="og:url" content="${canonical}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/>/,
      `<meta property="og:title" content="${title}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/,
      `<meta property="og:description" content="${description}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="twitter:title" content="${title}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="twitter:description" content="${description}" />`,
    )
    .replace(
      /<noscript>[\s\S]*?<\/noscript>/,
      `<noscript>${noscriptHtml}</noscript>`,
    );
}

const notFoundHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex, follow" />
    <title>Page Not Found | MUST Capacity Alerter</title>
    <style>
      body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;font-family:Inter,system-ui,sans-serif;background:#f4f6f9;color:#0d192b;padding:24px;text-align:center;}
      main{max-width:460px;}
      h1{font-size:3rem;margin:0 0 8px;}
      p{color:#475569;line-height:1.6;margin:0 0 24px;}
      a{display:inline-block;padding:12px 24px;border-radius:999px;background:#0d192b;color:#fff;text-decoration:none;font-weight:600;}
      a:hover{background:#0284c7;}
    </style>
  </head>
  <body>
    <main>
      <h1>404</h1>
      <p>The page you are looking for does not exist on MUST Capacity Alerter.</p>
      <a href="/">Back to home</a>
    </main>
  </body>
</html>
`;

await mkdir(outputDirectory, { recursive: true });
const indexPath = resolve(outputDirectory, "index.html");
const rawIndexHtml = await readFile(indexPath, "utf8");
const homeHtml = rawIndexHtml.replaceAll("https://example.com", normalizedSiteUrl);

const supportDir = resolve(outputDirectory, "support");
const privacyDir = resolve(outputDirectory, "privacy");
await Promise.all([
  mkdir(supportDir, { recursive: true }),
  mkdir(privacyDir, { recursive: true }),
]);

const supportHtml = buildRouteHtml(homeHtml, {
  path: "/support",
  title: "Support Us | MUST Capacity Alerter",
  description:
    "Support MUST Capacity Alerter to help keep 24/7 course seat monitoring free and reliable for MUST students.",
  noscriptHtml: `
      <main style="max-width:720px;margin:48px auto;padding:0 24px;font-family:Inter,system-ui,sans-serif;color:#0d192b;line-height:1.6;">
        <h1>Support MUST Capacity Alerter</h1>
        <p>Your support helps keep 24/7 course seat monitoring free and reliable for Misr University for Science and Technology (MUST) students.</p>
        <p><a href="/">Back to Home</a> · <a href="/privacy">Privacy Policy &amp; Terms</a></p>
      </main>`,
});

const privacyHtml = buildRouteHtml(homeHtml, {
  path: "/privacy",
  title: "Privacy Policy & Terms | MUST Capacity Alerter",
  description:
    "Learn how MUST Capacity Alerter handles account details, WhatsApp numbers, and course alert requests for MUST students.",
  noscriptHtml: `
      <main style="max-width:720px;margin:48px auto;padding:0 24px;font-family:Inter,system-ui,sans-serif;color:#0d192b;line-height:1.6;">
        <h1>Privacy Policy &amp; Terms</h1>
        <p>Last updated: December 26, 2026.</p>
        <p>MUST Capacity Alerter is an independent, free student-built tool by AnyLabs and is not affiliated with Misr University for Science and Technology (MUST).</p>
        <p>Authentication is handled via Clerk. Your WhatsApp number and submitted course details (Subject Code, Course Number, CRN) are used exclusively to send seat alerts and are never sold to third parties. Contact: <a href="mailto:mohammededris@anylabs.dev">mohammededris@anylabs.dev</a>.</p>
        <p><a href="/">Back to Home</a> · <a href="/support">Support Us</a></p>
      </main>`,
});

await Promise.all([
  writeFile(resolve(outputDirectory, "sitemap.xml"), sitemap),
  writeFile(resolve(outputDirectory, "robots.txt"), robots),
  writeFile(resolve(outputDirectory, "llms.txt"), llmsTxt),
  writeFile(resolve(outputDirectory, "404.html"), notFoundHtml),
  writeFile(indexPath, homeHtml),
  writeFile(resolve(supportDir, "index.html"), supportHtml),
  writeFile(resolve(privacyDir, "index.html"), privacyHtml),
]);

console.log(
  `Generated sitemap.xml, robots.txt, llms.txt, 404.html, and pre-rendered /support & /privacy for ${normalizedSiteUrl}`,
);
