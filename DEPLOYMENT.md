# Local deployment

The frontend and API must share an origin so cookie sessions and authenticated WebSockets work together. The sibling backend's [Compose configuration](../reprgb-site-backend/compose.yaml) builds this frontend with `Dockerfile`, serves its `build/` directory through Caddy, and proxies `/api/*` (including MSE WebSockets) to Express.

Follow the [backend deployment guide](../reprgb-site-backend/README.md#local-https-deployment) for PostgreSQL, environment configuration, migrations, first-admin bootstrap, local HTTPS trust, backups and restore. Caddy uses SPA fallback so direct routes such as `/tasks`, `/register` and `/admin/import` load correctly.

Before changing origin, export `reprgb.demo.v3` using **Exportar dados anteriores** on the original browser/origin. The new version does not remove the old browser data. Import it after creating and mapping real resident profiles.

## Development

Start backend port 3001 and run `npm run dev` here. Open `http://localhost:3000`; Vite proxies HTTP and WebSocket API calls. Use `APP_ORIGIN=http://localhost:3000` on the backend. `vite preview` alone serves static files and is not a complete authenticated deployment.

## Household smoke test

After configuring actual Frigate and optional TMDB credentials:

1. Sign in as admin, create residents and issue invitation links. Redeem one as a resident in another browser.
2. Create a task, claim/return/complete it, edit recorded minutes and verify the other browser updates on focus or within 30 seconds.
3. Create/edit a quote, upload a UTF-8 TXT and verify it stays **Aguardando parser** without creating quotes.
4. Create a manual screening; search/select a TMDB movie when the key is configured. Check homepage and cinema listings agree.
5. Verify disabled camera cards open no playback connections. Enable each mapped camera, expand/close it, switch the homepage camera and log out. Verify account revocation closes streams and Frigate recording remains unaffected.
6. Verify local HTTPS trust on household phones, direct routes and sidebar navigation. MSE codec support varies by browser; an unsupported message requires compatible source/browser configuration, not an automatic protocol switch.
7. Create and restore a backup into a separate fresh database before relying on the installation.

The automated suite covers mock Frigate authentication and actual generated fMP4 decoding; it does not replace the real-instance smoke test. Internet exposure, SMTP and parser execution are outside this phase.
