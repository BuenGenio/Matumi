import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { cacheMiddleware } from '../middleware/cache.js';
import { matomo, MatomoApiError } from '../services/matomo.service.js';
import type {
  MatomoVisitsSummary,
  MatomoPageUrl,
  MatomoReferrerType,
  MatomoCountry,
  MatomoDevice,
  MatomoBrowser,
  MatomoLanguage,
} from '../types/matomo.types.js';
import type {
  AnalyticsSummary,
  PageData,
  ReferrerData,
  CountryData,
  DeviceData,
  BrowserData,
  LanguageData,
} from '../types/api.types.js';

export const analyticsRouter = Router();
analyticsRouter.use(authMiddleware);

function param(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] : value ?? '';
}

function queryParams(req: { query: Record<string, unknown> }) {
  return {
    period: String(req.query.period || 'day'),
    date: String(req.query.date || 'today'),
    ...(req.query.segment ? { segment: String(req.query.segment) } : {}),
  };
}

analyticsRouter.get('/:siteId/summary', cacheMiddleware(300), async (req, res) => {
  try {
    const data = await matomo.call<MatomoVisitsSummary>(
      'VisitsSummary.get',
      { idSite: param(req.params.siteId), ...queryParams(req) },
      req.user!.matomoToken
    );

    const summary: AnalyticsSummary = {
      visitors: data.nb_visits ?? 0,
      uniqueVisitors: data.nb_uniq_visitors ?? 0,
      pageviews: data.nb_actions ?? 0,
      bounceRate: data.bounce_rate ?? '0%',
      avgVisitDuration: data.avg_time_on_site ?? 0,
      avgActionsPerVisit: data.nb_actions_per_visit ?? 0,
      conversions: data.nb_visits_converted ?? 0,
    };

    res.json({ data: summary, timestamp: new Date().toISOString() });
  } catch (err) {
    handleError(err, res, 'summary');
  }
});

analyticsRouter.get('/:siteId/summary/series', cacheMiddleware(300), async (req, res) => {
  try {
    const period = String(req.query.period || 'day');
    const date = String(req.query.date || 'last30');
    const segment = req.query.segment ? String(req.query.segment) : undefined;

    const data = await matomo.call<Record<string, MatomoVisitsSummary>>(
      'VisitsSummary.get',
      {
        idSite: param(req.params.siteId),
        period,
        date,
        ...(segment ? { segment } : {}),
      },
      req.user!.matomoToken
    );

    const series = Object.entries(data).map(([dateKey, val]) => ({
      date: dateKey,
      visitors: val?.nb_visits ?? 0,
      uniqueVisitors: val?.nb_uniq_visitors ?? 0,
      pageviews: val?.nb_actions ?? 0,
      bounceRate: val?.bounce_rate ?? '0%',
      avgVisitDuration: val?.avg_time_on_site ?? 0,
    }));

    res.json({ data: series, timestamp: new Date().toISOString() });
  } catch (err) {
    handleError(err, res, 'summary series');
  }
});

analyticsRouter.get('/:siteId/pages', cacheMiddleware(60), async (req, res) => {
  try {
    const data = await matomo.call<MatomoPageUrl[]>(
      'Actions.getPageUrls',
      {
        idSite: param(req.params.siteId),
        ...queryParams(req),
        flat: 1,
        filter_limit: Number(req.query.limit) || 20,
      },
      req.user!.matomoToken
    );

    const pages: PageData[] = (Array.isArray(data) ? data : []).map((p) => ({
      path: p.label ?? '',
      title: p.label ?? '',
      visits: p.nb_visits ?? 0,
      hits: p.nb_hits ?? 0,
      bounceRate: p.bounce_rate ?? '0%',
      avgTimeOnPage: p.avg_time_on_page ?? '0s',
      uniqueVisitors: p.nb_uniq_visitors ?? 0,
    }));

    res.json({ data: pages, timestamp: new Date().toISOString() });
  } catch (err) {
    handleError(err, res, 'pages');
  }
});

analyticsRouter.get('/:siteId/referrers', cacheMiddleware(60), async (req, res) => {
  try {
    const data = await matomo.call<MatomoReferrerType[]>(
      'Referrers.getReferrerType',
      { idSite: param(req.params.siteId), ...queryParams(req) },
      req.user!.matomoToken
    );

    const referrers: ReferrerData[] = (Array.isArray(data) ? data : []).map((r) => ({
      source: r.label ?? 'Unknown',
      visits: r.nb_visits ?? 0,
      actions: r.nb_actions ?? 0,
    }));

    res.json({ data: referrers, timestamp: new Date().toISOString() });
  } catch (err) {
    handleError(err, res, 'referrers');
  }
});

analyticsRouter.get('/:siteId/countries', cacheMiddleware(60), async (req, res) => {
  try {
    const data = await matomo.call<MatomoCountry[]>(
      'UserCountry.getCountry',
      { idSite: param(req.params.siteId), ...queryParams(req) },
      req.user!.matomoToken
    );

    const countries: CountryData[] = (Array.isArray(data) ? data : []).map((c) => ({
      country: c.label ?? 'Unknown',
      code: c.code ?? '',
      visits: c.nb_visits ?? 0,
      uniqueVisitors: c.nb_uniq_visitors ?? 0,
    }));

    res.json({ data: countries, timestamp: new Date().toISOString() });
  } catch (err) {
    handleError(err, res, 'countries');
  }
});

analyticsRouter.get('/:siteId/devices', cacheMiddleware(60), async (req, res) => {
  try {
    const data = await matomo.call<MatomoDevice[]>(
      'DevicesDetection.getType',
      { idSite: param(req.params.siteId), ...queryParams(req) },
      req.user!.matomoToken
    );

    const totalVisits = (Array.isArray(data) ? data : []).reduce((sum, d) => sum + (d.nb_visits ?? 0), 0);

    const devices: DeviceData[] = (Array.isArray(data) ? data : []).map((d) => ({
      type: d.label ?? 'Unknown',
      visits: d.nb_visits ?? 0,
      percentage: totalVisits > 0 ? Math.round(((d.nb_visits ?? 0) / totalVisits) * 100) : 0,
    }));

    res.json({ data: devices, timestamp: new Date().toISOString() });
  } catch (err) {
    handleError(err, res, 'devices');
  }
});

analyticsRouter.get('/:siteId/browsers', cacheMiddleware(60), async (req, res) => {
  try {
    const data = await matomo.call<MatomoBrowser[]>(
      'DevicesDetection.getBrowsers',
      { idSite: param(req.params.siteId), ...queryParams(req), filter_limit: 10 },
      req.user!.matomoToken
    );

    const browsers: BrowserData[] = (Array.isArray(data) ? data : []).map((b) => ({
      name: b.label ?? 'Unknown',
      visits: b.nb_visits ?? 0,
    }));

    res.json({ data: browsers, timestamp: new Date().toISOString() });
  } catch (err) {
    handleError(err, res, 'browsers');
  }
});

analyticsRouter.get('/:siteId/languages', cacheMiddleware(60), async (req, res) => {
  try {
    const data = await matomo.call<MatomoLanguage[]>(
      'UserLanguage.getLanguage',
      { idSite: param(req.params.siteId), ...queryParams(req), filter_limit: 10 },
      req.user!.matomoToken
    );

    const languages: LanguageData[] = (Array.isArray(data) ? data : []).map((l) => ({
      language: l.label ?? 'Unknown',
      visits: l.nb_visits ?? 0,
    }));

    res.json({ data: languages, timestamp: new Date().toISOString() });
  } catch (err) {
    handleError(err, res, 'languages');
  }
});

function handleError(err: unknown, res: { status: (code: number) => { json: (body: unknown) => void } }, context: string) {
  if (err instanceof MatomoApiError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }
  console.error(`[Analytics ${context} Error]`, err);
  res.status(500).json({ error: `Failed to fetch ${context}` });
}
