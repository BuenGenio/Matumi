import NodeCache from 'node-cache';
import type { Request, Response, NextFunction } from 'express';

const cache = new NodeCache({ stdTTL: 30, checkperiod: 15 });

export function cacheMiddleware(ttlSeconds = 30) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (req.headers['cache-control'] === 'no-cache' || req.query._bust) {
      next();
      return;
    }

    const key = `${req.originalUrl}`;
    const cached = cache.get<string>(key);
    if (cached) {
      res.setHeader('X-Cache', 'HIT');
      res.json(JSON.parse(cached));
      return;
    }

    const originalJson = res.json.bind(res);
    res.json = (body: unknown) => {
      cache.set(key, JSON.stringify(body), ttlSeconds);
      res.setHeader('X-Cache', 'MISS');
      return originalJson(body);
    };
    next();
  };
}

export function clearCache(): void {
  cache.flushAll();
}

export function clearCacheByPrefix(prefix: string): void {
  const keys = cache.keys();
  for (const key of keys) {
    if (key.startsWith(prefix)) cache.del(key);
  }
}
