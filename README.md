# ProjetAngular

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.2.1.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.


## UniDesk — Developer 3 implementation

Run `npm install`, then `npm run db` (port 3000) and `npm start` in separate terminals.
The mock connected student is `s1`; no authentication backend is introduced.

Audit of execution plan v2:
- Phase 0 and shared foundation already existed: CSR, HttpClient, JSON Server 0.17.4, Lucide, tokens, shell, reusable UI, pipe and directive.
- Lost & Found list, filters and detail already existed. Completed create/edit Reactive Forms, date and URL validation, personal publications, confirmed deletion and recovered/returned actions.
- Completed profile card and editable profile form, with the publication management shortcut inside the profile card. Recent activity is displayed on the dashboard only.
- Completed dashboard statistics, activity, upcoming events, recent requests and quick actions using injectable service contracts.
- Added lazy routes, enabled navigation and corrected HTTP error propagation, end-date filtering and publication timestamps.
- Added tests for forms, ownership, management actions, aggregation, unread counts, dates and route precedence.

Integration: `core/services/integration-contracts.service.ts` contains temporary read-only RequestService, EventService and AnnouncementService adapters for existing db.json collections. Replace them with Developer 1/2 services when those modules arrive. Services, requests, campus-life, announcements and notifications screens are intentionally not implemented here; their links currently reach the not-found page.

Publication editing is restricted in the mock UI to the connected student's records. JSON Server supplies no production authentication or authorization.
Inter remains linked in index.html; font inlining is disabled for reproducible builds without Google Fonts network access. The browser uses the configured system fallback when offline.

Verification: `npm run build` and `npm test -- --watch=false`.
