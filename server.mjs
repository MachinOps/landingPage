import { createServer } from 'node:http';
import { readFile, mkdir, appendFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
const root = new URL('./public/', import.meta.url);
const data = new URL('./data/', import.meta.url);
const interests = new Set(['DocuShop + Nexus', 'DocuShop', 'Nexus', 'Integrations / MCP', 'Help me choose']);
const limits = new Map();
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.eot': 'application/vnd.ms-fontobject' };
const { extname } = await import('node:path');
function json(res, code, body) { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(body)); }
const server = createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/api/leads' || (url.pathname === '/' && req.method === 'POST')) {
      if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed.' });
      if (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host) return json(res, 403, { error: 'Request origin not allowed.' });
      const contentType = req.headers['content-type'] || '';
      const encoded = contentType.startsWith('application/x-www-form-urlencoded');
      if (!encoded && !contentType.startsWith('application/json')) return json(res, 415, { error: 'Expected JSON or URL-encoded form data.' });
      const ip = req.socket.remoteAddress;
      const now = Date.now();
      for (const [key, value] of limits) if (now - value.start > 3600000) limits.delete(key);
      const limit = limits.get(ip) || { start: now, count: 0 };
      if (++limit.count > 12) return json(res, 429, { error: 'Too many requests. Please try again later.' });
      limits.set(ip, limit);
      let body = ''; for await (const chunk of req) { body += chunk; if (Buffer.byteLength(body) > 12000) return json(res, 413, { error: 'Request too large.' }); }
      let fields; try { fields = encoded ? Object.fromEntries(new URLSearchParams(body)) : JSON.parse(body); } catch { return json(res, 400, { error: 'Invalid request.' }); }
      if (!fields || typeof fields !== 'object' || Array.isArray(fields)) return json(res, 400, { error: 'Invalid request.' });
      if (fields.website) return json(res, 200, { ok: true });
      const clean = key => typeof fields[key] === 'string' ? fields[key].trim() : '';
      const name = clean('name'), email = clean('email'), company = clean('company'), message = clean('message'), interest = clean('interest');
      if (!name || name.length > 100 || !company || company.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200 || message.length > 2000 || !interests.has(interest) || fields.consent !== 'on') return json(res, 400, { error: 'Please provide your name, valid email, company, product interest, and consent.' });
      const lead = { id: randomUUID(), createdAt: new Date().toISOString(), name, email, company, interest, message, consent: true, locale: clean('locale') === 'fr' ? 'fr' : 'en', source: clean('source').slice(0, 200), campaign: clean('campaign').slice(0, 200) };
      await mkdir(data, { recursive: true, mode: 0o700 });
      await appendFile(new URL('leads.jsonl', data), JSON.stringify(lead) + '\n', { mode: 0o600 });
      if (process.env.LEAD_WEBHOOK_URL) {
        try { const sent = await fetch(process.env.LEAD_WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(process.env.LEAD_WEBHOOK_TOKEN ? { Authorization: `Bearer ${process.env.LEAD_WEBHOOK_TOKEN}` } : {}) }, body: JSON.stringify(lead), signal: AbortSignal.timeout(5000) }); if (!sent.ok) console.error('Lead saved; webhook returned', sent.status); } catch { console.error('Lead saved; webhook delivery failed. Review the local inquiry list.'); }
      }
      return json(res, 201, { ok: true });
    }
    if (!['GET', 'HEAD'].includes(req.method)) return json(res, 405, { error: 'Method not allowed.' });
    const assets = new Set(['/','/fr','/fr/','/fr.html','/index.html','/style.css','/app.js','/favicon.svg','/favicon.ico','/machinops-simple.png','/primeicons.css','/fonts/primeicons.woff2','/fonts/primeicons.woff','/fonts/primeicons.ttf','/fonts/primeicons.eot','/fonts/primeicons.svg']);
    if (!assets.has(url.pathname)) return json(res, 404, { error: 'Not found.' });
    const file = new URL(url.pathname === '/' ? 'index.html' : ['/fr', '/fr/'].includes(url.pathname) ? 'fr.html' : url.pathname.slice(1), root);
    const content = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(fileURLToPath(file))] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); res.end(req.method === 'HEAD' ? undefined : content);
  } catch { json(res, 500, { error: 'Something went wrong. Please try again.' }); }
});
server.listen(Number(process.env.PORT || 3100), process.env.HOST || '127.0.0.1', () => console.log(`MachinOps is ready at http://${process.env.HOST || '127.0.0.1'}:${process.env.PORT || 3100}`));
