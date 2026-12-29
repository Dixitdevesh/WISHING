// Vercel Serverless Function for /api/portraits
// Uses Upstash Redis if UPSTASH_REDIS_REST_URL & UPSTASH_REDIS_REST_TOKEN are set,
// otherwise falls back to /tmp storage.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ADMIN_USER = process.env.ADMIN_USER || 'dixitdevesh';
const ADMIN_PASS = process.env.ADMIN_PASS || 'dixitdevesh';
const TMP_DIR = '/tmp/typo_portraits';

async function upstashCmd(args) {
  // Support both env var naming schemes:
  // - Upstash integration / manual setup: UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN
  // - Vercel Marketplace (KV-style) Upstash: KV_REST_API_URL + KV_REST_API_TOKEN
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(args)
  });
  if (!res.ok) return null;
  return res.json();
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const id = String(req.query?.id || '').replace(/[^a-zA-Z0-9_-]/g, '');
    if (!id) return res.status(400).json({ error: 'Missing id' });

    const kv = await upstashCmd(['GET', `portrait:${id}`]);
    if (kv && kv.result) {
      return res.status(200).json(JSON.parse(kv.result));
    }

    const tmpFile = path.join(TMP_DIR, `${id}.json`);
    if (fs.existsSync(tmpFile)) {
      return res.status(200).json(JSON.parse(fs.readFileSync(tmpFile, 'utf8')));
    }
    return res.status(404).json({ error: 'Portrait not found' });
  }

  if (req.method === 'POST') {
    const u = req.headers['x-admin-user'];
    const p = req.headers['x-admin-pass'];
    if (u !== ADMIN_USER || p !== ADMIN_PASS) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const id = 'ny-' + crypto.randomBytes(4).toString('hex');
    const serialized = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);

    const kv = await upstashCmd(['SET', `portrait:${id}`, serialized]);
    if (!kv) {
      fs.mkdirSync(TMP_DIR, { recursive: true });
      fs.writeFileSync(path.join(TMP_DIR, `${id}.json`), serialized);
    }

    return res.status(201).json({ id, url: `/${id}` });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
