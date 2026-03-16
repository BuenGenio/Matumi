import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { config } from '../config.js';
import { matomo, MatomoApiError } from '../services/matomo.service.js';
import { authMiddleware } from '../middleware/auth.js';
import type { MatomoUser } from '../types/matomo.types.js';
import type { JwtPayload } from '../types/api.types.js';

const loginSchema = z.object({
  login: z.string().min(1),
  password: z.string().min(1),
});

export const authRouter = Router();

authRouter.post('/login', async (req, res) => {
  try {
    const { login, password } = loginSchema.parse(req.body);

    // Matomo 5: createAppSpecificTokenAuth requires an authenticated caller
    // plus the target user's password for verification
    let matomoToken: string;
    try {
      const tokenResult = await matomo.call<{ value: string }>(
        'UsersManager.createAppSpecificTokenAuth',
        {
          userLogin: login,
          passwordConfirmation: password,
          description: `Matumi session ${Date.now()}`,
          expireHours: 24,
        },
        config.matomoBootstrapToken
      );

      if (!tokenResult?.value) {
        res.status(401).json({ error: 'Invalid credentials' });
        return;
      }
      matomoToken = tokenResult.value;
    } catch {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    let user: MatomoUser;
    try {
      const users = await matomo.call<MatomoUser[]>(
        'UsersManager.getUsers',
        {},
        matomoToken
      );
      const found = users.find((u) => u.login === login);
      if (!found) {
        res.status(401).json({ error: 'User not found' });
        return;
      }
      user = found;
    } catch {
      user = {
        login,
        email: '',
        superuser_access: false,
        date_registered: '',
      };
    }

    const jwtPayload: JwtPayload = {
      login: user.login,
      email: user.email,
      matomoToken,
      isSuperUser: user.superuser_access,
    };

    const token = jwt.sign(jwtPayload, config.jwtSecret, { expiresIn: '24h' });

    res.json({
      data: {
        token,
        user: {
          login: user.login,
          email: user.email,
          isSuperUser: user.superuser_access,
        },
      },
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid request', details: err.errors });
      return;
    }
    if (err instanceof MatomoApiError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    console.error('[Auth Login Error]', err);
    res.status(500).json({ error: 'Authentication failed' });
  }
});

authRouter.post('/logout', (_req, res) => {
  res.json({ data: { success: true } });
});

authRouter.get('/me', authMiddleware, (req, res) => {
  const user = req.user!;
  res.json({
    data: {
      login: user.login,
      email: user.email,
      isSuperUser: user.isSuperUser,
    },
  });
});
