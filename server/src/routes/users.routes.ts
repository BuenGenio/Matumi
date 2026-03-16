import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { cacheMiddleware } from '../middleware/cache.js';
import { matomo, MatomoApiError } from '../services/matomo.service.js';

export const usersRouter = Router();
usersRouter.use(authMiddleware);

interface MatomoUserRow {
  login: string;
  email: string;
  superuser_access: boolean | string;
  date_registered: string;
  role?: string;
  capabilities?: string[];
  uses_2fa?: boolean;
}

function mapUser(u: MatomoUserRow) {
  return {
    login: u.login,
    email: u.email,
    isSuperUser: u.superuser_access === true || u.superuser_access === '1',
    role: u.role ?? 'noaccess',
    registered: u.date_registered,
    uses2fa: u.uses_2fa ?? false,
  };
}

function handleError(err: unknown, res: any, ctx: string) {
  if (err instanceof MatomoApiError) { res.status(err.statusCode).json({ error: err.message }); return; }
  console.error(`[Users ${ctx} Error]`, err);
  res.status(500).json({ error: `Failed to ${ctx}` });
}

usersRouter.get('/', cacheMiddleware(60), async (req, res) => {
  try {
    const idSite = req.query.idSite ? String(req.query.idSite) : '1';
    const data = await matomo.call<MatomoUserRow[]>(
      'UsersManager.getUsersPlusRole',
      {
        idSite,
        filter_limit: Number(req.query.limit) || 100,
        filter_offset: Number(req.query.offset) || 0,
        ...(req.query.filter_search ? { filter_search: String(req.query.filter_search) } : {}),
      },
      req.user!.matomoToken
    );
    res.json({ data: (Array.isArray(data) ? data : []).map(mapUser) });
  } catch (err) { handleError(err, res, 'fetch users'); }
});

usersRouter.get('/roles', cacheMiddleware(3600), async (req, res) => {
  try {
    const data = await matomo.call<Array<{ id: string; name: string; description: string }>>(
      'UsersManager.getAvailableRoles',
      {},
      req.user!.matomoToken
    );
    res.json({ data: Array.isArray(data) ? data : [] });
  } catch (err) { handleError(err, res, 'fetch roles'); }
});

usersRouter.post('/', async (req, res) => {
  try {
    const { login, password, email, initialIdSite, access } = req.body;
    if (!login || !password || !email) { res.status(400).json({ error: 'login, password, email required' }); return; }
    await matomo.call<{ result: string }>(
      'UsersManager.addUser',
      { userLogin: login, password, email, ...(initialIdSite ? { initialIdSite: String(initialIdSite) } : {}) },
      req.user!.matomoToken
    );
    if (access && initialIdSite) {
      await matomo.call<{ result: string }>(
        'UsersManager.setUserAccess',
        { userLogin: login, access, idSites: String(initialIdSite) },
        req.user!.matomoToken
      );
    }
    res.status(201).json({ data: { login, email } });
  } catch (err) { handleError(err, res, 'create user'); }
});

usersRouter.put('/:login/access', async (req, res) => {
  try {
    const { access, idSites } = req.body;
    if (!access || !idSites) { res.status(400).json({ error: 'access and idSites required' }); return; }
    await matomo.call<{ result: string }>(
      'UsersManager.setUserAccess',
      { userLogin: req.params.login, access, idSites: Array.isArray(idSites) ? idSites.join(',') : String(idSites) },
      req.user!.matomoToken
    );
    res.json({ data: { login: req.params.login, access } });
  } catch (err) { handleError(err, res, 'set user access'); }
});

usersRouter.delete('/:login', async (req, res) => {
  try {
    await matomo.call<{ result: string }>(
      'UsersManager.deleteUser',
      { userLogin: req.params.login },
      req.user!.matomoToken
    );
    res.json({ data: { deleted: true } });
  } catch (err) { handleError(err, res, 'delete user'); }
});
