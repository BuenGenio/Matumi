import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { cacheMiddleware } from '../middleware/cache.js';
import { matomo, MatomoApiError } from '../services/matomo.service.js';

export const segmentsRouter = Router();
segmentsRouter.use(authMiddleware);

interface MatomoSegment {
  idsegment: string;
  name: string;
  definition: string;
  login: string;
  enable_all_users: string;
  enable_only_idsite: string;
  auto_archive: string;
  ts_created: string;
  ts_last_edit: string;
  deleted: string;
}

function mapSegment(s: MatomoSegment) {
  return {
    id: parseInt(s.idsegment, 10),
    name: s.name,
    definition: s.definition,
    allUsers: s.enable_all_users === '1',
    siteId: parseInt(s.enable_only_idsite, 10) || null,
    autoArchive: s.auto_archive === '1',
    created: s.ts_created,
  };
}

function handleError(err: unknown, res: any, ctx: string) {
  if (err instanceof MatomoApiError) { res.status(err.statusCode).json({ error: err.message }); return; }
  console.error(`[Segments ${ctx} Error]`, err);
  res.status(500).json({ error: `Failed to ${ctx}` });
}

segmentsRouter.get('/', cacheMiddleware(120), async (req, res) => {
  try {
    const idSite = req.query.idSite ? String(req.query.idSite) : undefined;
    const data = await matomo.call<MatomoSegment[]>(
      'SegmentEditor.getAll',
      idSite ? { idSite } : {},
      req.user!.matomoToken
    );
    res.json({ data: (Array.isArray(data) ? data : []).map(mapSegment) });
  } catch (err) { handleError(err, res, 'fetch segments'); }
});

segmentsRouter.post('/', async (req, res) => {
  try {
    const { name, definition, idSite, autoArchive, enableAllUsers } = req.body;
    if (!name || !definition) { res.status(400).json({ error: 'name and definition required' }); return; }
    const params: Record<string, string | number> = { name, definition };
    if (idSite) params.idSite = String(idSite);
    if (autoArchive !== undefined) params.autoArchive = autoArchive ? '1' : '0';
    if (enableAllUsers !== undefined) params.enabledAllUsers = enableAllUsers ? '1' : '0';
    const idSegment = await matomo.call<number>('SegmentEditor.add', params, req.user!.matomoToken);
    res.status(201).json({ data: { id: idSegment, name, definition } });
  } catch (err) { handleError(err, res, 'create segment'); }
});

segmentsRouter.put('/:id', async (req, res) => {
  try {
    const { name, definition, idSite, autoArchive, enableAllUsers } = req.body;
    const params: Record<string, string | number> = { idSegment: req.params.id };
    if (name !== undefined) params.name = name;
    if (definition !== undefined) params.definition = definition;
    if (idSite !== undefined) params.idSite = String(idSite);
    if (autoArchive !== undefined) params.autoArchive = autoArchive ? '1' : '0';
    if (enableAllUsers !== undefined) params.enabledAllUsers = enableAllUsers ? '1' : '0';
    await matomo.call<{ result: string }>('SegmentEditor.update', params, req.user!.matomoToken);
    res.json({ data: { id: parseInt(req.params.id, 10), name, definition } });
  } catch (err) { handleError(err, res, 'update segment'); }
});

segmentsRouter.delete('/:id', async (req, res) => {
  try {
    await matomo.call<{ result: string }>('SegmentEditor.delete', { idSegment: req.params.id }, req.user!.matomoToken);
    res.json({ data: { deleted: true } });
  } catch (err) { handleError(err, res, 'delete segment'); }
});
