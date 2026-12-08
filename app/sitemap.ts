import type { MetadataRoute } from 'next';

const BASE = 'https://football-app-phi-five.vercel.app';

const PAGES: { path: string; changeFrequency: 'always' | 'hourly' | 'daily' | 'weekly'; priority: number }[] = [
  { path: '/', changeFrequency: 'hourly', priority: 1 },
  { path: '/live', changeFrequency: 'always', priority: 0.9 },
  { path: '/matches', changeFrequency: 'hourly', priority: 0.9 },
  { path: '/news', changeFrequency: 'hourly', priority: 0.9 },
  { path: '/data', changeFrequency: 'daily', priority: 0.8 },
  { path: '/leagues', changeFrequency: 'daily', priority: 0.8 },
  { path: '/teams', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/players', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/circles', changeFrequency: 'weekly', priority: 0.6 },
  { path: '/auth', changeFrequency: 'weekly', priority: 0.4 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return PAGES.map((p) => ({
    url: `${BASE}${p.path}`,
    lastModified: now,
    changeFrequency: p.changeFrequency,
    priority: p.priority,
  }));
}
