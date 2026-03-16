import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { cacheMiddleware } from '../middleware/cache.js';
import { matomo, MatomoApiError } from '../services/matomo.service.js';

export const dimensionsRouter = Router();
dimensionsRouter.use(authMiddleware);

interface MatomoDimension {
  idcustomdimension: string;
  idsite: string;
  name: string;
  index: string;
  scope: string;
  active: string;
  extractions: Array<{ dimension: string; pattern: string }>;
  case_sensitive: string;
}

interface MatomoDimensionRow {
  label: string;
  nb_visits: number;
  nb_uniq_visitors?: number;
  nb_actions?: number;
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

function mapDimension(d: MatomoDimension) {
  return {
    id: parseInt(d.idcustomdimension, 10),
    name: d.name,
    scope: d.scope,
    active: d.active === '1',
    index: parseInt(d.index, 10),
    caseSensitive: d.case_sensitive === '1',
    extractions: d.extractions ?? [],
  };
}

function handleError(err: unknown, res: any, ctx: string) {
  if (err instanceof MatomoApiError) { res.status(err.statusCode).json({ error: err.message }); return; }
  console.error(`[Dimensions ${ctx} Error]`, err);
  res.status(500).json({ error: `Failed to ${ctx}` });
}

dimensionsRouter.get('/:siteId', cacheMiddleware(120), async (req, res) => {
  try {
    const data = await matomo.call<MatomoDimension[]>(
      'CustomDimensions.getConfiguredCustomDimensions',
      { idSite: param(req.params.siteId) },
      req.user!.matomoToken
    );
    res.json({ data: (Array.isArray(data) ? data : []).map(mapDimension) });
  } catch (err) { handleError(err, res, 'fetch dimensions'); }
});

dimensionsRouter.get('/:siteId/:dimId/report', cacheMiddleware(60), async (req, res) => {
  try {
    const data = await matomo.call<MatomoDimensionRow[]>(
      'CustomDimensions.getCustomDimension',
      { idSite: param(req.params.siteId), idDimension: param(req.params.dimId), ...queryParams(req), filter_limit: Number(req.query.limit) || 50 },
      req.user!.matomoToken
    );
    res.json({
      data: (Array.isArray(data) ? data : []).map((r) => ({
        value: r.label ?? '',
        visits: r.nb_visits ?? 0,
        uniqueVisitors: r.nb_uniq_visitors ?? 0,
        actions: r.nb_actions ?? 0,
      })),
      timestamp: new Date().toISOString(),
    });
  } catch (err) { handleError(err, res, 'fetch dimension report'); }
});

dimensionsRouter.get('/:siteId/scopes', cacheMiddleware(3600), async (req, res) => {
  try {
    const data = await matomo.call<Array<{ value: string; name: string }>>(
      'CustomDimensions.getAvailableScopes',
      { idSite: param(req.params.siteId) },
      req.user!.matomoToken
    );
    res.json({ data: Array.isArray(data) ? data : [] });
  } catch (err) { handleError(err, res, 'fetch scopes'); }
});

dimensionsRouter.post('/:siteId', async (req, res) => {
  try {
    const { name, scope, active, extractions, caseSensitive } = req.body;
    if (!name || !scope) { res.status(400).json({ error: 'name and scope required' }); return; }
    const params: Record<string, string | number> = {
      idSite: param(req.params.siteId), name, scope,
      active: (active ?? true) ? '1' : '0',
      caseSensitive: caseSensitive ? '1' : '0',
    };
    if (extractions) params.extractions = JSON.stringify(extractions);
    await matomo.call<{ result: string }>('CustomDimensions.configureNewCustomDimension', params, req.user!.matomoToken);
    const dims = await matomo.call<MatomoDimension[]>('CustomDimensions.getConfiguredCustomDimensions', { idSite: param(req.params.siteId) }, req.user!.matomoToken);
    const created = (Array.isArray(dims) ? dims : []).find((d) => d.name === name);
    res.status(201).json({ data: created ? mapDimension(created) : { name } });
  } catch (err) { handleError(err, res, 'create dimension'); }
});

dimensionsRouter.put('/:siteId/:dimId', async (req, res) => {
  try {
    const { name, active, extractions, caseSensitive } = req.body;
    const params: Record<string, string | number> = {
      idSite: param(req.params.siteId), idDimension: param(req.params.dimId),
    };
    if (name !== undefined) params.name = name;
    if (active !== undefined) params.active = active ? '1' : '0';
    if (caseSensitive !== undefined) params.caseSensitive = caseSensitive ? '1' : '0';
    if (extractions) params.extractions = JSON.stringify(extractions);
    await matomo.call<{ result: string }>('CustomDimensions.configureExistingCustomDimension', params, req.user!.matomoToken);
    res.json({ data: { id: parseInt(req.params.dimId, 10) } });
  } catch (err) { handleError(err, res, 'update dimension'); }
});
