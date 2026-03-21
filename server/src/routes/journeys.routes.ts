import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { cacheMiddleware } from '../middleware/cache.js';
import { matomo, MatomoApiError } from '../services/matomo.service.js';
import type {
  JourneyTransitionItem,
  JourneyTransitions,
  VisitorJourneyProfile,
  JourneyVisit,
  JourneyAction,
} from '../types/api.types.js';
import type {
  MatomoTransitionsReport,
  MatomoTransitionRow,
  MatomoVisitorDetail,
  MatomoVisitorProfile,
  MatomoActionDetail,
} from '../types/matomo.types.js';

export const journeysRouter = Router();
journeysRouter.use(authMiddleware);

function param(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] : value ?? '';
}

function analyticsQueryParams(req: { query: Record<string, unknown> }) {
  return {
    period: String(req.query.period || 'day'),
    date: String(req.query.date || 'last30'),
    ...(req.query.segment ? { segment: String(req.query.segment) } : {}),
  };
}

function normalizeTransitionRows(value: unknown): JourneyTransitionItem[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map((row) => normalizeTransitionRow(row as MatomoTransitionRow));
}

function normalizeTransitionRow(row: MatomoTransitionRow): JourneyTransitionItem {
  return {
    label: row.label ?? row.pageTitle ?? row.url ?? 'Unknown',
    url: row.url ?? null,
    referrers: Number(row.referrals ?? row.nb_actions ?? 0),
  };
}

function totalReferrers(rows: JourneyTransitionItem[]): number {
  return rows.reduce((sum, row) => sum + row.referrers, 0);
}

function normalizeAction(action: MatomoActionDetail): JourneyAction {
  return {
    type: action.type ?? 'action',
    title: action.pageTitle ?? action.title ?? action.url ?? 'Untitled action',
    subtitle: action.subtitle ?? action.timeSpentPretty ?? '',
    url: action.url ?? '',
    timeSpent: action.timeSpentPretty ?? action.timeSpent ?? '0s',
    timestamp: action.timestamp ?? 0,
  };
}

function normalizeVisit(visit: MatomoVisitorDetail): JourneyVisit {
  return {
    id: visit.idVisit ?? '',
    lastActionTime: visit.lastActionDateTime ?? '',
    visitDuration: visit.visitDurationPretty ?? visit.totalVisitDurationPretty ?? '0s',
    totalActions: visit.totalActions ?? 0,
    totalPageViews: visit.totalPageViews ?? 0,
    country: visit.country ?? '',
    browser: visit.browserName ?? visit.browser ?? '',
    device: visit.deviceType ?? '',
    referrerType: visit.referrerTypeName ?? visit.referrerType ?? '',
    actions: (visit.actionDetails ?? []).map(normalizeAction),
  };
}

journeysRouter.get('/:siteId/transitions', cacheMiddleware(15), async (req, res) => {
  try {
    const pageUrl = String(req.query.pageUrl || '').trim();

    if (!pageUrl) {
      res.status(400).json({ error: 'pageUrl is required' });
      return;
    }

    const data = await matomo.call<MatomoTransitionsReport>(
      'Transitions.getTransitionsForPageUrl',
      {
        idSite: param(req.params.siteId),
        pageUrl,
        ...analyticsQueryParams(req),
      },
      req.user!.matomoToken
    );

    const previousPages = normalizeTransitionRows(data.previousPages);
    const previousSiteSearches = normalizeTransitionRows(data.previousSiteSearches);
    const followingPages = normalizeTransitionRows(data.followingPages);
    const followingSiteSearches = normalizeTransitionRows(data.followingSiteSearches);
    const outlinks = normalizeTransitionRows(data.outlinks);
    const downloads = normalizeTransitionRows(data.downloads);

    const transitions: JourneyTransitions = {
      page: {
        mode: 'url',
        value: pageUrl,
      },
      dateLabel: data.date ?? '',
      metrics: {
        pageviews: data.pageMetrics?.pageviews ?? 0,
        exits: data.pageMetrics?.exits ?? 0,
        loops: data.pageMetrics?.loops ?? 0,
        entriesFromPreviousPages: totalReferrers(previousPages),
        entriesFromSearch: totalReferrers(previousSiteSearches),
        transitionsToFollowingPages: totalReferrers(followingPages),
        transitionsToSearch: totalReferrers(followingSiteSearches),
        outlinks: totalReferrers(outlinks),
        downloads: totalReferrers(downloads),
      },
      previousPages,
      previousSiteSearches,
      followingPages,
      followingSiteSearches,
      outlinks,
      downloads,
    };

    res.json({ data: transitions, timestamp: new Date().toISOString() });
  } catch (err) {
    handleError(err, res, 'journey transitions');
  }
});

journeysRouter.get('/:siteId/transitions/by-title', cacheMiddleware(15), async (req, res) => {
  try {
    const pageTitle = String(req.query.pageTitle || '').trim();

    if (!pageTitle) {
      res.status(400).json({ error: 'pageTitle is required' });
      return;
    }

    const data = await matomo.call<MatomoTransitionsReport>(
      'Transitions.getTransitionsForPageTitle',
      {
        idSite: param(req.params.siteId),
        pageTitle,
        ...analyticsQueryParams(req),
      },
      req.user!.matomoToken
    );

    const previousPages = normalizeTransitionRows(data.previousPages);
    const previousSiteSearches = normalizeTransitionRows(data.previousSiteSearches);
    const followingPages = normalizeTransitionRows(data.followingPages);
    const followingSiteSearches = normalizeTransitionRows(data.followingSiteSearches);
    const outlinks = normalizeTransitionRows(data.outlinks);
    const downloads = normalizeTransitionRows(data.downloads);

    const transitions: JourneyTransitions = {
      page: {
        mode: 'title',
        value: pageTitle,
      },
      dateLabel: data.date ?? '',
      metrics: {
        pageviews: data.pageMetrics?.pageviews ?? 0,
        exits: data.pageMetrics?.exits ?? 0,
        loops: data.pageMetrics?.loops ?? 0,
        entriesFromPreviousPages: totalReferrers(previousPages),
        entriesFromSearch: totalReferrers(previousSiteSearches),
        transitionsToFollowingPages: totalReferrers(followingPages),
        transitionsToSearch: totalReferrers(followingSiteSearches),
        outlinks: totalReferrers(outlinks),
        downloads: totalReferrers(downloads),
      },
      previousPages,
      previousSiteSearches,
      followingPages,
      followingSiteSearches,
      outlinks,
      downloads,
    };

    res.json({ data: transitions, timestamp: new Date().toISOString() });
  } catch (err) {
    handleError(err, res, 'journey transitions by title');
  }
});

journeysRouter.get('/:siteId/visitors', async (req, res) => {
  try {
    const count = Number(req.query.count) || 20;

    const data = await matomo.call<MatomoVisitorDetail[]>(
      'Live.getLastVisitsDetails',
      { idSite: param(req.params.siteId), filter_limit: count },
      req.user!.matomoToken
    );

    const visitors = (Array.isArray(data) ? data : []).map((visit) => ({
      id: visit.idVisit ?? '',
      visitorId: visit.visitorId ?? '',
      ip: visit.visitIp ?? '',
      country: visit.country ?? '',
      countryCode: visit.countryCode ?? '',
      city: visit.city ?? '',
      browser: visit.browserName ?? visit.browser ?? '',
      os: visit.operatingSystemName ?? visit.operatingSystem ?? '',
      device: visit.deviceType ?? '',
      referrerType: visit.referrerTypeName ?? visit.referrerType ?? '',
      referrerName: visit.referrerName ?? '',
      totalActions: visit.totalActions ?? 0,
      totalPageViews: visit.totalPageViews ?? 0,
      visitDuration: visit.visitDurationPretty ?? visit.visitDuration ?? '0s',
      lastActionTime: visit.lastActionDateTime ?? '',
      userId: visit.userId ?? null,
    }));

    res.json({ data: visitors, timestamp: new Date().toISOString() });
  } catch (err) {
    handleError(err, res, 'journey visitors');
  }
});

journeysRouter.get('/:siteId/visitors/:visitorId', async (req, res) => {
  try {
    const data = await matomo.call<MatomoVisitorProfile>(
      'Live.getVisitorProfile',
      {
        idSite: param(req.params.siteId),
        visitorId: param(req.params.visitorId),
        limitVisits: Number(req.query.limitVisits) || 10,
      },
      req.user!.matomoToken
    );

    const visits = (Array.isArray(data.lastVisits) ? data.lastVisits : []).map(normalizeVisit);

    const profile: VisitorJourneyProfile = {
      visitorId: data.visitorId ?? param(req.params.visitorId),
      hasMoreVisits: Boolean(data.hasMoreVisits),
      previousVisitorId: typeof data.previousVisitorId === 'string' ? data.previousVisitorId : null,
      nextVisitorId: typeof data.nextVisitorId === 'string' ? data.nextVisitorId : null,
      visits,
    };

    res.json({ data: profile, timestamp: new Date().toISOString() });
  } catch (err) {
    handleError(err, res, 'visitor journey profile');
  }
});

function handleError(err: unknown, res: { status: (code: number) => { json: (body: unknown) => void } }, context: string) {
  if (err instanceof MatomoApiError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  console.error(`[Journeys ${context} Error]`, err);
  res.status(500).json({ error: `Failed to fetch ${context}` });
}
