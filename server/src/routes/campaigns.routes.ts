import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { cacheMiddleware } from '../middleware/cache.js';
import { matomo, MatomoApiError } from '../services/matomo.service.js';

export const campaignsRouter = Router();
campaignsRouter.use(authMiddleware);

interface MatomoCampaignRow {
  label: string;
  nb_visits: number;
  nb_uniq_visitors?: number;
  nb_actions: number;
  nb_conversions?: number;
  revenue?: number;
  bounce_rate?: string;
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

function flattenDateKeyed(data: MatomoCampaignRow[] | Record<string, MatomoCampaignRow[]>): MatomoCampaignRow[] {
  if (Array.isArray(data)) return data;
  if (data && typeof data === 'object') {
    const merged: MatomoCampaignRow[] = [];
    const seen = new Map<string, MatomoCampaignRow>();
    for (const rows of Object.values(data)) {
      if (!Array.isArray(rows)) continue;
      for (const row of rows) {
        const key = row.label ?? '';
        const existing = seen.get(key);
        if (existing) {
          existing.nb_visits = (existing.nb_visits ?? 0) + (row.nb_visits ?? 0);
          existing.nb_uniq_visitors = (existing.nb_uniq_visitors ?? 0) + (row.nb_uniq_visitors ?? 0);
          existing.nb_actions = (existing.nb_actions ?? 0) + (row.nb_actions ?? 0);
          existing.nb_conversions = (existing.nb_conversions ?? 0) + (row.nb_conversions ?? 0);
          existing.revenue = (existing.revenue ?? 0) + (row.revenue ?? 0);
        } else { seen.set(key, { ...row }); merged.push(seen.get(key)!); }
      }
    }
    return merged;
  }
  return [];
}

function handleError(err: unknown, res: any, ctx: string) {
  if (err instanceof MatomoApiError) { res.status(err.statusCode).json({ error: err.message }); return; }
  console.error(`[Campaigns ${ctx} Error]`, err);
  res.status(500).json({ error: `Failed to fetch ${ctx}` });
}

campaignsRouter.get('/:siteId', cacheMiddleware(15), async (req, res) => {
  try {
    const raw = await matomo.call<MatomoCampaignRow[] | Record<string, MatomoCampaignRow[]>>(
      'Referrers.getCampaigns',
      { idSite: param(req.params.siteId), ...queryParams(req), filter_limit: Number(req.query.limit) || 50, expanded: 1 },
      req.user!.matomoToken
    );
    const data = flattenDateKeyed(raw);
    res.json({
      data: data.map((r) => ({
        name: r.label ?? '',
        visits: r.nb_visits ?? 0,
        uniqueVisitors: r.nb_uniq_visitors ?? 0,
        actions: r.nb_actions ?? 0,
        conversions: r.nb_conversions ?? 0,
        revenue: r.revenue ?? 0,
        bounceRate: r.bounce_rate ?? '0%',
      })),
      timestamp: new Date().toISOString(),
    });
  } catch (err) { handleError(err, res, 'campaigns'); }
});

campaignsRouter.get('/:siteId/keywords', cacheMiddleware(15), async (req, res) => {
  try {
    const raw = await matomo.call<MatomoCampaignRow[] | Record<string, MatomoCampaignRow[]>>(
      'Referrers.getKeywords',
      { idSite: param(req.params.siteId), ...queryParams(req), filter_limit: Number(req.query.limit) || 50 },
      req.user!.matomoToken
    );
    const data = flattenDateKeyed(raw);
    res.json({
      data: data.map((r) => ({
        keyword: r.label ?? '',
        visits: r.nb_visits ?? 0,
        actions: r.nb_actions ?? 0,
      })),
      timestamp: new Date().toISOString(),
    });
  } catch (err) { handleError(err, res, 'keywords'); }
});
