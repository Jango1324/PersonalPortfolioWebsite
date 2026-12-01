/**
 * Single source of truth for the production origin. Used to build absolute
 * canonical/og:url values in useDocumentMeta. Static files that can't import
 * TS (robots.txt, sitemap.xml) hardcode this same value — update those too
 * if this ever changes.
 */
export const SITE_URL = 'https://zhangir-portfolio.vercel.app';
