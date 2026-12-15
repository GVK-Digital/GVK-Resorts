import { handleApiRequest } from '../server/apiRouter.mjs';

export default async function handler(req, res) {
  try {
    return await handleApiRequest(req, res);
  } catch (error) {
    console.error('[Vercel API Error]:', error);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ success: false, message: error?.message || 'Internal Server Error' }));
    }
  }
}
