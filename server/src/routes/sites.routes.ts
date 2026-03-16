import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { matomo, MatomoApiError } from '../services/matomo.service.js';
import { cacheMiddleware } from '../middleware/cache.js';
import type { MatomoSite } from '../types/matomo.types.js';

export const sitesRouter = Router();
sitesRouter.use(authMiddleware);

function param(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] : value ?? '';
}

function mapSite(s: MatomoSite) {
  return {
    id: parseInt(s.idsite, 10),
    name: s.name,
    url: s.main_url,
    created: s.ts_created,
    timezone: s.timezone,
    currency: s.currency,
    type: s.type,
    excludedIps: s.excluded_ips ?? '',
    excludedQueryParameters: s.excluded_parameters ?? '',
    excludedUserAgents: s.excluded_user_agents ?? '',
    siteSearch: s.sitesearch === '1',
    ecommerce: s.ecommerce === '1',
  };
}

function handleError(err: unknown, res: any, fallback: string) {
  if (err instanceof MatomoApiError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }
  console.error(`[Sites Error] ${fallback}`, err);
  res.status(500).json({ error: fallback });
}

/* ── List all sites ──────────────────────────────────── */

sitesRouter.get('/', cacheMiddleware(120), async (req, res) => {
  try {
    const sites = await matomo.call<MatomoSite[]>(
      'SitesManager.getSitesWithAtLeastViewAccess',
      {},
      req.user!.matomoToken
    );
    res.json({ data: sites.map(mapSite) });
  } catch (err) {
    handleError(err, res, 'Failed to fetch sites');
  }
});

/* ── Timezone & currency reference data ──────────────── */

sitesRouter.get('/timezones', cacheMiddleware(3600), async (req, res) => {
  try {
    const data = await matomo.call<Record<string, Record<string, string>>>(
      'SitesManager.getTimezonesList',
      {},
      req.user!.matomoToken
    );
    res.json({ data });
  } catch (err) {
    handleError(err, res, 'Failed to fetch timezones');
  }
});

sitesRouter.get('/currencies', cacheMiddleware(3600), async (req, res) => {
  try {
    const data = await matomo.call<Record<string, string>>(
      'SitesManager.getCurrencyList',
      {},
      req.user!.matomoToken
    );
    res.json({ data });
  } catch (err) {
    handleError(err, res, 'Failed to fetch currencies');
  }
});

/* ── Get one site ────────────────────────────────────── */

sitesRouter.get('/:id', cacheMiddleware(120), async (req, res) => {
  try {
    const site = await matomo.call<MatomoSite>(
      'SitesManager.getSiteFromId',
      { idSite: param(req.params.id) },
      req.user!.matomoToken
    );
    res.json({ data: mapSite(site) });
  } catch (err) {
    handleError(err, res, 'Failed to fetch site');
  }
});

/* ── Get tracking code ──────────────────────────────── */

sitesRouter.get('/:id/tracking-code', async (req, res) => {
  try {
    const jsTag = await matomo.call<string>(
      'SitesManager.getJavascriptTag',
      {
        idSite: param(req.params.id),
        piwikUrl: '',
        mergeSubdomains: req.query.mergeSubdomains === '1' ? '1' : '0',
        mergeAliasUrls: req.query.mergeAliasUrls === '1' ? '1' : '0',
        disableCookies: req.query.disableCookies === '1' ? '1' : '0',
        trackNoScript: req.query.trackNoScript === '1' ? '1' : '0',
        crossDomain: req.query.crossDomain === '1' ? '1' : '0',
        forceMatomoEndpoint: '1',
      },
      req.user!.matomoToken
    );

    const imageTag = await matomo.call<string>(
      'SitesManager.getImageTrackingCode',
      {
        idSite: param(req.params.id),
        piwikUrl: '',
        forceMatomoEndpoint: '1',
      },
      req.user!.matomoToken
    );

    res.json({
      data: {
        javascript: typeof jsTag === 'string' ? jsTag : (jsTag as any).value ?? '',
        image: typeof imageTag === 'string' ? imageTag : (imageTag as any).value ?? '',
      },
    });
  } catch (err) {
    handleError(err, res, 'Failed to fetch tracking code');
  }
});

/* ── Create site ─────────────────────────────────────── */

sitesRouter.post('/', async (req, res) => {
  try {
    const {
      siteName, urls, timezone, currency,
      ecommerce, siteSearch,
      excludedIps, excludedQueryParameters, excludedUserAgents,
    } = req.body;

    if (!siteName) {
      res.status(400).json({ error: 'siteName is required' });
      return;
    }

    const params: Record<string, string | number> = { siteName };
    if (urls) params.urls = Array.isArray(urls) ? urls.join(',') : urls;
    if (timezone) params.timezone = timezone;
    if (currency) params.currency = currency;
    if (ecommerce !== undefined) params.ecommerce = ecommerce ? '1' : '0';
    if (siteSearch !== undefined) params.siteSearch = siteSearch ? '1' : '0';
    if (excludedIps) params.excludedIps = excludedIps;
    if (excludedQueryParameters) params.excludedQueryParameters = excludedQueryParameters;
    if (excludedUserAgents) params.excludedUserAgents = excludedUserAgents;

    const newSiteId = await matomo.call<number>(
      'SitesManager.addSite',
      params,
      req.user!.matomoToken
    );

    const site = await matomo.call<MatomoSite>(
      'SitesManager.getSiteFromId',
      { idSite: String(newSiteId) },
      req.user!.matomoToken
    );

    res.status(201).json({ data: mapSite(site) });
  } catch (err) {
    handleError(err, res, 'Failed to create site');
  }
});

/* ── Update site ─────────────────────────────────────── */

sitesRouter.put('/:id', async (req, res) => {
  try {
    const {
      siteName, urls, timezone, currency,
      ecommerce, siteSearch,
      excludedIps, excludedQueryParameters, excludedUserAgents,
    } = req.body;

    const params: Record<string, string | number> = {
      idSite: param(req.params.id),
    };

    if (siteName !== undefined) params.siteName = siteName;
    if (urls !== undefined) params.urls = Array.isArray(urls) ? urls.join(',') : urls;
    if (timezone !== undefined) params.timezone = timezone;
    if (currency !== undefined) params.currency = currency;
    if (ecommerce !== undefined) params.ecommerce = ecommerce ? '1' : '0';
    if (siteSearch !== undefined) params.siteSearch = siteSearch ? '1' : '0';
    if (excludedIps !== undefined) params.excludedIps = excludedIps;
    if (excludedQueryParameters !== undefined) params.excludedQueryParameters = excludedQueryParameters;
    if (excludedUserAgents !== undefined) params.excludedUserAgents = excludedUserAgents;

    await matomo.call<{ result: string }>(
      'SitesManager.updateSite',
      params,
      req.user!.matomoToken
    );

    const site = await matomo.call<MatomoSite>(
      'SitesManager.getSiteFromId',
      { idSite: param(req.params.id) },
      req.user!.matomoToken
    );

    res.json({ data: mapSite(site) });
  } catch (err) {
    handleError(err, res, 'Failed to update site');
  }
});

/* ── Delete site ─────────────────────────────────────── */

sitesRouter.delete('/:id', async (req, res) => {
  try {
    await matomo.call<{ result: string }>(
      'SitesManager.deleteSite',
      { idSite: param(req.params.id) },
      req.user!.matomoToken
    );
    res.json({ data: { deleted: true } });
  } catch (err) {
    handleError(err, res, 'Failed to delete site');
  }
});
