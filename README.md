# UniDesk — integrated university portal

The `integration` branch combines the three student modules into one Angular application.

## Run locally

Use Node.js 22.12+ or a supported Node.js 24 release, and npm.

```sh
npm ci
npm run db
```

In another terminal:

```sh
npm start
```

Open http://localhost:4200. JSON Server runs on http://localhost:3000.
Restart an existing Angular dev server after switching from the Angular 22 branch so it loads Angular 20 dependencies.

## Fixed toolchain

- Angular framework, CLI, compiler and build: **20.3.0**.
- TypeScript: **5.9.2**.
- JSON Server: **0.17.4**.
- Tests: **Vitest 3.2.4**, jsdom and Angular 20's experimental unit-test builder. No Karma/browser setup is required.
- Tailwind CSS 4, Inter, and the UniDesk navy/green design tokens.
- Client-side rendering with Angular's zoneless change detection.

## Integration sources and sequence

| Source | Commit reviewed | Integrated scope |
| --- | --- | --- |
| Anja | `c40d49c` | Lost & Found, profile, shared foundation |
| Farah | `3569800` | Services Hub, checklists, administrative requests, sidebar |
| Islem | `86d040c` | Campus Life, announcements, notifications, topbar |

Integration was performed progressively in the dedicated branch; source branches were not modified.
The Services/Checklist/Request stage and the Campus Life stage were compiled separately before the dashboard was connected.

## One application shell

Every route uses the sidebar extracted from Farah's shell and the topbar from Islem.
There are no nested feature layouts. The topbar reads the shared profile and notification service.
Shared headers, badges, empty states, loading states, confirmation dialogs and search bars have one implementation; compatibility re-exports keep existing feature imports working.
The two Lucide Angular component APIs used by the source modules are retained; both render the same Lucide icon family.

## Shared data contracts

- API base URL: `src/app/core/config/api.config.ts`. All HTTP services use this token.
- Connected mock student: `CurrentUserService`, id `s1`. Profile edits also update the topbar.
- Requests: Farah's detailed `AdministrativeRequest` model, numeric ids, `createdAt`, `subject`, title-case statuses and `studentId` ownership.
- Events: Islem's `CampusEvent`, numeric ids, `startDate` / `endDate`.
- Registrations: `/registrations`, `userId` references the same student and `eventId` references an event. JSON Server expands the event for My Events.
- Checklists: progress is scoped by student; record ids use `studentId-procedureId`.
- Notifications: separate HTTP `NotificationService`, scoped by student. Farah's transient messages use `ToastService`.
- Announcements: one `AnnouncementService`; the announcement list and dashboard use its canonical `isRead` state.
- Lost & Found: existing CRUD and local illustrations are preserved. Free-text search is restricted to title/description; structured filters execute through JSON Server.
- All visible sample content is in English. Existing community records and summary requests/events/announcements were migrated rather than discarded.

The event registration form uses the shared profile, accepts the existing alphanumeric student number and validates university email addresses ending in `@etu.univ.tn`.
The app remains a frontend academic demo with a mock connected account; JSON Server is not an authentication system. Announcement reads and event favorites retain the source modules' single-account demo behavior.

## Dashboard

The dashboard was connected last. It calls the actual request, event, announcement, notification, service, checklist and Lost & Found services. The temporary integration-contract services were removed.

It displays:

- Active requests, registrations, unread announcements and active publications.
- Available services, required-document progress and unread notifications.
- Request-status chart and a six-month activity chart built from real API records.
- Accessible chart summaries and a chart-data table, without an additional chart dependency.
- Recent requests, student activity, upcoming events and unread announcements.

Open the dashboard again or use its Refresh overview button after changing records elsewhere.

## Routes

`/dashboard`, `/services`, `/services/:id`, `/checklist`, `/checklist/:procedureId`, `/requests`, `/requests/new`, `/requests/:id`, `/campus-life/events`, `/campus-life/events/:id`, `/campus-life/events/:id/register`, `/campus-life/my-events`, `/announcements`, `/notifications`, `/lost-found`, `/lost-found/new`, `/lost-found/mine`, `/lost-found/:id`, `/lost-found/:id/edit`, `/profile`.

Static create/manage routes precede dynamic ids. Angular component-input binding is enabled for Farah and Islem's route inputs.

## Validation

```sh
npm run build
npm test -- --watch=false
npm run check:integration
```

The test suite covers existing community features, the unified shell, shared identity, request ownership, event registration and notification chaining, checklist upsert, dashboard aggregation, and rendered navigation through 20 real routes against the merged data.
`check:integration` validates all 11 collections, ids and relationships, then exercises JSON Server reads, request/publication CRUD and local images against an in-memory copy. It does not alter `db.json`.

`db.seed.json` is the merged reference dataset. `db.json` remains the live editable data; no automatic reset runs at startup.
Inter is linked from Google Fonts with a system-font fallback. Build-time font downloading is disabled so production builds work offline.
