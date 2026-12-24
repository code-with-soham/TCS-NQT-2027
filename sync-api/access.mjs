import { createHash, timingSafeEqual } from 'node:crypto';
const origin = 'https://code-with-soham.github.io';

export function authorized(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Vary', 'Origin');
  if (req.headers.origin !== origin) return void res.status(403).end();
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.setHeader('Access-Control-Max-Age', '3600');
  if (req.method === 'OPTIONS') return void res.status(204).end();
  if (req.method !== 'POST') return void res.status(405).end();

  const token = /^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization || '')?.[1];
  const expected = Buffer.from(process.env.NQT_LOGIN_DIGEST || '', 'hex');
  if (!token || expected.length !== 32 ||
      !timingSafeEqual(expected, createHash('sha256').update(token).digest())) {
    return void res.status(401).end();
  }
  return true;
}
