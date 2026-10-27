/* eslint-disable no-console */
// Post-build prerender: runs the built app for every public route inside jsdom and writes
// static HTML (route-specific <head> + fully rendered content) so crawlers get complete pages.
// Never fails the build: on any error the SPA keeps working as before.
const fs = require('fs');
const path = require('path');

const BUILD = path.join(__dirname, '..', 'build');
const SITE = 'https://destacaenlinea.com';
const STATIC_ROUTES = [
  '/', '/servicios/email-marketing', '/servicios/google-ads', '/servicios/desarrollo-web-ia', '/servicios/ecommerce',
  '/servicios/automatizacion', '/servicios/escalamiento', '/blog', '/politica-privacidad', '/terminos-condiciones',
];
const MANAGED_META = [
  ['name', 'description'], ['name', 'robots'], ['property', 'og:type'], ['property', 'og:url'], ['property', 'og:title'],
  ['property', 'og:description'], ['property', 'og:image'], ['name', 'twitter:url'], ['name', 'twitter:title'],
  ['name', 'twitter:description'], ['name', 'twitter:image'],
];
const MAX_WAIT_MS = 20000;
const GUARD_SCRIPT = "(function(){var r=document.getElementById('root');var p=r&&r.getAttribute('data-prerendered');" +
  "var c=location.pathname.replace(/\\/+$/,'')||'/';if(p&&p!==c){r.innerHTML='';}})();";

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const API_URL = (process.env.REACT_APP_BACKEND_URL || '').replace(/\/$/, '');

async function blogRoutes() {
  if (!API_URL) return [];
  try {
    const res = await fetch(`${API_URL}/api/blogs`, { signal: AbortSignal.timeout(10000) });
    const list = await res.json();
    return Array.isArray(list) ? list.filter((b) => b.slug).map((b) => `/blog/${b.slug}`) : [];
  } catch (e) {
    console.warn(`[prerender] blogs not available (${e.message}); skipping blog posts`);
    return [];
  }
}

function makeLoader(ResourceLoader) {
  return class LocalLoader extends ResourceLoader {
    fetch(url) {
      const u = new URL(url);
      if (u.origin === SITE && u.pathname.startsWith('/static/js/')) {
        const file = path.join(BUILD, u.pathname);
        if (fs.existsSync(file)) return Promise.resolve(fs.readFileSync(file));
      }
      return null;
    }
  };
}

function installBrowserShims(window) {
  window.__PRERENDER__ = true;
  window.localStorage.setItem('i18nextLng', 'es');
  window.localStorage.setItem('chatbot_opened', 'true');
  window.matchMedia = (q) => ({ matches: false, media: q, onchange: null, addListener() {}, removeListener() {},
    addEventListener() {}, removeEventListener() {}, dispatchEvent() { return false; } });
  window.IntersectionObserver = class {
    constructor(cb) { this.cb = cb; }
    observe(el) {
      setTimeout(() => this.cb([{ isIntersecting: true, intersectionRatio: 1, target: el, time: 0, rootBounds: null,
        boundingClientRect: el.getBoundingClientRect(), intersectionRect: el.getBoundingClientRect() }], this), 0);
    }
    unobserve() {}
    disconnect() {}
    takeRecords() { return []; }
  };
  window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  window.scrollTo = () => {};
  window.HTMLElement.prototype.scrollIntoView = () => {};
  window.requestIdleCallback = (cb) => setTimeout(cb, 1);
  window.__pending = 0;
  window.fetch = (input, init) => {
    window.__pending += 1;
    return fetch(typeof input === 'string' ? input : input.url, init)
      .finally(() => { window.__pending -= 1; });
  };
}

async function waitForRender(window) {
  const root = window.document.getElementById('root');
  const started = Date.now();
  let last = '';
  let stableSince = Date.now();
  while (Date.now() - started < MAX_WAIT_MS) {
    await new Promise((r) => setTimeout(r, 250));
    const sig = `${root.textContent.length}:${root.getElementsByTagName('*').length}`;
    if (sig !== last) { last = sig; stableSince = Date.now(); }
    if (root.children.length && window.__pending === 0 && Date.now() - stableSince > 1500) return true;
  }
  return root.children.length > 0;
}

function cleanRoot(root) {
  root.querySelectorAll('[style]').forEach((el) => {
    if (el.style.opacity === '0') el.style.opacity = '';
    if (el.style.transform && el.style.transform !== 'none') el.style.transform = '';
    if (!el.getAttribute('style')) el.removeAttribute('style');
  });
}

async function renderRoute(JSDOM, VirtualConsole, Loader, template, route) {
  const dom = new JSDOM(template, {
    url: `${SITE}${route}`, runScripts: 'dangerously', resources: new Loader(), pretendToBeVisual: true,
    virtualConsole: new VirtualConsole(), beforeParse: installBrowserShims,
  });
  const ok = await waitForRender(dom.window);
  const doc = dom.window.document;
  const root = doc.getElementById('root');
  cleanRoot(root);
  const head = {
    title: doc.title,
    meta: MANAGED_META.map(([attr, key]) => [attr, key, doc.head.querySelector(`meta[${attr}="${key}"]`)?.getAttribute('content')]),
    canonical: doc.head.querySelector('link[rel="canonical"]')?.getAttribute('href'),
    jsonLd: doc.getElementById('page-jsonld')?.textContent,
  };
  const html = root.innerHTML;
  dom.window.close();
  return ok && html.length > 500 ? { head, html } : null;
}

function buildPage(JSDOM, template, route, rendered) {
  const dom = new JSDOM(template);
  const doc = dom.window.document;
  doc.title = rendered.head.title;
  rendered.head.meta.forEach(([attr, key, content]) => {
    if (content == null) return;
    let el = doc.head.querySelector(`meta[${attr}="${key}"]`);
    if (!el) { el = doc.createElement('meta'); el.setAttribute(attr, key); doc.head.appendChild(el); }
    el.setAttribute('content', content);
  });
  if (rendered.head.canonical) doc.head.querySelector('link[rel="canonical"]')?.setAttribute('href', rendered.head.canonical);
  if (rendered.head.jsonLd) {
    const s = doc.createElement('script');
    s.type = 'application/ld+json';
    s.id = 'page-jsonld';
    s.textContent = rendered.head.jsonLd;
    doc.head.appendChild(s);
  }
  const root = doc.getElementById('root');
  root.innerHTML = rendered.html;
  root.setAttribute('data-prerendered', route);
  const guard = doc.createElement('script');
  guard.textContent = GUARD_SCRIPT;
  root.after(guard);
  return dom.serialize();
}

function outputFile(route) {
  return route === '/' ? path.join(BUILD, 'index.html') : path.join(BUILD, `${route.slice(1)}.html`);
}

function writeSitemap(routes) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = routes.map((r) => `  <url><loc>${SITE}${r}</loc><lastmod>${today}</lastmod></url>`).join('\n');
  fs.writeFileSync(path.join(BUILD, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
}

async function main() {
  let jsdom;
  try { jsdom = require('jsdom'); } catch { console.warn('[prerender] jsdom not installed; skipping'); return; }
  const { JSDOM, VirtualConsole, ResourceLoader } = jsdom;
  const Loader = makeLoader(ResourceLoader);
  const template = fs.readFileSync(path.join(BUILD, 'index.html'), 'utf8');
  const routes = [...STATIC_ROUTES, ...(await blogRoutes())];
  const pages = [];
  for (const route of routes) {
    const t0 = Date.now();
    try {
      const rendered = await renderRoute(JSDOM, VirtualConsole, Loader, template, route);
      if (!rendered) { console.warn(`[prerender] ${route}: nothing rendered, kept SPA shell`); continue; }
      pages.push([route, buildPage(JSDOM, template, route, rendered)]);
      console.log(`[prerender] ${route} ok (${Date.now() - t0} ms)`);
    } catch (e) {
      console.warn(`[prerender] ${route} failed: ${e.message}`);
    }
  }
  for (const [route, html] of pages) {
    const file = outputFile(route);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, html);
  }
  writeSitemap(routes);
  console.log(`[prerender] done: ${pages.length}/${routes.length} pages`);
}

main().catch((e) => console.warn(`[prerender] skipped: ${e.message}`)).finally(() => process.exit(0));
