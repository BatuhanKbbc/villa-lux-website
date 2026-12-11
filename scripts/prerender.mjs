#!/usr/bin/env node
/**
 * Build sonrası statik ön-render (SSR değil).
 *
 * `vite build` sonrası çalışır ve dist/index.html şablonundan her bilinen rota için
 * kendi <title>, description, canonical, Open Graph / Twitter etiketleri, (blog
 * yazılarında) BlogPosting JSON-LD'si ve #root içinde kısa statik bir içerik olan
 * dist/<rota>/index.html dosyaları üretir. Ayrıca dist/404.html ve dist/sitemap.xml
 * oluşturur. Veriler doğrudan kaynak dosyalardan (src/data/*.ts, src/lib/pageSeo.ts)
 * esbuild ile okunur — içerik elle kopyalanmaz.
 *
 * Kullanım: node scripts/prerender.mjs   (npm run build bunu otomatik çağırır)
 */
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const templatePath = path.join(dist, 'index.html');

if (!fs.existsSync(templatePath)) {
  console.error('[prerender] dist/index.html bulunamadı — önce `vite build` çalıştırın.');
  process.exit(1);
}

// --- 1) Kaynak verileri esbuild ile paketleyip içe aktar -------------------------
const entry = `
  export { BLOG_POSTS } from './src/data/blogData';
  export { VILLAS_DATA } from './src/data/villasData';
  export { SITE_URL, BLOG_INDEX_SEO, blogPostTitle, blogPostingSchema } from './src/lib/pageSeo';
`;
const bundled = await build({
  stdin: { contents: entry, resolveDir: root, loader: 'ts', sourcefile: 'prerender-entry.ts' },
  bundle: true,
  format: 'esm',
  platform: 'node',
  write: false,
  logLevel: 'error',
});
const code = bundled.outputFiles[0].text;
const data = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
const { BLOG_POSTS, VILLAS_DATA, SITE_URL, BLOG_INDEX_SEO, blogPostTitle, blogPostingSchema } = data;

// --- 2) Yardımcılar ---------------------------------------------------------------
const template = fs.readFileSync(templatePath, 'utf8');

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** JSON'u <script> içine güvenle gömmek için */
const jsonForScript = (obj) => JSON.stringify(obj, null, 2).replace(/</g, '\\u003c');

function mustReplace(html, regex, replacement, label) {
  if (!regex.test(html)) throw new Error(`[prerender] şablonda bulunamadı: ${label}`);
  return html.replace(regex, replacement);
}

function setMetaContent(html, attr, key, value) {
  const re = new RegExp(`(<meta ${attr}="${key.replace(/[:.]/g, '\\$&')}" content=")[^"]*(")`);
  return mustReplace(html, re, `$1${esc(value)}$2`, `${attr}=${key}`);
}

const FALLBACK_RE = /<!--static-fallback-start-->[\s\S]*?<!--static-fallback-end-->/;
const VILLA_SCHEMA_RE = /\s*<script type="application\/ld\+json" id="villa-schema-jsonld">[\s\S]*?<\/script>/;

const wrap = (inner) =>
  `<!--static-fallback-start--><div style="max-width:720px;margin:0 auto;padding:120px 16px 48px;color:#e5e5e5;font-family:system-ui,sans-serif;line-height:1.6">${inner}</div><!--static-fallback-end-->`;
const linkStyle = 'color:#f59e0b';
const contactLine = `<p style="margin:0"><a href="tel:+905370197153" style="${linkStyle}">+90 537 019 71 53</a> · <a href="https://wa.me/905370197153" style="${linkStyle}">WhatsApp</a> · <a href="/" style="${linkStyle}">Villa Lux</a></p>`;

/**
 * @param {object} page
 * @param {string} page.title
 * @param {string} page.description
 * @param {string|null} page.url      kanonik URL (404 için null)
 * @param {string} [page.image]
 * @param {'website'|'article'} [page.type]
 * @param {object|null|undefined} [page.schema]  undefined: villa şemasını koru, null: kaldır, obje: BlogPosting vb.
 * @param {string} page.bodyHtml
 * @param {boolean} [page.noindex]
 */
function renderPage(page) {
  let html = template;
  html = mustReplace(html, /<title>[^<]*<\/title>/, `<title>${esc(page.title)}</title>`, 'title');
  html = setMetaContent(html, 'name', 'description', page.description);
  html = setMetaContent(html, 'property', 'og:title', page.title);
  html = setMetaContent(html, 'property', 'og:description', page.description);
  html = setMetaContent(html, 'name', 'twitter:title', page.title);
  html = setMetaContent(html, 'name', 'twitter:description', page.description);
  html = setMetaContent(html, 'property', 'og:type', page.type || 'website');
  if (page.image) {
    html = setMetaContent(html, 'property', 'og:image', page.image);
    html = setMetaContent(html, 'name', 'twitter:image', page.image);
    // Özel görselin boyutu bilinmiyor — sabit 1200x630 etiketlerini kaldır
    html = html.replace(/\s*<meta property="og:image:(width|height|type|alt)" content="[^"]*" \/>/g, '');
  }
  if (page.url) {
    html = mustReplace(html, /(<link rel="canonical" href=")[^"]*(")/, `$1${esc(page.url)}$2`, 'canonical');
    html = setMetaContent(html, 'property', 'og:url', page.url);
  } else {
    html = html.replace(/\s*<link rel="canonical" href="[^"]*" \/>/, '');
    html = html.replace(/\s*<meta property="og:url" content="[^"]*" \/>/, '');
  }
  if (page.noindex) {
    html = html.replace('<meta name="author"', '<meta name="robots" content="noindex, follow" />\n    <meta name="author"');
  }
  if (page.schema === null) {
    html = html.replace(VILLA_SCHEMA_RE, '');
  } else if (page.schema) {
    html = mustReplace(
      html,
      VILLA_SCHEMA_RE,
      `\n    <script type="application/ld+json" id="page-schema-jsonld">\n${jsonForScript(page.schema)}\n    </script>`,
      'villa schema'
    );
  }
  html = mustReplace(html, FALLBACK_RE, wrap(page.bodyHtml), 'static fallback');
  return html;
}

function writeRoute(route, html) {
  const out = route === '/' ? templatePath : path.join(dist, ...route.split('/').filter(Boolean), 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  return path.relative(root, out).replace(/\\/g, '/');
}

// --- 3) Rotalar --------------------------------------------------------------------
const PUBLIC_VILLAS = VILLAS_DATA.filter((v) => !v.hidden);
const villa = PUBLIC_VILLAS[0];
const homeTitle = villa.seo?.metaTitle?.tr;
const homeDesc = villa.seo?.metaDescription?.tr;
const today = new Date().toISOString().slice(0, 10);

const homeBody =
  `<h1 style="font-size:28px;margin:0 0 12px;color:#fff">Seydikemer Kiralık Villa – ${esc(villa.name)}</h1>` +
  `<p style="margin:0 0 16px">Fethiye’ye yakın Seydikemer’de, doğayla iç içe ${villa.bedrooms} yatak odalı, ${villa.maxGuests} kişilik özel havuzlu ${esc(villa.name)}. Komisyonsuz doğrudan rezervasyon için bize ulaşın.</p>` +
  `<p style="margin:0 0 16px"><a href="/blog" style="${linkStyle}">Seydikemer &amp; Fethiye gezi rehberleri</a></p>` +
  contactLine;

/** @type {{route:string, lastmod:string, changefreq:string, priority:string, page:object}[]} */
const routes = [];

routes.push({
  route: '/',
  lastmod: today,
  changefreq: 'weekly',
  priority: '1.0',
  page: { title: homeTitle, description: homeDesc, url: `${SITE_URL}/`, bodyHtml: homeBody },
});

for (const v of PUBLIC_VILLAS) {
  const villaBody =
    `<h1 style="font-size:28px;margin:0 0 12px;color:#fff">${esc(v.name)} – ${esc(v.location)}</h1>` +
    `<p style="margin:0 0 16px">${v.bedrooms} yatak odalı, ${v.maxGuests} kişilik özel havuzlu ${esc(v.name)}. Komisyonsuz doğrudan rezervasyon için bize ulaşın.</p>` +
    `<p style="margin:0 0 16px"><a href="/blog" style="${linkStyle}">Seydikemer &amp; Fethiye gezi rehberleri</a></p>` +
    contactLine;
  routes.push({
    route: `/villa/${v.id}`,
    lastmod: today,
    changefreq: 'weekly',
    priority: '0.9',
    page: {
      title: v.seo?.metaTitle?.tr || `${v.name} | Özel Havuzlu Kiralık Villa – ${v.location}`,
      description: v.seo?.metaDescription?.tr || `${v.name}: ${v.bedrooms} yatak odalı, ${v.maxGuests} kişilik özel havuzlu kiralık villa. Komisyonsuz doğrudan rezervasyon.`,
      url: `${SITE_URL}/villa/${v.id}`,
      bodyHtml: villaBody,
    },
  });
}

const latestPost = BLOG_POSTS.map((p) => p.publishedDate).sort().pop() || today;
routes.push({
  route: '/blog',
  lastmod: latestPost,
  changefreq: 'weekly',
  priority: '0.8',
  page: {
    title: BLOG_INDEX_SEO.title.tr,
    description: BLOG_INDEX_SEO.description.tr,
    url: `${SITE_URL}/blog`,
    schema: null,
    bodyHtml:
      `<h1 style="font-size:28px;margin:0 0 12px;color:#fff">Blog</h1>` +
      `<p style="margin:0 0 16px">${esc(BLOG_INDEX_SEO.description.tr)}</p>` +
      `<ul style="margin:0 0 16px;padding-left:20px">` +
      BLOG_POSTS.map((p) => `<li><a href="/blog/${p.slug}" style="${linkStyle}">${esc(p.title.tr)}</a></li>`).join('') +
      `</ul>` +
      contactLine,
  },
});

for (const post of BLOG_POSTS) {
  routes.push({
    route: `/blog/${post.slug}`,
    lastmod: post.publishedDate,
    changefreq: 'monthly',
    priority: '0.6',
    page: {
      title: blogPostTitle(post.title.tr),
      description: post.metaDescription.tr,
      url: `${SITE_URL}/blog/${post.slug}`,
      image: post.coverImage,
      type: 'article',
      schema: blogPostingSchema(post, 'tr', SITE_URL),
      bodyHtml:
        `<h1 style="font-size:28px;margin:0 0 12px;color:#fff">${esc(post.title.tr)}</h1>` +
        `<p style="margin:0 0 16px">${esc(post.excerpt.tr)}</p>` +
        `<p style="margin:0 0 16px"><a href="/blog" style="${linkStyle}">← Tüm yazılar</a></p>` +
        contactLine,
    },
  });
}

// --- 4) Yaz ------------------------------------------------------------------------
const written = [];
// Not: "/" dist/index.html'in üzerine yazar — bu yüzden önce diğer rotalar şablondan üretilir.
for (const r of [...routes].sort((a, b) => (a.route === '/' ? 1 : b.route === '/' ? -1 : 0))) {
  written.push(writeRoute(r.route, renderPage(r.page)));
}

// 404.html — gerçek 404 durum koduyla .htaccess tarafından sunulur
const notFound = renderPage({
  title: 'Sayfa Bulunamadı | Villa Lux',
  description: 'Aradığınız sayfa bulunamadı. Villa Lux ana sayfasına dönebilirsiniz.',
  url: null,
  noindex: true,
  schema: null,
  bodyHtml:
    `<h1 style="font-size:28px;margin:0 0 12px;color:#fff">Sayfa Bulunamadı (404)</h1>` +
    `<p style="margin:0 0 16px">Bu adres mevcut değil veya taşınmış olabilir.</p>` +
    `<p style="margin:0"><a href="/" style="${linkStyle}">Ana sayfaya dön</a></p>`,
});
fs.writeFileSync(path.join(dist, '404.html'), notFound);
written.push('dist/404.html');

// sitemap.xml
const sitemap =
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  routes
    .map(
      (r) =>
        `  <url>\n    <loc>${SITE_URL}${r.route === '/' ? '/' : r.route}</loc>\n    <lastmod>${r.lastmod}</lastmod>\n    <changefreq>${r.changefreq}</changefreq>\n    <priority>${r.priority}</priority>\n  </url>`
    )
    .join('\n') +
  `\n</urlset>\n`;
fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap);
written.push('dist/sitemap.xml');

console.log(`[prerender] ${written.length} dosya yazıldı:\n  ` + written.join('\n  '));
