import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const rawOrigin = process.env.BACKEND_ORIGIN;
if (!rawOrigin || !URL.canParse(rawOrigin)) {
  throw new Error('Set BACKEND_ORIGIN to the HTTPS origin of the deployed Express server.');
}

const backend = new URL(rawOrigin);
if (backend.protocol !== 'https:' || backend.username || backend.password ||
    backend.pathname !== '/' || backend.search || backend.hash) {
  throw new Error('BACKEND_ORIGIN must be an HTTPS origin without credentials, a path, or a query.');
}

const output = '.vercel/output';
execSync(`npm run build -- --outDir ${output}/static`, { stdio: 'inherit' });
writeFileSync(`${output}/config.json`, JSON.stringify({
  version: 3,
  routes: [
    { src: '^(/(?:api|uploads)(?:/.*)?)$', dest: `${backend.origin}$1` },
    { handle: 'filesystem' },
    { src: '^/(?!assets/).*$', dest: '/index.html', methods: ['GET', 'HEAD'] }
  ]
}, null, 2));
