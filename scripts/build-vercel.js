import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const rawOrigin = process.env.BACKEND_ORIGIN;
const backendRoutes = [];
if (rawOrigin) {
  if (!URL.canParse(rawOrigin)) {
    throw new Error('BACKEND_ORIGIN must be a valid HTTPS origin.');
  }
  const backend = new URL(rawOrigin);
  if (backend.protocol !== 'https:' || backend.username || backend.password ||
      backend.pathname !== '/' || backend.search || backend.hash) {
    throw new Error('BACKEND_ORIGIN must be an HTTPS origin without credentials, a path, or a query.');
  }
  backendRoutes.push({ src: '^(/(?:api|uploads)(?:/.*)?)$', dest: `${backend.origin}$1` });
} else {
  console.log('BACKEND_ORIGIN is unset. This build is for storefront review, with the API unavailable.');
  backendRoutes.push({ src: '^/api(?:/.*)?$', status: 503 });
}

const output = '.vercel/output';
execSync(`npm run build -- --outDir ${output}/static`, { stdio: 'inherit' });
writeFileSync(`${output}/config.json`, JSON.stringify({
  version: 3,
  routes: [
    ...backendRoutes,
    { handle: 'filesystem' },
    { src: '^/(?!(?:api|uploads|assets)(?:/|$)).*$', dest: '/index.html', methods: ['GET', 'HEAD'] }
  ]
}, null, 2));
