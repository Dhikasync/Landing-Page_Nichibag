// Vercel serverless entry point. Seluruh request (API + SPA) masuk lewat sini.
import app from '../Server/index.js';

export const config = {
  maxDuration: 30,
};

export default app;
