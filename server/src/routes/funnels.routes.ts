import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { cacheMiddleware } from '../middleware/cache.js';
import { matomo, MatomoApiError } from '../services/matomo.service.js';

export const funnelsRouter = Router();
funnelsRouter.use(authMiddleware);

interface MatomoFunnel {
  idfunnel?: string;
  idgoal?: string;
  idsite: string;
  funnel_name?: string;
  name?: string;
  activated: string;
  steps: MatomoFunnelStep[];
  created_date?: string;
  isNonGoalFunnel?: boolean;
}

interface MatomoFunnelStep {
  idstep?: string;
  name: string;
  pattern_type: string;
  pattern: string;
  required: string;
  position?: string;
}

interface MatomoFunnelMetrics {
  nb_actions?: number;
  nb_entries?: number;
  nb_exits?: number;
  nb_conversions?: number;
  conversion_rate?: string;
  [key: string]: unknown;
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

function mapStep(s: MatomoFunnelStep) {
  return {
    id: s.idstep ? parseInt(s.idstep, 10) : undefined,
    name: s.name,
    patternType: s.pattern_type,
    pattern: s.pattern,
    required: s.required === '1',
    position: s.position ? parseInt(s.position, 10) : undefined,
  };
}

function mapFunnel(f: MatomoFunnel) {
  return {
    id: f.idfunnel ? parseInt(f.idfunnel, 10) : undefined,
    goalId: f.idgoal ? parseInt(f.idgoal, 10) : undefined,
    siteId: parseInt(f.idsite, 10),
    name: f.funnel_name || f.name || '',
    activated: f.activated === '1',
    isNonGoalFunnel: f.isNonGoalFunnel ?? !f.idgoal,
    steps: Array.isArray(f.steps) ? f.steps.map(mapStep) : [],
    dateCreated: f.created_date,
  };
}

function handleError(err: unknown, res: any, ctx: string) {
  if (err instanceof MatomoApiError) { res.status(err.statusCode).json({ error: err.message }); return; }
  console.error(`[Funnels ${ctx} Error]`, err);
  res.status(500).json({ error: `Failed to ${ctx}` });
}

// ─── List / Read ────────────────────────────────────────────

funnelsRouter.get('/:siteId', cacheMiddleware(30), async (req, res) => {
  try {
    const raw = await matomo.call<MatomoFunnel[]>(
      'Funnels.getAllActivatedFunnelsForSite',
      { idSite: param(req.params.siteId) },
      req.user!.matomoToken
    );
    const arr: MatomoFunnel[] = Array.isArray(raw) ? raw : Object.values(raw as Record<string, MatomoFunnel>);
    res.json({ data: arr.map(mapFunnel) });
  } catch (err) { handleError(err, res, 'fetch funnels'); }
});

funnelsRouter.get('/:siteId/funnel/:funnelId', cacheMiddleware(30), async (req, res) => {
  try {
    const data = await matomo.call<MatomoFunnel>(
      'Funnels.getFunnel',
      { idSite: param(req.params.siteId), idFunnel: param(req.params.funnelId) },
      req.user!.matomoToken
    );
    res.json({ data: mapFunnel(data) });
  } catch (err) { handleError(err, res, 'fetch funnel'); }
});

funnelsRouter.get('/:siteId/goal/:goalId', cacheMiddleware(30), async (req, res) => {
  try {
    const data = await matomo.call<MatomoFunnel>(
      'Funnels.getGoalFunnel',
      { idSite: param(req.params.siteId), idGoal: param(req.params.goalId) },
      req.user!.matomoToken
    );
    res.json({ data: mapFunnel(data) });
  } catch (err) { handleError(err, res, 'fetch goal funnel'); }
});

// ─── Metrics & Flow ─────────────────────────────────────────

funnelsRouter.get('/:siteId/metrics', cacheMiddleware(15), async (req, res) => {
  try {
    const extra: Record<string, string | number> = {};
    if (req.query.idFunnel) extra.idFunnel = String(req.query.idFunnel);
    if (req.query.idGoal) extra.idGoal = String(req.query.idGoal);

    const data = await matomo.call<MatomoFunnelMetrics>(
      'Funnels.getMetrics',
      { idSite: param(req.params.siteId), ...queryParams(req), ...extra },
      req.user!.matomoToken
    );
    res.json({ data, timestamp: new Date().toISOString() });
  } catch (err) { handleError(err, res, 'fetch funnel metrics'); }
});

funnelsRouter.get('/:siteId/flow', cacheMiddleware(15), async (req, res) => {
  try {
    const extra: Record<string, string | number> = {};
    if (req.query.idFunnel) extra.idFunnel = String(req.query.idFunnel);
    if (req.query.idGoal) extra.idGoal = String(req.query.idGoal);

    const data = await matomo.call<unknown>(
      'Funnels.getFunnelFlow',
      { idSite: param(req.params.siteId), ...queryParams(req), ...extra },
      req.user!.matomoToken
    );
    res.json({ data, timestamp: new Date().toISOString() });
  } catch (err) { handleError(err, res, 'fetch funnel flow'); }
});

funnelsRouter.get('/:siteId/flow-table', cacheMiddleware(15), async (req, res) => {
  try {
    const extra: Record<string, string | number> = {};
    if (req.query.idFunnel) extra.idFunnel = String(req.query.idFunnel);
    if (req.query.idGoal) extra.idGoal = String(req.query.idGoal);

    const data = await matomo.call<unknown>(
      'Funnels.getFunnelFlowTable',
      { idSite: param(req.params.siteId), ...queryParams(req), ...extra },
      req.user!.matomoToken
    );
    res.json({ data, timestamp: new Date().toISOString() });
  } catch (err) { handleError(err, res, 'fetch funnel flow table'); }
});

funnelsRouter.get('/:siteId/entries/:funnelId', cacheMiddleware(15), async (req, res) => {
  try {
    const extra: Record<string, string | number> = {};
    if (req.query.step) extra.step = String(req.query.step);

    const data = await matomo.call<unknown>(
      'Funnels.getFunnelEntries',
      { idSite: param(req.params.siteId), idFunnel: param(req.params.funnelId), ...queryParams(req), ...extra },
      req.user!.matomoToken
    );
    res.json({ data, timestamp: new Date().toISOString() });
  } catch (err) { handleError(err, res, 'fetch funnel entries'); }
});

funnelsRouter.get('/:siteId/exits/:funnelId', cacheMiddleware(15), async (req, res) => {
  try {
    const extra: Record<string, string | number> = {};
    if (req.query.step) extra.step = String(req.query.step);

    const data = await matomo.call<unknown>(
      'Funnels.getFunnelExits',
      { idSite: param(req.params.siteId), idFunnel: param(req.params.funnelId), ...queryParams(req), ...extra },
      req.user!.matomoToken
    );
    res.json({ data, timestamp: new Date().toISOString() });
  } catch (err) { handleError(err, res, 'fetch funnel exits'); }
});

// ─── Create / Update / Delete ───────────────────────────────

funnelsRouter.post('/:siteId/goal', async (req, res) => {
  try {
    const { idGoal, isActivated, steps } = req.body;
    if (idGoal === undefined || !steps) {
      res.status(400).json({ error: 'idGoal and steps are required' }); return;
    }
    const params: Record<string, string | number> = {
      idSite: param(req.params.siteId),
      idGoal: String(idGoal),
      isActivated: isActivated ? '1' : '0',
      steps: JSON.stringify(steps),
    };
    await matomo.call<{ result: string }>('Funnels.setGoalFunnel', params, req.user!.matomoToken);
    const created = await matomo.call<MatomoFunnel>(
      'Funnels.getGoalFunnel',
      { idSite: param(req.params.siteId), idGoal: String(idGoal) },
      req.user!.matomoToken
    );
    res.status(201).json({ data: mapFunnel(created) });
  } catch (err) { handleError(err, res, 'create goal funnel'); }
});

funnelsRouter.post('/:siteId/standalone', async (req, res) => {
  try {
    const { funnelName, steps, idFunnel } = req.body;
    if (!funnelName || !steps) {
      res.status(400).json({ error: 'funnelName and steps are required' }); return;
    }
    const params: Record<string, string | number> = {
      idSite: param(req.params.siteId),
      idFunnel: idFunnel ? String(idFunnel) : '0',
      funnelName,
      steps: JSON.stringify(steps),
    };
    await matomo.call<{ result: string }>('Funnels.saveNonGoalFunnel', params, req.user!.matomoToken);

    const all = await matomo.call<MatomoFunnel[]>(
      'Funnels.getAllActivatedFunnelsForSite',
      { idSite: param(req.params.siteId) },
      req.user!.matomoToken
    );
    const arr: MatomoFunnel[] = Array.isArray(all) ? all : Object.values(all as Record<string, MatomoFunnel>);
    const match = arr.find((f) => (f.funnel_name || f.name) === funnelName);
    res.status(201).json({ data: match ? mapFunnel(match) : { name: funnelName } });
  } catch (err) { handleError(err, res, 'save standalone funnel'); }
});

funnelsRouter.put('/:siteId/goal/:goalId', async (req, res) => {
  try {
    const { isActivated, steps } = req.body;
    const params: Record<string, string | number> = {
      idSite: param(req.params.siteId),
      idGoal: param(req.params.goalId),
    };
    if (isActivated !== undefined) params.isActivated = isActivated ? '1' : '0';
    if (steps) params.steps = JSON.stringify(steps);

    await matomo.call<{ result: string }>('Funnels.setGoalFunnel', params, req.user!.matomoToken);
    const updated = await matomo.call<MatomoFunnel>(
      'Funnels.getGoalFunnel',
      { idSite: param(req.params.siteId), idGoal: param(req.params.goalId) },
      req.user!.matomoToken
    );
    res.json({ data: mapFunnel(updated) });
  } catch (err) { handleError(err, res, 'update goal funnel'); }
});

funnelsRouter.put('/:siteId/standalone/:funnelId', async (req, res) => {
  try {
    const { funnelName, steps } = req.body;
    if (!funnelName || !steps) {
      res.status(400).json({ error: 'funnelName and steps are required' }); return;
    }
    const params: Record<string, string | number> = {
      idSite: param(req.params.siteId),
      idFunnel: param(req.params.funnelId),
      funnelName,
      steps: JSON.stringify(steps),
    };
    await matomo.call<{ result: string }>('Funnels.saveNonGoalFunnel', params, req.user!.matomoToken);
    const updated = await matomo.call<MatomoFunnel>(
      'Funnels.getFunnel',
      { idSite: param(req.params.siteId), idFunnel: param(req.params.funnelId) },
      req.user!.matomoToken
    );
    res.json({ data: mapFunnel(updated) });
  } catch (err) { handleError(err, res, 'update standalone funnel'); }
});

funnelsRouter.delete('/:siteId/goal/:goalId', async (req, res) => {
  try {
    await matomo.call<{ result: string }>(
      'Funnels.deleteGoalFunnel',
      { idSite: param(req.params.siteId), idGoal: param(req.params.goalId) },
      req.user!.matomoToken
    );
    res.json({ data: { deleted: true } });
  } catch (err) { handleError(err, res, 'delete goal funnel'); }
});

funnelsRouter.delete('/:siteId/standalone/:funnelId', async (req, res) => {
  try {
    await matomo.call<{ result: string }>(
      'Funnels.deleteNonGoalFunnel',
      { idSite: param(req.params.siteId), idFunnel: param(req.params.funnelId) },
      req.user!.matomoToken
    );
    res.json({ data: { deleted: true } });
  } catch (err) { handleError(err, res, 'delete standalone funnel'); }
});

// ─── Reference data ─────────────────────────────────────────

funnelsRouter.get('/:siteId/pattern-matches', cacheMiddleware(300), async (req, res) => {
  try {
    const data = await matomo.call<unknown>(
      'Funnels.getAvailablePatternMatches',
      {},
      req.user!.matomoToken
    );
    res.json({ data });
  } catch (err) { handleError(err, res, 'fetch pattern matches'); }
});
