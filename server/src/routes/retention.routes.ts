import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { cacheMiddleware } from '../middleware/cache.js';
import { matomo, MatomoApiError } from '../services/matomo.service.js';

export const retentionRouter = Router();
retentionRouter.use(authMiddleware);

interface MatomoBucketRow { label: string; nb_visits: number; nb_uniq_visitors?: number; }

function param(v: string | string[] | undefined): string {
  return Array.isArray(v) ? v[0] : v ?? '';
}

function queryParams(req: { query: Record<string, unknown> }) {
  return {
    period: String(req.query.period || 'day'),
    date: String(req.query.date || 'today'),
    ...(req.query.segment ? { segment: String(req.query.segment) } : {}),
  };
}

function mapBucket(r: MatomoBucketRow) {
  return { label: r.label ?? '', visits: r.nb_visits ?? 0, uniqueVisitors: r.nb_uniq_visitors ?? 0 };
}

function flattenDateKeyed(data: MatomoBucketRow[] | Record<string, MatomoBucketRow[]>): MatomoBucketRow[] {
  if (Array.isArray(data)) return data;
  if (data && typeof data === 'object') {
    const merged: MatomoBucketRow[] = [];
    const seen = new Map<string, MatomoBucketRow>();
    for (const rows of Object.values(data)) {
      if (!Array.isArray(rows)) continue;
      for (const row of rows) {
        const key = row.label ?? '';
        const existing = seen.get(key);
        if (existing) {
          existing.nb_visits = (existing.nb_visits ?? 0) + (row.nb_visits ?? 0);
          existing.nb_uniq_visitors = (existing.nb_uniq_visitors ?? 0) + (row.nb_uniq_visitors ?? 0);
        } else { seen.set(key, { ...row }); merged.push(seen.get(key)!); }
      }
    }
    return merged;
  }
  return [];
}

function handleError(err: unknown, res: any, ctx: string) {
  if (err instanceof MatomoApiError) { res.status(err.statusCode).json({ error: err.message }); return; }
  console.error(`[Retention ${ctx} Error]`, err);
  res.status(500).json({ error: `Failed to fetch ${ctx}` });
}

retentionRouter.get('/:siteId/visit-frequency', cacheMiddleware(30), async (req, res) => {
  try {
    const raw = await matomo.call<MatomoBucketRow[] | Record<string, MatomoBucketRow[]>>(
      'VisitorInterest.getNumberOfVisitsByVisitCount',
      { idSite: param(req.params.siteId), ...queryParams(req) },
      req.user!.matomoToken
    );
    res.json({ data: flattenDateKeyed(raw).map(mapBucket), timestamp: new Date().toISOString() });
  } catch (err) { handleError(err, res, 'visit frequency'); }
});

retentionRouter.get('/:siteId/days-since-last', cacheMiddleware(30), async (req, res) => {
  try {
    const raw = await matomo.call<MatomoBucketRow[] | Record<string, MatomoBucketRow[]>>(
      'VisitorInterest.getNumberOfVisitsByDaysSinceLast',
      { idSite: param(req.params.siteId), ...queryParams(req) },
      req.user!.matomoToken
    );
    res.json({ data: flattenDateKeyed(raw).map(mapBucket), timestamp: new Date().toISOString() });
  } catch (err) { handleError(err, res, 'days since last'); }
});

retentionRouter.get('/:siteId/visit-duration', cacheMiddleware(30), async (req, res) => {
  try {
    const raw = await matomo.call<MatomoBucketRow[] | Record<string, MatomoBucketRow[]>>(
      'VisitorInterest.getNumberOfVisitsPerVisitDuration',
      { idSite: param(req.params.siteId), ...queryParams(req) },
      req.user!.matomoToken
    );
    res.json({ data: flattenDateKeyed(raw).map(mapBucket), timestamp: new Date().toISOString() });
  } catch (err) { handleError(err, res, 'visit duration'); }
});

retentionRouter.get('/:siteId/pages-per-visit', cacheMiddleware(30), async (req, res) => {
  try {
    const raw = await matomo.call<MatomoBucketRow[] | Record<string, MatomoBucketRow[]>>(
      'VisitorInterest.getNumberOfVisitsPerPage',
      { idSite: param(req.params.siteId), ...queryParams(req) },
      req.user!.matomoToken
    );
    res.json({ data: flattenDateKeyed(raw).map(mapBucket), timestamp: new Date().toISOString() });
  } catch (err) { handleError(err, res, 'pages per visit'); }
});
