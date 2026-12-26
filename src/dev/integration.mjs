// Local control panel at http://localhost:4321/start. Only exists while `npm run dev` runs:
// it is never part of the published site.
export default function devDashboard() {
  return {
    name: 'dev-dashboard',
    hooks: {
      'astro:config:setup': ({ injectRoute, command }) => {
        if (command !== 'dev') return;
        injectRoute({ pattern: '/start', entrypoint: new URL('./start.astro', import.meta.url), prerender: false });
        injectRoute({ pattern: '/start/features', entrypoint: new URL('./features.astro', import.meta.url), prerender: false });
        injectRoute({ pattern: '/start/features/api', entrypoint: new URL('./features-api.ts', import.meta.url), prerender: false });
        injectRoute({ pattern: '/start/preview', entrypoint: new URL('./preview.astro', import.meta.url), prerender: false });
        injectRoute({ pattern: '/start/check', entrypoint: new URL('./check.astro', import.meta.url), prerender: false });
        injectRoute({ pattern: '/start/history', entrypoint: new URL('./history.astro', import.meta.url), prerender: false });
        injectRoute({ pattern: '/start/history/api', entrypoint: new URL('./history-api.ts', import.meta.url), prerender: false });
        injectRoute({ pattern: '/start/publish', entrypoint: new URL('./publish.ts', import.meta.url), prerender: false });
      },
    },
  };
}
