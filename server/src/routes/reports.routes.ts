import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { cacheMiddleware } from '../middleware/cache.js';
import { matomo, MatomoApiError } from '../services/matomo.service.js';

export const reportsRouter = Router();
reportsRouter.use(authMiddleware);

function param(v: string | string[] | undefined): string {
  return Array.isArray(v) ? v[0] : v ?? '';
}

interface MatomoReport {
  idreport: string;
  idsite: string;
  login: string;
  description: string;
  idsegment: string;
  period: string;
  hour: string;
  type: string;
  format: string;
  reports: string[];
  parameters: Record<string, unknown>;
  recipients: string[];
  deleted: string;
  evolution_graph_within_period: string;
  evolution_graph_period_n: string;
  ts_created: string;
  ts_last_sent: string;
}

function mapReport(r: MatomoReport) {
  return {
    id: parseInt(r.idreport, 10),
    siteId: parseInt(r.idsite, 10),
    description: r.description ?? '',
    period: r.period,
    hour: parseInt(r.hour, 10),
    type: r.type,
    format: r.format,
    reports: r.reports ?? [],
    recipients: r.recipients ?? [],
    created: r.ts_created,
    lastSent: r.ts_last_sent,
  };
}

function handleError(err: unknown, res: any, ctx: string) {
  if (err instanceof MatomoApiError) { res.status(err.statusCode).json({ error: err.message }); return; }
  console.error(`[Reports ${ctx} Error]`, err);
  res.status(500).json({ error: `Failed to ${ctx}` });
}

reportsRouter.get('/:siteId', cacheMiddleware(30), async (req, res) => {
  try {
    const data = await matomo.call<MatomoReport[]>(
      'ScheduledReports.getReports',
      { idSite: param(req.params.siteId) },
      req.user!.matomoToken
    );
    res.json({ data: (Array.isArray(data) ? data : []).map(mapReport) });
  } catch (err) { handleError(err, res, 'fetch reports'); }
});

reportsRouter.post('/:siteId', async (req, res) => {
  try {
    const { description, period, hour, reportType, reportFormat, reports, parameters, recipients } = req.body;
    if (!period || !reports?.length) { res.status(400).json({ error: 'period and reports required' }); return; }
    const params: Record<string, string | number> = {
      idSite: param(req.params.siteId),
      description: description ?? '',
      period,
      hour: String(hour ?? 0),
      reportType: reportType ?? 'email',
      reportFormat: reportFormat ?? 'html',
      reports: JSON.stringify(reports),
      parameters: JSON.stringify(parameters ?? {}),
    };
    if (recipients?.length) params.parameters = JSON.stringify({ ...JSON.parse(params.parameters as string), emailme: '1', additionalEmails: recipients });
    const idReport = await matomo.call<number>('ScheduledReports.addReport', params, req.user!.matomoToken);
    res.status(201).json({ data: { id: idReport } });
  } catch (err) { handleError(err, res, 'create report'); }
});

reportsRouter.put('/:siteId/:reportId', async (req, res) => {
  try {
    const { description, period, hour, reportType, reportFormat, reports, parameters, recipients } = req.body;
    const params: Record<string, string | number> = {
      idSite: param(req.params.siteId),
      idReport: param(req.params.reportId),
    };
    if (description !== undefined) params.description = description;
    if (period !== undefined) params.period = period;
    if (hour !== undefined) params.hour = String(hour);
    if (reportType !== undefined) params.reportType = reportType;
    if (reportFormat !== undefined) params.reportFormat = reportFormat;
    if (reports) params.reports = JSON.stringify(reports);
    if (parameters || recipients) {
      const p = parameters ?? {};
      if (recipients?.length) { p.emailme = '1'; p.additionalEmails = recipients; }
      params.parameters = JSON.stringify(p);
    }
    await matomo.call<{ result: string }>('ScheduledReports.updateReport', params, req.user!.matomoToken);
    res.json({ data: { id: parseInt(param(req.params.reportId), 10) } });
  } catch (err) { handleError(err, res, 'update report'); }
});

reportsRouter.delete('/:siteId/:reportId', async (req, res) => {
  try {
    await matomo.call<{ result: string }>('ScheduledReports.deleteReport', { idReport: param(req.params.reportId) }, req.user!.matomoToken);
    res.json({ data: { deleted: true } });
  } catch (err) { handleError(err, res, 'delete report'); }
});

reportsRouter.post('/:siteId/:reportId/send', async (req, res) => {
  try {
    await matomo.call<{ result: string }>(
      'ScheduledReports.sendReport',
      { idReport: param(req.params.reportId), period: req.body.period || 'week', date: req.body.date || 'today' },
      req.user!.matomoToken
    );
    res.json({ data: { sent: true } });
  } catch (err) { handleError(err, res, 'send report'); }
});
