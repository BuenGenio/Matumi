import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { cacheMiddleware } from '../middleware/cache.js';
import { matomo, MatomoApiError } from '../services/matomo.service.js';

export const heatmapsRouter = Router();
heatmapsRouter.use(authMiddleware);

interface MatomoHeatmap {
  idsitehsr: string;
  idsite: string;
  name: string;
  match_page_rules: string | unknown[];
  sample_limit: string;
  sample_rate: string;
  excluded_elements: string;
  screenshot_url: string;
  breakpoint_mobile: string;
  breakpoint_tablet: string;
  date_created: string;
  status: string;
  created_date: string;
  updated_date?: string;
  page_treemirror?: string;
  capture_dom_manually?: string;
}

interface MatomoSessionRecording {
  idsitehsr: string;
  idsite: string;
  name: string;
  match_page_rules: string | unknown[];
  sample_limit: string;
  sample_rate: string;
  min_session_time: string;
  requires_activity: string;
  capture_keystrokes: string;
  date_created: string;
  status: string;
  created_date: string;
  updated_date?: string;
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

function parsePageRules(raw: string | unknown[]): unknown[] {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string' && raw.length > 0) {
    try { return JSON.parse(raw); } catch { return []; }
  }
  return [];
}

function mapHeatmap(h: MatomoHeatmap) {
  return {
    id: parseInt(h.idsitehsr, 10),
    siteId: parseInt(h.idsite, 10),
    name: h.name,
    matchPageRules: parsePageRules(h.match_page_rules),
    sampleLimit: parseInt(h.sample_limit, 10) || 1000,
    sampleRate: parseFloat(h.sample_rate) || 5,
    excludedElements: h.excluded_elements || '',
    screenshotUrl: h.screenshot_url || '',
    breakpointMobile: parseInt(h.breakpoint_mobile, 10) || 0,
    breakpointTablet: parseInt(h.breakpoint_tablet, 10) || 0,
    status: h.status,
    dateCreated: h.date_created || h.created_date,
  };
}

function mapRecording(r: MatomoSessionRecording) {
  return {
    id: parseInt(r.idsitehsr, 10),
    siteId: parseInt(r.idsite, 10),
    name: r.name,
    matchPageRules: parsePageRules(r.match_page_rules),
    sampleLimit: parseInt(r.sample_limit, 10) || 1000,
    sampleRate: parseFloat(r.sample_rate) || 10,
    minSessionTime: parseInt(r.min_session_time, 10) || 0,
    requiresActivity: r.requires_activity === '1',
    captureKeystrokes: r.capture_keystrokes === '1',
    status: r.status,
    dateCreated: r.date_created || r.created_date,
  };
}

function handleError(err: unknown, res: any, ctx: string) {
  if (err instanceof MatomoApiError) { res.status(err.statusCode).json({ error: err.message }); return; }
  console.error(`[Heatmaps ${ctx} Error]`, err);
  res.status(500).json({ error: `Failed to ${ctx}` });
}

// ─── Heatmaps ───────────────────────────────────────────────

heatmapsRouter.get('/:siteId', cacheMiddleware(30), async (req, res) => {
  try {
    const raw = await matomo.call<MatomoHeatmap[]>(
      'HeatmapSessionRecording.getHeatmaps',
      { idSite: param(req.params.siteId), includePageTreeMirror: 0 },
      req.user!.matomoToken
    );
    const arr: MatomoHeatmap[] = Array.isArray(raw) ? raw : Object.values(raw as Record<string, MatomoHeatmap>);
    res.json({ data: arr.map(mapHeatmap) });
  } catch (err) { handleError(err, res, 'fetch heatmaps'); }
});

heatmapsRouter.get('/:siteId/heatmap/:hsrId', cacheMiddleware(30), async (req, res) => {
  try {
    const data = await matomo.call<MatomoHeatmap>(
      'HeatmapSessionRecording.getHeatmap',
      { idSite: param(req.params.siteId), idSiteHsr: param(req.params.hsrId) },
      req.user!.matomoToken
    );
    res.json({ data: mapHeatmap(data) });
  } catch (err) { handleError(err, res, 'fetch heatmap'); }
});

heatmapsRouter.post('/:siteId', async (req, res) => {
  try {
    const { name, matchPageRules, sampleLimit, sampleRate, excludedElements, screenshotUrl, breakpointMobile, breakpointTablet } = req.body;
    if (!name || !matchPageRules) {
      res.status(400).json({ error: 'name and matchPageRules are required' }); return;
    }
    const params: Record<string, string | number> = {
      idSite: param(req.params.siteId),
      name,
      matchPageRules: JSON.stringify(matchPageRules),
    };
    if (sampleLimit !== undefined) params.sampleLimit = String(sampleLimit);
    if (sampleRate !== undefined) params.sampleRate = String(sampleRate);
    if (excludedElements) params.excludedElements = excludedElements;
    if (screenshotUrl) params.screenshotUrl = screenshotUrl;
    if (breakpointMobile !== undefined) params.breakpointMobile = String(breakpointMobile);
    if (breakpointTablet !== undefined) params.breakpointTablet = String(breakpointTablet);

    const idSiteHsr = await matomo.call<number>('HeatmapSessionRecording.addHeatmap', params, req.user!.matomoToken);
    const created = await matomo.call<MatomoHeatmap>(
      'HeatmapSessionRecording.getHeatmap',
      { idSite: param(req.params.siteId), idSiteHsr: String(idSiteHsr) },
      req.user!.matomoToken
    );
    res.status(201).json({ data: mapHeatmap(created) });
  } catch (err) { handleError(err, res, 'create heatmap'); }
});

heatmapsRouter.put('/:siteId/heatmap/:hsrId', async (req, res) => {
  try {
    const { name, matchPageRules, sampleLimit, sampleRate, excludedElements, screenshotUrl, breakpointMobile, breakpointTablet } = req.body;
    const params: Record<string, string | number> = {
      idSite: param(req.params.siteId),
      idSiteHsr: param(req.params.hsrId),
    };
    if (name !== undefined) params.name = name;
    if (matchPageRules !== undefined) params.matchPageRules = JSON.stringify(matchPageRules);
    if (sampleLimit !== undefined) params.sampleLimit = String(sampleLimit);
    if (sampleRate !== undefined) params.sampleRate = String(sampleRate);
    if (excludedElements !== undefined) params.excludedElements = excludedElements;
    if (screenshotUrl !== undefined) params.screenshotUrl = screenshotUrl;
    if (breakpointMobile !== undefined) params.breakpointMobile = String(breakpointMobile);
    if (breakpointTablet !== undefined) params.breakpointTablet = String(breakpointTablet);

    await matomo.call<{ result: string }>('HeatmapSessionRecording.updateHeatmap', params, req.user!.matomoToken);
    const updated = await matomo.call<MatomoHeatmap>(
      'HeatmapSessionRecording.getHeatmap',
      { idSite: param(req.params.siteId), idSiteHsr: param(req.params.hsrId) },
      req.user!.matomoToken
    );
    res.json({ data: mapHeatmap(updated) });
  } catch (err) { handleError(err, res, 'update heatmap'); }
});

heatmapsRouter.delete('/:siteId/heatmap/:hsrId', async (req, res) => {
  try {
    await matomo.call<{ result: string }>(
      'HeatmapSessionRecording.deleteHeatmap',
      { idSite: param(req.params.siteId), idSiteHsr: param(req.params.hsrId) },
      req.user!.matomoToken
    );
    res.json({ data: { deleted: true } });
  } catch (err) { handleError(err, res, 'delete heatmap'); }
});

heatmapsRouter.post('/:siteId/heatmap/:hsrId/pause', async (req, res) => {
  try {
    await matomo.call<{ result: string }>(
      'HeatmapSessionRecording.pauseHeatmap',
      { idSite: param(req.params.siteId), idSiteHsr: param(req.params.hsrId) },
      req.user!.matomoToken
    );
    res.json({ data: { status: 'paused' } });
  } catch (err) { handleError(err, res, 'pause heatmap'); }
});

heatmapsRouter.post('/:siteId/heatmap/:hsrId/resume', async (req, res) => {
  try {
    await matomo.call<{ result: string }>(
      'HeatmapSessionRecording.resumeHeatmap',
      { idSite: param(req.params.siteId), idSiteHsr: param(req.params.hsrId) },
      req.user!.matomoToken
    );
    res.json({ data: { status: 'active' } });
  } catch (err) { handleError(err, res, 'resume heatmap'); }
});

heatmapsRouter.post('/:siteId/heatmap/:hsrId/end', async (req, res) => {
  try {
    await matomo.call<{ result: string }>(
      'HeatmapSessionRecording.endHeatmap',
      { idSite: param(req.params.siteId), idSiteHsr: param(req.params.hsrId) },
      req.user!.matomoToken
    );
    res.json({ data: { status: 'ended' } });
  } catch (err) { handleError(err, res, 'end heatmap'); }
});

heatmapsRouter.get('/:siteId/heatmap/:hsrId/metadata', cacheMiddleware(15), async (req, res) => {
  try {
    const data = await matomo.call<unknown>(
      'HeatmapSessionRecording.getRecordedHeatmapMetadata',
      { idSite: param(req.params.siteId), idSiteHsr: param(req.params.hsrId), ...queryParams(req) },
      req.user!.matomoToken
    );
    res.json({ data, timestamp: new Date().toISOString() });
  } catch (err) { handleError(err, res, 'fetch heatmap metadata'); }
});

heatmapsRouter.get('/:siteId/heatmap/:hsrId/data', cacheMiddleware(15), async (req, res) => {
  try {
    const heatmapType = String(req.query.heatmapType || 'click');
    const deviceType = String(req.query.deviceType || 'desktop');
    const data = await matomo.call<unknown>(
      'HeatmapSessionRecording.getRecordedHeatmap',
      {
        idSite: param(req.params.siteId),
        idSiteHsr: param(req.params.hsrId),
        heatmapType,
        deviceType,
        ...queryParams(req),
      },
      req.user!.matomoToken
    );
    res.json({ data, timestamp: new Date().toISOString() });
  } catch (err) { handleError(err, res, 'fetch heatmap data'); }
});

// ─── Session Recordings ─────────────────────────────────────

heatmapsRouter.get('/:siteId/recordings', cacheMiddleware(30), async (req, res) => {
  try {
    const raw = await matomo.call<MatomoSessionRecording[]>(
      'HeatmapSessionRecording.getSessionRecordings',
      { idSite: param(req.params.siteId) },
      req.user!.matomoToken
    );
    const arr: MatomoSessionRecording[] = Array.isArray(raw) ? raw : Object.values(raw as Record<string, MatomoSessionRecording>);
    res.json({ data: arr.map(mapRecording) });
  } catch (err) { handleError(err, res, 'fetch session recordings'); }
});

heatmapsRouter.get('/:siteId/recording/:hsrId', cacheMiddleware(30), async (req, res) => {
  try {
    const data = await matomo.call<MatomoSessionRecording>(
      'HeatmapSessionRecording.getSessionRecording',
      { idSite: param(req.params.siteId), idSiteHsr: param(req.params.hsrId) },
      req.user!.matomoToken
    );
    res.json({ data: mapRecording(data) });
  } catch (err) { handleError(err, res, 'fetch session recording'); }
});

heatmapsRouter.post('/:siteId/recordings', async (req, res) => {
  try {
    const { name, matchPageRules, sampleLimit, sampleRate, minSessionTime, requiresActivity, captureKeystrokes } = req.body;
    if (!name) {
      res.status(400).json({ error: 'name is required' }); return;
    }
    const params: Record<string, string | number> = {
      idSite: param(req.params.siteId),
      name,
    };
    if (matchPageRules) params.matchPageRules = JSON.stringify(matchPageRules);
    if (sampleLimit !== undefined) params.sampleLimit = String(sampleLimit);
    if (sampleRate !== undefined) params.sampleRate = String(sampleRate);
    if (minSessionTime !== undefined) params.minSessionTime = String(minSessionTime);
    if (requiresActivity !== undefined) params.requiresActivity = requiresActivity ? '1' : '0';
    if (captureKeystrokes !== undefined) params.captureKeystrokes = captureKeystrokes ? '1' : '0';

    const idSiteHsr = await matomo.call<number>('HeatmapSessionRecording.addSessionRecording', params, req.user!.matomoToken);
    const created = await matomo.call<MatomoSessionRecording>(
      'HeatmapSessionRecording.getSessionRecording',
      { idSite: param(req.params.siteId), idSiteHsr: String(idSiteHsr) },
      req.user!.matomoToken
    );
    res.status(201).json({ data: mapRecording(created) });
  } catch (err) { handleError(err, res, 'create session recording'); }
});

heatmapsRouter.put('/:siteId/recording/:hsrId', async (req, res) => {
  try {
    const { name, matchPageRules, sampleLimit, sampleRate, minSessionTime, requiresActivity, captureKeystrokes } = req.body;
    const params: Record<string, string | number> = {
      idSite: param(req.params.siteId),
      idSiteHsr: param(req.params.hsrId),
    };
    if (name !== undefined) params.name = name;
    if (matchPageRules !== undefined) params.matchPageRules = JSON.stringify(matchPageRules);
    if (sampleLimit !== undefined) params.sampleLimit = String(sampleLimit);
    if (sampleRate !== undefined) params.sampleRate = String(sampleRate);
    if (minSessionTime !== undefined) params.minSessionTime = String(minSessionTime);
    if (requiresActivity !== undefined) params.requiresActivity = requiresActivity ? '1' : '0';
    if (captureKeystrokes !== undefined) params.captureKeystrokes = captureKeystrokes ? '1' : '0';

    await matomo.call<{ result: string }>('HeatmapSessionRecording.updateSessionRecording', params, req.user!.matomoToken);
    const updated = await matomo.call<MatomoSessionRecording>(
      'HeatmapSessionRecording.getSessionRecording',
      { idSite: param(req.params.siteId), idSiteHsr: param(req.params.hsrId) },
      req.user!.matomoToken
    );
    res.json({ data: mapRecording(updated) });
  } catch (err) { handleError(err, res, 'update session recording'); }
});

heatmapsRouter.delete('/:siteId/recording/:hsrId', async (req, res) => {
  try {
    await matomo.call<{ result: string }>(
      'HeatmapSessionRecording.deleteSessionRecording',
      { idSite: param(req.params.siteId), idSiteHsr: param(req.params.hsrId) },
      req.user!.matomoToken
    );
    res.json({ data: { deleted: true } });
  } catch (err) { handleError(err, res, 'delete session recording'); }
});

heatmapsRouter.post('/:siteId/recording/:hsrId/pause', async (req, res) => {
  try {
    await matomo.call<{ result: string }>(
      'HeatmapSessionRecording.pauseSessionRecording',
      { idSite: param(req.params.siteId), idSiteHsr: param(req.params.hsrId) },
      req.user!.matomoToken
    );
    res.json({ data: { status: 'paused' } });
  } catch (err) { handleError(err, res, 'pause session recording'); }
});

heatmapsRouter.post('/:siteId/recording/:hsrId/resume', async (req, res) => {
  try {
    await matomo.call<{ result: string }>(
      'HeatmapSessionRecording.resumeSessionRecording',
      { idSite: param(req.params.siteId), idSiteHsr: param(req.params.hsrId) },
      req.user!.matomoToken
    );
    res.json({ data: { status: 'active' } });
  } catch (err) { handleError(err, res, 'resume session recording'); }
});

heatmapsRouter.post('/:siteId/recording/:hsrId/end', async (req, res) => {
  try {
    await matomo.call<{ result: string }>(
      'HeatmapSessionRecording.endSessionRecording',
      { idSite: param(req.params.siteId), idSiteHsr: param(req.params.hsrId) },
      req.user!.matomoToken
    );
    res.json({ data: { status: 'ended' } });
  } catch (err) { handleError(err, res, 'end session recording'); }
});

heatmapsRouter.get('/:siteId/recording/:hsrId/sessions', cacheMiddleware(15), async (req, res) => {
  try {
    const data = await matomo.call<unknown>(
      'HeatmapSessionRecording.getRecordedSessions',
      { idSite: param(req.params.siteId), idSiteHsr: param(req.params.hsrId), ...queryParams(req) },
      req.user!.matomoToken
    );
    res.json({ data, timestamp: new Date().toISOString() });
  } catch (err) { handleError(err, res, 'fetch recorded sessions'); }
});

heatmapsRouter.get('/:siteId/recording/:hsrId/session/:logHsrId', cacheMiddleware(15), async (req, res) => {
  try {
    const data = await matomo.call<unknown>(
      'HeatmapSessionRecording.getRecordedSession',
      { idSite: param(req.params.siteId), idSiteHsr: param(req.params.hsrId), idLogHsr: param(req.params.logHsrId) },
      req.user!.matomoToken
    );
    res.json({ data, timestamp: new Date().toISOString() });
  } catch (err) { handleError(err, res, 'fetch recorded session'); }
});

// ─── Reference data ─────────────────────────────────────────

heatmapsRouter.get('/:siteId/statuses', cacheMiddleware(300), async (req, res) => {
  try {
    const data = await matomo.call<unknown>(
      'HeatmapSessionRecording.getAvailableStatuses',
      {},
      req.user!.matomoToken
    );
    res.json({ data });
  } catch (err) { handleError(err, res, 'fetch statuses'); }
});

heatmapsRouter.get('/:siteId/page-rules', cacheMiddleware(300), async (req, res) => {
  try {
    const data = await matomo.call<unknown>(
      'HeatmapSessionRecording.getAvailableTargetPageRules',
      {},
      req.user!.matomoToken
    );
    res.json({ data });
  } catch (err) { handleError(err, res, 'fetch page rules'); }
});

heatmapsRouter.get('/:siteId/device-types', cacheMiddleware(300), async (req, res) => {
  try {
    const data = await matomo.call<unknown>(
      'HeatmapSessionRecording.getAvailableDeviceTypes',
      {},
      req.user!.matomoToken
    );
    res.json({ data });
  } catch (err) { handleError(err, res, 'fetch device types'); }
});

heatmapsRouter.get('/:siteId/heatmap-types', cacheMiddleware(300), async (req, res) => {
  try {
    const data = await matomo.call<unknown>(
      'HeatmapSessionRecording.getAvailableHeatmapTypes',
      {},
      req.user!.matomoToken
    );
    res.json({ data });
  } catch (err) { handleError(err, res, 'fetch heatmap types'); }
});
