#!/usr/bin/env node
// Tiny deploy webhook. GitHub (or anything) posts to /, we verify the HMAC,
// then exec scripts/deploy.sh. Alternative to SSH-based deploys.
//
// Env:
//   PORT              (default 9000)
//   WEBHOOK_SECRET    shared secret; header: X-Hub-Signature-256: sha256=<hex>

import {exec} from 'node:child_process';
import crypto from 'node:crypto';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT ?? 9000);
const SECRET = process.env.WEBHOOK_SECRET ?? '';
const DEPLOY_SH = path.resolve(__dirname, 'deploy.sh');

let running = false;

const verify = (body, sig) => {
  if (!SECRET) return true; // no secret configured → accept (dev only)
  if (!sig) return false;
  const expected = 'sha256=' + crypto.createHmac('sha256', SECRET).update(body).digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  } catch {
    return false;
  }
};

const server = http.createServer((req, res) => {
  if (req.method === 'GET') {
    res.writeHead(200, {'content-type': 'application/json'});
    res.end(JSON.stringify({status: 'ok', running}));
    return;
  }
  if (req.method !== 'POST') {
    res.writeHead(405);
    res.end();
    return;
  }

  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    const body = Buffer.concat(chunks);
    if (!verify(body, req.headers['x-hub-signature-256'])) {
      res.writeHead(401);
      res.end('invalid signature');
      return;
    }
    if (running) {
      res.writeHead(429);
      res.end('deploy already in progress');
      return;
    }
    running = true;
    res.writeHead(202);
    res.end('deploy started');
    console.log(`[webhook] triggering ${DEPLOY_SH}`);
    exec(`bash ${DEPLOY_SH}`, {maxBuffer: 10 * 1024 * 1024}, (err, stdout, stderr) => {
      running = false;
      if (err) console.error('[webhook] deploy failed:', err.message);
      if (stdout) console.log(stdout);
      if (stderr) console.error(stderr);
    });
  });
});

server.listen(PORT, () => {
  console.log(`[webhook] listening on http://localhost:${PORT}`);
});
