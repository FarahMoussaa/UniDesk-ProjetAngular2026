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

| Source | Commit reviewed | Integrated scope                                           |
| ------ | --------------- | ---------------------------------------------------------- |
| Anja   | `c40d49c`       | Lost & Found, profile, shared foundation                   |
| Farah  | `3569800`       | Services Hub, checklists, administrative requests, sidebar |
| Islem  | `86d040c`       | Campus Life, announcements, notifications, topbar          |

Integration was performed progressively in the dedicated branch; source branches were not modified.
The Services/Checklist/Request stage and the Campus Life stage were compiled separately before the dashboard was connected.

## One application shell

Every route uses the sidebar extracted from Farah's shell and the topbar from Islem.
There are no nested feature layouts. The topbar reads the shared profile and notification service.
Shared headers, badges, empty states, loading states, confirmation dialogs and search bars have one canonical implementation.
All modules use the shared IconComponent and one Lucide registry.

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
- All visible sample content is in English. The realistic demo dataset covers every supported status and preserves relationships across modules.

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

`db.seed.json` is the realistic reference dataset. `db.json` remains the live editable data; no automatic reset runs at startup. See [demo scenarios and reset instructions](docs/demo-data-scenarios.md).
Inter is linked from Google Fonts with a system-font fallback. Build-time font downloading is disabled so production builds work offline.

## UI updates

Displayed dates use the shared AppDatePipe (`DD/MM/YYYY`). Date fields use DateInputComponent with the same display format while keeping ISO values for JSON Server. Event schedule times remain in 24-hour format.

The dashboard places Quick Actions immediately below the header, uses consistent section gaps, and shows Recent Requests and Upcoming Events instead of the former activity/announcement sections.

Requests and announcements share PaginationComponent (6 requests or 5 announcements per page). Search/filter changes reset pagination, and result-count changes clamp the active page.

Service, event and Lost & Found cards use the same extracted `article[appCard]` component. Its compact/media variants extend the existing card styles; feature components retain their content and business actions.

Creation/editing/registration forms use the shared native ModalDialogComponent, with focus containment, Escape/backdrop close, scroll locking and disabled close while saving. A secondary `modal` router outlet keeps the current page visible. Existing standalone form URLs redirect to the correct background page plus modal, so bookmarks remain valid. Closing a dialog preserves the background route; successful saves navigate to the relevant result. Profile editing opens an inline dialog from Edit profile. Search/filter controls remain inline.

The sidebar includes Notifications. My Profile no longer includes a publications shortcut.

## Component reuse

See [the shared UI catalog and extension rules](docs/component-reuse.md). Run `npm run check:ui` to enforce shared buttons, inputs, cards and icon usage across feature templates.

## Clean code

Run `npm run check:clean` for strict TypeScript, unused symbols and targeted Angular/RxJS checks. See [the audit and corrections](docs/clean-code-audit.md) for the affected modules, files and regression coverage.

## Demo data

The refreshed dataset contains 12 students, 30 requests, 16 events, 41 registrations, 18 announcements, 33 notifications and 20 Lost & Found publications. Amine (`s1`) can see every request status, three request pages, four announcement pages and mixed publication states.

Use `npm run check:data` to validate records and relationships, `npm run test:data` for generator regression tests, and `npm run seed:refresh` to explicitly rebuild the live/reference data around today. A backup is created before each reset. See [the scenario guide](docs/demo-data-scenarios.md) for concrete URLs and cases.
