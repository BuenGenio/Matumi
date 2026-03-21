import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { cacheMiddleware } from '../middleware/cache.js';
import { matomo, MatomoApiError } from '../services/matomo.service.js';

export const eventsRouter = Router();
eventsRouter.use(authMiddleware);

interface MatomoEventRow {
  label: string;
  nb_visits: number;
  nb_uniq_visitors?: number;
  nb_events: number;
  sum_event_value?: number;
  avg_event_value?: number;
  min_event_value?: number;
  max_event_value?: number;
  idsubdatatable?: number;
}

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

function mapRow(r: MatomoEventRow) {
  return {
    label: r.label ?? '',
    visits: r.nb_visits ?? 0,
    uniqueVisitors: r.nb_uniq_visitors ?? 0,
    events: r.nb_events ?? 0,
    totalValue: r.sum_event_value ?? 0,
    avgValue: r.avg_event_value ?? 0,
    subtableId: r.idsubdatatable ?? null,
  };
}

function handleError(err: unknown, res: any, ctx: string) {
  if (err instanceof MatomoApiError) { res.status(err.statusCode).json({ error: err.message }); return; }
  console.error(`[Events ${ctx} Error]`, err);
  res.status(500).json({ error: `Failed to fetch ${ctx}` });
}

eventsRouter.get('/:siteId/categories', cacheMiddleware(15), async (req, res) => {
  try {
    const data = await matomo.call<MatomoEventRow[]>(
      'Events.getCategory',
      { idSite: param(req.params.siteId), ...queryParams(req), filter_limit: Number(req.query.limit) || 50 },
      req.user!.matomoToken
    );
    res.json({ data: (Array.isArray(data) ? data : []).map(mapRow), timestamp: new Date().toISOString() });
  } catch (err) { handleError(err, res, 'event categories'); }
});

eventsRouter.get('/:siteId/actions', cacheMiddleware(15), async (req, res) => {
  try {
    const data = await matomo.call<MatomoEventRow[]>(
      'Events.getAction',
      { idSite: param(req.params.siteId), ...queryParams(req), filter_limit: Number(req.query.limit) || 50 },
      req.user!.matomoToken
    );
    res.json({ data: (Array.isArray(data) ? data : []).map(mapRow), timestamp: new Date().toISOString() });
  } catch (err) { handleError(err, res, 'event actions'); }
});

eventsRouter.get('/:siteId/names', cacheMiddleware(15), async (req, res) => {
  try {
    const data = await matomo.call<MatomoEventRow[]>(
      'Events.getName',
      { idSite: param(req.params.siteId), ...queryParams(req), filter_limit: Number(req.query.limit) || 50 },
      req.user!.matomoToken
    );
    res.json({ data: (Array.isArray(data) ? data : []).map(mapRow), timestamp: new Date().toISOString() });
  } catch (err) { handleError(err, res, 'event names'); }
});
