import { useEffect } from 'react';

export const SITE_URL = 'https://destacaenlinea.com';
export const DEFAULT_OG_IMAGE =
  'https://customer-assets.emergentagent.com/job_lead-convert-13/artifacts/pc6a3v7r_Dise%C3%B1o%20sin%20t%C3%ADtulo%20%2810%29.png';
export const isPrerender = () => typeof window !== 'undefined' && window.__PRERENDER__ === true;

const INDEX_ROBOTS = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

const setMeta = (attr, key, content) => {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content || '');
};

const setCanonical = (href) => {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
};

const setJsonLd = (json) => {
  let el = document.getElementById('page-jsonld');
  if (!json) return el?.remove();
  if (!el) {
    el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = 'page-jsonld';
    document.head.appendChild(el);
  }
  el.textContent = json;
};

/** Per-page title, description, canonical, Open Graph/Twitter and JSON-LD. */
export const useSeo = ({ title, description = '', path = '/', image = DEFAULT_OG_IMAGE, type = 'website', jsonLd, noindex = false }) => {
  const ld = jsonLd ? JSON.stringify(jsonLd) : '';
  useEffect(() => {
    if (!title) return;
    const url = `${SITE_URL}${path}`;
    document.title = title;
    setMeta('name', 'description', description);
    setMeta('name', 'robots', noindex ? 'noindex, nofollow' : INDEX_ROBOTS);
    setCanonical(url);
    [['og:type', type], ['og:url', url], ['og:title', title], ['og:description', description], ['og:image', image]]
      .forEach(([k, v]) => setMeta('property', k, v));
    [['twitter:url', url], ['twitter:title', title], ['twitter:description', description], ['twitter:image', image]]
      .forEach(([k, v]) => setMeta('name', k, v));
    setJsonLd(ld);
  }, [title, description, path, image, type, ld, noindex]);
};

export const breadcrumbLd = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE_URL}${path}` })),
});
