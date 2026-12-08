import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';
const requestForm = () =>
  import('./features/request-tracking/request-create-page.component').then(
    (m) => m.RequestCreatePageComponent,
  );
const publicationForm = () =>
  import('./features/lost-found/pages/publication-form/publication-form.page').then(
    (m) => m.PublicationFormPage,
  );
const registrationForm = () =>
  import('./features/campus-life/event-registration/event-registration').then(
    (m) => m.EventRegistration,
  );
function formUrl(background: string[], modal: string[], queryParams: Record<string, unknown>) {
  return inject(Router).createUrlTree([{ outlets: { primary: background, modal } }], {
    queryParams,
  });
}
export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'dashboard',
    title: 'UniDesk',
    loadComponent: () => import('./features/dashboard/dashboard.page').then((m) => m.DashboardPage),
  },
  {
    path: 'services',
    title: 'UniDesk',
    loadComponent: () =>
      import('./features/services-hub/services-hub-page.component').then(
        (m) => m.ServicesHubPageComponent,
      ),
  },
  {
    path: 'services/:id',
    title: 'UniDesk',
    loadComponent: () =>
      import('./features/services-hub/service-detail-page.component').then(
        (m) => m.ServiceDetailPageComponent,
      ),
  },
  {
    path: 'checklist',
    title: 'UniDesk',
    loadComponent: () =>
      import('./features/document-checklist/checklist-hub-page.component').then(
        (m) => m.ChecklistHubPageComponent,
      ),
  },
  {
    path: 'checklist/:procedureId',
    title: 'UniDesk',
    loadComponent: () =>
      import('./features/document-checklist/checklist-page.component').then(
        (m) => m.ChecklistPageComponent,
      ),
  },
  {
    path: 'requests',
    title: 'UniDesk',
    loadComponent: () =>
      import('./features/request-tracking/requests-list-page.component').then(
        (m) => m.RequestsListPageComponent,
      ),
  },
  {
    path: 'requests/new',
    pathMatch: 'full',
    redirectTo: ({ queryParams }) => formUrl(['requests'], ['requests', 'new'], queryParams),
  },
  {
    path: 'requests/:id',
    title: 'UniDesk',
    loadComponent: () =>
      import('./features/request-tracking/request-detail-page.component').then(
        (m) => m.RequestDetailPageComponent,
      ),
  },
  {
    path: 'lost-found',
    title: 'UniDesk',
    loadComponent: () =>
      import('./features/lost-found/pages/lost-found-list/lost-found-list.page').then(
        (m) => m.LostFoundListPage,
      ),
  },
  {
    path: 'lost-found/new',
    pathMatch: 'full',
    redirectTo: ({ queryParams }) => formUrl(['lost-found'], ['lost-found', 'new'], queryParams),
  },
  {
    path: 'lost-found/mine',
    title: 'UniDesk',
    loadComponent: () =>
      import('./features/lost-found/pages/my-publications/my-publications.page').then(
        (m) => m.MyPublicationsPage,
      ),
  },
  {
    path: 'lost-found/:id/edit',
    pathMatch: 'full',
    redirectTo: ({ params, queryParams }) =>
      formUrl(['lost-found', 'mine'], ['lost-found', params['id'], 'edit'], queryParams),
  },
  {
    path: 'lost-found/:id',
    title: 'UniDesk',
    loadComponent: () =>
      import('./features/lost-found/pages/item-detail/item-detail.page').then(
        (m) => m.ItemDetailPage,
      ),
  },
  {
    path: 'profile',
    title: 'UniDesk',
    loadComponent: () => import('./features/profile/profile.page').then((m) => m.ProfilePage),
  },
  {
    path: 'campus-life',
    title: 'UniDesk',
    children: [
      { path: '', redirectTo: 'events', pathMatch: 'full' },
      {
        path: 'events',
        loadComponent: () =>
          import('./features/campus-life/event-list/event-list').then((m) => m.EventList),
      },
      {
        path: 'my-events',
        loadComponent: () =>
          import('./features/campus-life/my-events/my-events').then((m) => m.MyEvents),
      },
      {
        path: 'events/:id/register',
        pathMatch: 'full',
        redirectTo: ({ params, queryParams }) =>
          formUrl(
            ['campus-life', 'events', params['id']],
            ['campus-life', 'events', params['id'], 'register'],
            queryParams,
          ),
      },
      {
        path: 'events/:id',
        loadComponent: () =>
          import('./features/campus-life/event-details/event-details').then((m) => m.EventDetails),
      },
    ],
  },
  {
    path: 'announcements',
    title: 'UniDesk',
    loadComponent: () =>
      import('./features/announcements/announcement-list/announcement-list').then(
        (m) => m.AnnouncementList,
      ),
  },
  {
    path: 'notifications',
    title: 'UniDesk',
    loadComponent: () =>
      import('./features/notifications/notification-center/notification-center').then(
        (m) => m.NotificationCenter,
      ),
  },
  { path: 'requests/new', outlet: 'modal', loadComponent: requestForm },
  { path: 'lost-found/new', outlet: 'modal', loadComponent: publicationForm },
  { path: 'lost-found/:id/edit', outlet: 'modal', loadComponent: publicationForm },
  { path: 'campus-life/events/:id/register', outlet: 'modal', loadComponent: registrationForm },
  {
    path: '**',
    title: 'UniDesk',
    loadComponent: () =>
      import('./shared/components/pages/not-found/not-found-page.component').then(
        (m) => m.NotFoundPageComponent,
      ),
  },
];
