// Registra o estado público do site oficial: hash de cada página e arquivo, campos de SEO e cabeçalhos.
import fs from 'node:fs';
import crypto from 'node:crypto';
const [BASE, OUT, LABEL] = process.argv.slice(2);
const sm = await (await fetch(BASE + '/sitemap.xml')).text();
const urls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname);
const extra = ['/sitemap.xml', '/robots.txt', '/assets/site.js', '/404.html', '/nao-existe-teste/'];
const sha = b => crypto.createHash('sha256').update(b).digest('hex').slice(0, 16);
const field = (h, re) => { const m = h.match(re); return m ? m.slice(1).find(x => x !== undefined) ?? null : null; };
const pages = {};
for (const p of [...urls, ...extra]) {
  const r = await fetch(BASE + p, { redirect: 'manual' });
  const buf = Buffer.from(await r.arrayBuffer());
  const h = buf.toString('utf8');
  const e = { status: r.status, bytes: buf.length, sha256: sha(buf) };
  if (/html/.test(r.headers.get('content-type') || '')) Object.assign(e, {
    title: field(h, /<title>([^<]*)<\/title>/),
    canonical: field(h, /<link[^>]*href="([^"]*)"[^>]*rel="canonical"|<link[^>]*rel="canonical"[^>]*href="([^"]*)"/),
    robots: field(h, /<meta[^>]*name="robots"[^>]*content="([^"]*)"|<meta[^>]*content="([^"]*)"[^>]*name="robots"/),
    ogImage: field(h, /<meta[^>]*content="([^"]*)"[^>]*property="og:image"|<meta[^>]*property="og:image"[^>]*content="([^"]*)"/),
    h1: (h.match(/<h1\b/g) || []).length,
  });
  pages[p] = e;
}
const head = await fetch(BASE + '/');
const headers = Object.fromEntries(['x-robots-tag', 'x-content-type-options', 'referrer-policy', 'x-frame-options', 'cache-control', 'content-type'].map(k => [k, head.headers.get(k)]));
const asset = await fetch(BASE + '/assets/site.js');
const record = { label: LABEL, capturedAt: new Date().toISOString(), base: BASE, sitemapUrls: urls.length, headers, assetCacheControl: asset.headers.get('cache-control'), pages };
fs.writeFileSync(OUT, JSON.stringify(record, null, 1) + '\n');
console.log(`${Object.keys(pages).length} endereços registrados de ${BASE}; sitemap com ${urls.length} URLs; X-Robots-Tag=${headers['x-robots-tag']}`);
