# REP RGB frontend

Portuguese household frontend built with React, TypeScript, Vite and React Router. It connects to the sibling `../reprgb-site-backend` API; PostgreSQL is the source of truth. There are no demo sessions, browser-local mutations or silent sample-data fallback.

## Run

Use Node 24 LTS. Start the backend and apply its migrations first; see [backend setup](../reprgb-site-backend/README.md).

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. Vite forwards `/api` and WebSockets to `http://127.0.0.1:3001`. No frontend API keys or credentials are needed. For local HTTPS deployment, use the backend's Compose configuration and Caddy; see [deployment](DEPLOYMENT.md).

```sh
npm run build
npm run test -- --run
```

The backend's `npm run test:browser` runs the built frontend against an isolated real database and a Frigate-compatible MSE source. It requires Chromium and ffmpeg. It checks multi-browser persistence, task flows, real video decoding/cleanup and responsive direct routes.

## Pages and permissions

- **Início**: rotating/fading quotes, one selectable camera, outstanding weekly/overdue tasks, and the next CineRGB screening.
- **Câmeras**: authenticated MSE playback through the server's Frigate proxy. Grid feeds start disabled. Expanded viewing suspends that grid feed; disabling, navigation and logout release resources. Codec/connection failures show explicit status and retry controls.
- **Quotes**: public accent-insensitive search. Administrators can create/edit/delete and upload TXT files. Uploads are saved as **Aguardando parser**, with history and previews; they do not automatically create quotes.
- **CineRGB**: upcoming and past screenings, local scheduling, poster fallback and TMDB attribution. Administrators can search TMDB or enter films manually and edit sessions.
- **Tarefas**: a to-do tray above resident columns, drag/drop plus keyboard-accessible assignment controls, recurrence/location, completion time/weight and a collapsible history. Residents can claim tasks for themselves, return their own tasks, complete them and correct their own history. Administrators manage definitions and assignments freely.
- **Admin**: resident profiles, invitation links/history, account activation/session revocation and browser-data import. Login and invitation-only registration use real cookie sessions; account identity and role are always assigned by the server.
- `/people` remains available to administrators for legacy people/leaderboard features.

The shared provider refreshes after writes, on focus and every 30 seconds while visible. Failed writes keep forms open with errors; version conflicts require refreshing and reviewing the current data. The UI does not substitute demonstration data when APIs fail.

## Migrating previous browser data

`reprgb.demo.v3` remains untouched. Open **Exportar dados anteriores** on the browser/origin that holds your old data before moving to a new hostname. Export JSON, create real residents (including inactive historical profiles if needed), then use **Admin → Importar dados do navegador** to map identities, preview conflicts and confirm the transactional import. TXT quote uploads are a separate, parser-pending flow.

The old `demoService` and fixtures remain for migration/test compatibility only; application state no longer reads or writes them. Bundled demonstration posters remain available for imported screenings. Camera sample images are not used as live feeds.

## Integration boundaries

`services/api.ts` defines the same-origin API client. `state/HouseContext.tsx` owns shared server state. Backend `/api/v1` endpoints enforce permissions and task concurrency, independently of visible UI controls. `CameraView.tsx` owns bounded MSE buffering, retries and lifecycle cleanup. Household dates use `America/Sao_Paulo`; completion timestamps are UTC. TMDB and Frigate credentials belong exclusively in backend environment configuration.

The quote parser/AI implementation, SMTP delivery and internet-facing deployment are deliberately deferred. Real Frigate playback requires the configured stream mappings, authentication mode and certificate trust described in the backend documentation.

Tasks imported from Notion display their exact day interval and **Peso de referência** in hours. Administrators can edit both in the task dialog using **A cada N dias** and **Peso de referência (horas)**. This reference value stays separate from actual completion minutes. Blank source periodicities become exceptional one-off tasks; missing weights display **Peso não informado**.


Completed tasks can be reopened from **Mostrar concluídas → Voltar para tarefas a fazer**.
The versioned `POST /api/v1/tasks/:id/reopen` returns the latest completed occurrence
to the unassigned list with its original deadline (overdue if that date has passed),
without deleting completion records, durations, or changing recurrence anchors.
Admins can reopen any non-archived completed task; residents can reopen their own
latest completion unless the task has since been assigned to another resident.
Repeated reopening of the same pending occurrence returns 409; reopening is audited.
The to-do pool can be collapsed independently of resident columns; its count and
drop target stay visible. Returning a task to the pool expands it automatically.
