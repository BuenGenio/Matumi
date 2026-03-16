import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { matomo, MatomoApiError } from '../services/matomo.service.js';
import type { MatomoLiveCounter, MatomoVisitorDetail } from '../types/matomo.types.js';
import type { LiveCounters, VisitorSummary } from '../types/api.types.js';

export const liveRouter = Router();
liveRouter.use(authMiddleware);

function param(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] : value ?? '';
}

liveRouter.get('/:siteId/counters', async (req, res) => {
  try {
    const lastMinutes = Number(req.query.lastMinutes) || 30;

    const data = await matomo.call<MatomoLiveCounter[]>(
      'Live.getCounters',
      { idSite: param(req.params.siteId), lastMinutes },
      req.user!.matomoToken
    );

    const counters = Array.isArray(data) && data.length > 0 ? data[0] : null;

    const result: LiveCounters = {
      visits: counters?.visits ?? 0,
      actions: counters?.actions ?? 0,
      visitors: counters?.visitors ?? 0,
      conversions: counters?.visitsConverted ?? 0,
    };

    res.json({ data: result, timestamp: new Date().toISOString() });
  } catch (err) {
    if (err instanceof MatomoApiError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    console.error('[Live Counters Error]', err);
    res.status(500).json({ error: 'Failed to fetch live counters' });
  }
});

liveRouter.get('/:siteId/visitors', async (req, res) => {
  try {
    const count = Number(req.query.count) || 20;

    const data = await matomo.call<MatomoVisitorDetail[]>(
      'Live.getLastVisitsDetails',
      { idSite: param(req.params.siteId), filter_limit: count },
      req.user!.matomoToken
    );

    const visitors: VisitorSummary[] = (Array.isArray(data) ? data : []).map((v) => ({
      id: v.idVisit ?? '',
      visitorId: v.visitorId ?? '',
      ip: v.visitIp ?? '',
      country: v.country ?? '',
      countryCode: v.countryCode ?? '',
      city: v.city ?? '',
      browser: v.browserName ?? v.browser ?? '',
      os: v.operatingSystemName ?? v.operatingSystem ?? '',
      device: v.deviceType ?? '',
      referrerType: v.referrerTypeName ?? v.referrerType ?? '',
      referrerName: v.referrerName ?? '',
      totalActions: v.totalActions ?? 0,
      totalPageViews: v.totalPageViews ?? 0,
      visitDuration: v.visitDurationPretty ?? v.visitDuration ?? '0s',
      lastActionTime: v.lastActionDateTime ?? '',
      userId: v.userId ?? null,
    }));

    res.json({ data: visitors, timestamp: new Date().toISOString() });
  } catch (err) {
    if (err instanceof MatomoApiError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    console.error('[Live Visitors Error]', err);
    res.status(500).json({ error: 'Failed to fetch live visitors' });
  }
});
