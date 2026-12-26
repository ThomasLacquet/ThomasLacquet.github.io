import type { APIRoute } from 'astro';
import { cpSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { run } from './git';

export const prerender = false;
const LOCAL = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1', 'localhost']);
const PATHS = ['content', 'public/img', 'public/logos'];

// Put the texts, photos and logos of an earlier version back. The current files are copied to .backups/ first.
export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (!LOCAL.has(clientAddress)) return json({ ok: false, msg: 'Dit kan alleen vanaf je eigen pc.' }, 403);
  const { hash } = await request.json().catch(() => ({}));
  if (typeof hash !== 'string' || !/^[0-9a-f]{7,40}$/.test(hash)) return json({ ok: false, msg: 'Onbekende versie.' }, 400);
  if ((await run('git', ['cat-file', '-e', `${hash}^{commit}`])).code !== 0) return json({ ok: false, msg: 'Die versie bestaat niet in deze map.' }, 400);
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const dir = join(process.cwd(), '.backups', stamp);
  mkdirSync(dir, { recursive: true });
  for (const p of PATHS) if (existsSync(join(process.cwd(), p))) cpSync(join(process.cwd(), p), join(dir, p), { recursive: true });
  const r = await run('git', ['checkout', hash, '--', ...PATHS]);
  if (r.code !== 0) return json({ ok: false, msg: 'Terugzetten lukte niet: ' + r.out.slice(0, 200) });
  return json({ ok: true, msg: `Teruggezet. Je vorige versie staat in .backups/${stamp}.` });
};
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });
