import NodeCache from 'node-cache';
import type { Request, Response, NextFunction } from 'express';

const cache = new NodeCache({ stdTTL: 300, checkperiod: 60 });

export function cacheMiddleware(ttlSeconds = 300) {
  return (req: Request, res: Response, next: NextFunction): void => {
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
