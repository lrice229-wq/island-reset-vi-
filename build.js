import { writeFileSync, cpSync, mkdirSync } from "node:fs";
import { business as b, links } from "./js/config.js";
import { translations } from "./js/translations.js";
import { render } from "./js/render.js";

const base = b.domain ? new URL(b.domain.replace(/\/+$/, "") + "/").href : "";
const preview = (base || "./") + "assets/images/preview.jpg";
for (const lang of ["en", "es"]) {
  const t = translations[lang];
  const canonical = base + (lang === "es" ? "es.html" : "");
  const title = t.title + " | " + b.name;
  const schema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: b.name,
    telephone: links.call.slice(4),
    description: t.description,
    areaServed: { "@type": "Place", name: b.location.en },
    ...(base ? { url: base, image: preview } : {}),
    ...(b.email ? { email: b.email } : {}),
    sameAs: [b.facebook, b.instagram].filter(Boolean),
  };
  const html = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${t.description}">
<meta name="theme-color" content="#103e46">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${b.name}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${t.description}">
<meta property="og:locale" content="${lang === "es" ? "es_US" : "en_VI"}" >
<meta property="og:image" content="${preview}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${t.alt.villa}">
<meta name="twitter:card" content="summary_large_image">
${
  base
    ? `<link rel="canonical" href="${canonical}"><meta property="og:url" content="${canonical}">
 <link rel="alternate" hreflang="en" href="${base}">
 <link rel="alternate" hreflang="es" href="${base}es.html">`
    : ""
}
<link rel="icon" href="./assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="./assets/fonts/cormorant-garamond.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="./css/styles.css">
<script id="business" type="application/ld+json">${JSON.stringify(schema)}</script>
<script type="module" src="./js/app.js"></script>
</head>
<body>
<div id="site">${render(lang)}</div>
</body>
</html>
`;
  writeFileSync(lang === "en" ? "index.html" : "es.html", html);
}
writeFileSync(
  "robots.txt",
  "User-agent: *\nAllow: /\n" +
    (base ? "Sitemap: " + base + "sitemap.xml\n" : ""),
);
writeFileSync(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${
  base
    ? `<url><loc>${base}</loc></url>
<url><loc>${base}es.html</loc></url>`
    : "<!-- Set business.domain and rebuild before submitting. -->"
}
</urlset>
`,
);
mkdirSync("dist", { recursive: true });
for (const path of [
  "js",
  "css",
  "assets",
  "index.html",
  "es.html",
  "sitemap.xml",
  "robots.txt",
])
  cpSync(path, "dist/" + path, { recursive: true });
