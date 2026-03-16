import cors from 'cors';
import { config } from '../config.js';

export const corsMiddleware = cors({
  origin: [config.frontendUrl, 'http://localhost:5173', 'http://localhost:4173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});
