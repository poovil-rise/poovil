import { useEffect } from 'react';

const SITE_URL = 'https://poovil.vercel.app';

const setMeta = (selector, attr, value) => {
  const el = document.querySelector(selector);
  if (el) el.setAttribute(attr, value);
};

/**
 * Updates the page title, description, canonical URL and robots tag for the current page.
 * Pass noindex: true for private pages (login, my bookings, admin).
 */
export const useSEO = ({ title, description, keywords, noindex } = {}) => {
  const currentPath = window.location.pathname;
  useEffect(() => {
    // Always keep canonical + og:url in step with the real page address
    const path = currentPath.replace(/\/+$/, '') || '/';
    const url = SITE_URL + (path === '/' ? '/' : path);
    setMeta('link[rel="canonical"]', 'href', url);
    setMeta('meta[property="og:url"]', 'content', url);

    if (!title) return;

    document.title = title;
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[name="twitter:title"]', 'content', title);
    setMeta(
      'meta[name="robots"]',
      'content',
      noindex ? 'noindex, nofollow' : 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1'
    );

    if (description) {
      setMeta('meta[name="description"]', 'content', description);
      setMeta('meta[property="og:description"]', 'content', description);
      setMeta('meta[name="twitter:description"]', 'content', description);
    }

    if (keywords) setMeta('meta[name="keywords"]', 'content', keywords);
  }, [title, description, keywords, noindex, currentPath]);
};
