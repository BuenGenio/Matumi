import { config } from '../config.js';
import type { MatomoError } from '../types/matomo.types.js';

export class MatomoService {
  private baseUrl: string;

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl || config.matomoUrl;
  }

  async call<T>(
    method: string,
    params: Record<string, string | number>,
    tokenAuth: string
  ): Promise<T> {
    const url = new URL('/index.php', this.baseUrl);
    url.searchParams.set('module', 'API');
    url.searchParams.set('method', method);
    url.searchParams.set('format', 'json');

    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, String(value));
    }

    const body = new URLSearchParams();
    body.set('token_auth', tokenAuth);

    const response = await fetch(url.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });

    if (!response.ok) {
      throw new MatomoApiError(
        `Matomo API returned ${response.status}: ${response.statusText}`,
        response.status
      );
    }

    const data = await response.json();

    if (this.isMatomoError(data)) {
      throw new MatomoApiError(data.message, 400);
    }

    return data as T;
  }

  async callBulk<T extends unknown[]>(
    methods: Array<{ method: string; params: Record<string, string | number> }>,
    tokenAuth: string
  ): Promise<T> {
    const url = new URL('/index.php', this.baseUrl);
    url.searchParams.set('module', 'API');
    url.searchParams.set('method', 'API.getBulkRequest');
    url.searchParams.set('format', 'json');

    const body = new URLSearchParams();
    body.set('token_auth', tokenAuth);

    methods.forEach((m, i) => {
      const paramStr = Object.entries(m.params)
        .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
        .join('&');
      body.set(`urls[${i}]`, `method=${m.method}&${paramStr}`);
    });

    const response = await fetch(url.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });

    if (!response.ok) {
      throw new MatomoApiError(
        `Matomo Bulk API returned ${response.status}`,
        response.status
      );
    }

    return (await response.json()) as T;
  }

  private isMatomoError(data: unknown): data is MatomoError {
    return (
      typeof data === 'object' &&
      data !== null &&
      'result' in data &&
      (data as MatomoError).result === 'error'
    );
  }
}

export class MatomoApiError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = 'MatomoApiError';
  }
}

export const matomo = new MatomoService();
