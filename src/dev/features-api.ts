import type { APIRoute } from 'astro';
import { apply } from './features-lib';

export const prerender = false;
const LOCAL = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1', 'localhost']);

// Feature catalogue: change one option in the content files. Only from this computer.
export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (!LOCAL.has(clientAddress)) return json({ ok: false, msg: 'Dit kan alleen vanaf je eigen pc.' }, 403);
  try {
    return json({ ok: true, msg: apply(await request.json()) });
  } catch (e: any) {
    return json({ ok: false, msg: e?.message ?? 'Er ging iets mis.' }, 400);
  }
};
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });
