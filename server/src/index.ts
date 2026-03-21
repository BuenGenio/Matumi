import express from 'express';
import { config } from './config.js';
import { corsMiddleware } from './middleware/cors.js';
import { authRouter } from './routes/auth.routes.js';
import { sitesRouter } from './routes/sites.routes.js';
import { analyticsRouter } from './routes/analytics.routes.js';
import { liveRouter } from './routes/live.routes.js';
import { journeysRouter } from './routes/journeys.routes.js';
import { eventsRouter } from './routes/events.routes.js';
import { campaignsRouter } from './routes/campaigns.routes.js';
import { goalsRouter } from './routes/goals.routes.js';
import { segmentsRouter } from './routes/segments.routes.js';
import { retentionRouter } from './routes/retention.routes.js';
import { reportsRouter } from './routes/reports.routes.js';
import { dimensionsRouter } from './routes/dimensions.routes.js';
import { usersRouter } from './routes/users.routes.js';
import { heatmapsRouter } from './routes/heatmaps.routes.js';
import { funnelsRouter } from './routes/funnels.routes.js';

const app = express();

app.use(corsMiddleware);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRouter);
app.use('/api/sites', sitesRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/live', liveRouter);
app.use('/api/journeys', journeysRouter);
app.use('/api/events', eventsRouter);
app.use('/api/campaigns', campaignsRouter);
app.use('/api/goals', goalsRouter);
app.use('/api/segments', segmentsRouter);
app.use('/api/retention', retentionRouter);
app.use('/api/reports', reportsRouter);
app.use('/api/dimensions', dimensionsRouter);
app.use('/api/users', usersRouter);
app.use('/api/heatmaps', heatmapsRouter);
app.use('/api/funnels', funnelsRouter);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[Matumi Server Error]', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(config.port, () => {
  console.log(`Matumi API proxy running on http://localhost:${config.port}`);
  console.log(`Matomo backend: ${config.matomoUrl}`);
});
