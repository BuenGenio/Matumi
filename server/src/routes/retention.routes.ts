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

function handleError(err: unknown, res: any, ctx: string) {
  if (err instanceof MatomoApiError) { res.status(err.statusCode).json({ error: err.message }); return; }
  console.error(`[Retention ${ctx} Error]`, err);
  res.status(500).json({ error: `Failed to fetch ${ctx}` });
}

retentionRouter.get('/:siteId/visit-frequency', cacheMiddleware(300), async (req, res) => {
  try {
    const data = await matomo.call<MatomoBucketRow[]>(
      'VisitorInterest.getNumberOfVisitsByVisitCount',
      { idSite: param(req.params.siteId), ...queryParams(req) },
      req.user!.matomoToken
    );
    res.json({ data: (Array.isArray(data) ? data : []).map(mapBucket), timestamp: new Date().toISOString() });
  } catch (err) { handleError(err, res, 'visit frequency'); }
});

retentionRouter.get('/:siteId/days-since-last', cacheMiddleware(300), async (req, res) => {
  try {
    const data = await matomo.call<MatomoBucketRow[]>(
      'VisitorInterest.getNumberOfVisitsByDaysSinceLast',
      { idSite: param(req.params.siteId), ...queryParams(req) },
      req.user!.matomoToken
    );
    res.json({ data: (Array.isArray(data) ? data : []).map(mapBucket), timestamp: new Date().toISOString() });
  } catch (err) { handleError(err, res, 'days since last'); }
});

retentionRouter.get('/:siteId/visit-duration', cacheMiddleware(300), async (req, res) => {
  try {
    const data = await matomo.call<MatomoBucketRow[]>(
      'VisitorInterest.getNumberOfVisitsPerVisitDuration',
      { idSite: param(req.params.siteId), ...queryParams(req) },
      req.user!.matomoToken
    );
    res.json({ data: (Array.isArray(data) ? data : []).map(mapBucket), timestamp: new Date().toISOString() });
  } catch (err) { handleError(err, res, 'visit duration'); }
});

retentionRouter.get('/:siteId/pages-per-visit', cacheMiddleware(300), async (req, res) => {
  try {
    const data = await matomo.call<MatomoBucketRow[]>(
      'VisitorInterest.getNumberOfVisitsPerPage',
      { idSite: param(req.params.siteId), ...queryParams(req) },
      req.user!.matomoToken
    );
    res.json({ data: (Array.isArray(data) ? data : []).map(mapBucket), timestamp: new Date().toISOString() });
  } catch (err) { handleError(err, res, 'pages per visit'); }
});
