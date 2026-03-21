import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { cacheMiddleware } from '../middleware/cache.js';
import { matomo, MatomoApiError } from '../services/matomo.service.js';

export const goalsRouter = Router();
goalsRouter.use(authMiddleware);

interface MatomoGoal {
  idgoal: string;
  idsite: string;
  name: string;
  description: string;
  match_attribute: string;
  pattern: string;
  pattern_type: string;
  case_sensitive: string;
  allow_multiple: string;
  revenue: string;
  deleted: string;
  event_value_as_revenue: string;
}

interface MatomoGoalMetrics {
  nb_conversions?: number;
  nb_visits_converted?: number;
  revenue?: number;
  conversion_rate?: string;
  nb_conversions_new_visit?: number;
  nb_conversions_returning_visit?: number;
  revenue_new_visit?: number;
  revenue_returning_visit?: number;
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

function mapGoal(g: MatomoGoal) {
  return {
    id: parseInt(g.idgoal, 10),
    siteId: parseInt(g.idsite, 10),
    name: g.name,
    description: g.description ?? '',
    matchAttribute: g.match_attribute,
    pattern: g.pattern,
    patternType: g.pattern_type,
    caseSensitive: g.case_sensitive === '1',
    allowMultiple: g.allow_multiple === '1',
    revenue: parseFloat(g.revenue) || 0,
    eventValueAsRevenue: g.event_value_as_revenue === '1',
  };
}

function handleError(err: unknown, res: any, ctx: string) {
  if (err instanceof MatomoApiError) { res.status(err.statusCode).json({ error: err.message }); return; }
  console.error(`[Goals ${ctx} Error]`, err);
  res.status(500).json({ error: `Failed to fetch ${ctx}` });
}

goalsRouter.get('/:siteId', cacheMiddleware(30), async (req, res) => {
  try {
    const data = await matomo.call<MatomoGoal[]>(
      'Goals.getGoals',
      { idSite: param(req.params.siteId) },
      req.user!.matomoToken
    );
    const arr: MatomoGoal[] = Array.isArray(data) ? data : Object.values(data as Record<string, MatomoGoal>);
    const goals = arr.filter((g) => g.deleted !== '1');
    res.json({ data: goals.map(mapGoal) });
  } catch (err) { handleError(err, res, 'goals list'); }
});

goalsRouter.get('/:siteId/metrics', cacheMiddleware(15), async (req, res) => {
  try {
    const idGoal = req.query.idGoal ? String(req.query.idGoal) : undefined;
    const data = await matomo.call<MatomoGoalMetrics>(
      'Goals.get',
      { idSite: param(req.params.siteId), ...queryParams(req), ...(idGoal ? { idGoal } : {}) },
      req.user!.matomoToken
    );
    res.json({
      data: {
        conversions: data.nb_conversions ?? 0,
        visitsConverted: data.nb_visits_converted ?? 0,
        revenue: data.revenue ?? 0,
        conversionRate: data.conversion_rate ?? '0%',
      },
      timestamp: new Date().toISOString(),
    });
  } catch (err) { handleError(err, res, 'goal metrics'); }
});

goalsRouter.post('/:siteId', async (req, res) => {
  try {
    const { name, matchAttribute, pattern, patternType, caseSensitive, revenue, allowMultiple, description } = req.body;
    if (!name || !matchAttribute || !pattern || !patternType) {
      res.status(400).json({ error: 'name, matchAttribute, pattern, patternType are required' }); return;
    }
    const params: Record<string, string | number> = {
      idSite: param(req.params.siteId), name, matchAttribute, pattern, patternType,
    };
    if (caseSensitive !== undefined) params.caseSensitive = caseSensitive ? '1' : '0';
    if (revenue !== undefined) params.revenue = String(revenue);
    if (allowMultiple !== undefined) params.allow_multiple = allowMultiple ? '1' : '0';
    if (description) params.description = description;

    const idGoal = await matomo.call<number>('Goals.addGoal', params, req.user!.matomoToken);
    const goalsRaw = await matomo.call<MatomoGoal[] | Record<string, MatomoGoal>>('Goals.getGoals', { idSite: param(req.params.siteId) }, req.user!.matomoToken);
    const goalsArr: MatomoGoal[] = Array.isArray(goalsRaw) ? goalsRaw : Object.values(goalsRaw);
    const created = goalsArr.find((g) => String(g.idgoal) === String(idGoal));
    res.status(201).json({ data: created ? mapGoal(created) : { id: idGoal } });
  } catch (err) { handleError(err, res, 'create goal'); }
});

goalsRouter.put('/:siteId/:goalId', async (req, res) => {
  try {
    const { name, matchAttribute, pattern, patternType, caseSensitive, revenue, allowMultiple, description } = req.body;
    const params: Record<string, string | number> = {
      idSite: param(req.params.siteId), idGoal: param(req.params.goalId),
    };
    if (name !== undefined) params.name = name;
    if (matchAttribute !== undefined) params.matchAttribute = matchAttribute;
    if (pattern !== undefined) params.pattern = pattern;
    if (patternType !== undefined) params.patternType = patternType;
    if (caseSensitive !== undefined) params.caseSensitive = caseSensitive ? '1' : '0';
    if (revenue !== undefined) params.revenue = String(revenue);
    if (allowMultiple !== undefined) params.allow_multiple = allowMultiple ? '1' : '0';
    if (description !== undefined) params.description = description;

    await matomo.call<{ result: string }>('Goals.updateGoal', params, req.user!.matomoToken);
    const goalsRaw = await matomo.call<MatomoGoal[] | Record<string, MatomoGoal>>('Goals.getGoals', { idSite: param(req.params.siteId) }, req.user!.matomoToken);
    const goalsArr: MatomoGoal[] = Array.isArray(goalsRaw) ? goalsRaw : Object.values(goalsRaw);
    const updated = goalsArr.find((g) => String(g.idgoal) === param(req.params.goalId));
    res.json({ data: updated ? mapGoal(updated) : { id: param(req.params.goalId) } });
  } catch (err) { handleError(err, res, 'update goal'); }
});

goalsRouter.delete('/:siteId/:goalId', async (req, res) => {
  try {
    await matomo.call<{ result: string }>(
      'Goals.deleteGoal',
      { idSite: param(req.params.siteId), idGoal: param(req.params.goalId) },
      req.user!.matomoToken
    );
    res.json({ data: { deleted: true } });
  } catch (err) { handleError(err, res, 'delete goal'); }
});
