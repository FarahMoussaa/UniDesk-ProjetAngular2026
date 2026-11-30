import { Routes } from '@angular/router';
export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'services',
    title: 'Services | UniDesk',
    loadComponent: () =>
      import('./features/services-hub/services-hub-page.component').then(
        (m) => m.ServicesHubPageComponent,
      ),
  },
  {
    path: 'services/:id',
    title: 'Service details | UniDesk',
    loadComponent: () =>
      import('./features/services-hub/service-detail-page.component').then(
        (m) => m.ServiceDetailPageComponent,
      ),
  },
  {
    path: 'checklist',
    title: 'Document Checklist | UniDesk',
    loadComponent: () =>
      import('./features/document-checklist/checklist-hub-page.component').then(
        (m) => m.ChecklistHubPageComponent,
      ),
  },
  {
    path: 'checklist/:procedureId',
    title: 'Checklist | UniDesk',
    loadComponent: () =>
      import('./features/document-checklist/checklist-page.component').then(
        (m) => m.ChecklistPageComponent,
      ),
  },
  {
    path: 'requests',
    title: 'My Requests | UniDesk',
    loadComponent: () =>
      import('./features/request-tracking/requests-list-page.component').then(
        (m) => m.RequestsListPageComponent,
      ),
  },
  {
    path: 'requests/new',
    title: 'New request | UniDesk',
    loadComponent: () =>
      import('./features/request-tracking/request-create-page.component').then(
        (m) => m.RequestCreatePageComponent,
      ),
  },
  {
    path: 'requests/:id',
    title: 'Request details | UniDesk',
    loadComponent: () =>
      import('./features/request-tracking/request-detail-page.component').then(
        (m) => m.RequestDetailPageComponent,
      ),
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard.page').then((m) => m.DashboardPage),
  },
  {
    path: 'lost-found',
    loadComponent: () =>
      import('./features/lost-found/pages/lost-found-list/lost-found-list.page').then(
        (m) => m.LostFoundListPage,
      ),
  },
  {
    path: 'lost-found/new',
    loadComponent: () =>
      import('./features/lost-found/pages/publication-form/publication-form.page').then(
        (m) => m.PublicationFormPage,
      ),
  },
  {
    path: 'lost-found/mine',
    loadComponent: () =>
      import('./features/lost-found/pages/my-publications/my-publications.page').then(
        (m) => m.MyPublicationsPage,
      ),
  },
  {
    path: 'lost-found/:id/edit',
    loadComponent: () =>
      import('./features/lost-found/pages/publication-form/publication-form.page').then(
        (m) => m.PublicationFormPage,
      ),
  },
  {
    path: 'lost-found/:id',
    loadComponent: () =>
      import('./features/lost-found/pages/item-detail/item-detail.page').then(
        (m) => m.ItemDetailPage,
      ),
  },
  {
    path: 'profile',
    loadComponent: () => import('./features/profile/profile.page').then((m) => m.ProfilePage),
  },
  {
    path: 'campus-life',
    title: 'Campus Life | UniDesk',
    children: [
      { path: '', redirectTo: 'events', pathMatch: 'full' },
      {
        path: 'events',
        loadComponent: () =>
          import('./features/campus-life/event-list/event-list').then((m) => m.EventList),
      },
      {
        path: 'my-events',
        title: 'My Events | UniDesk',
        loadComponent: () =>
          import('./features/campus-life/my-events/my-events').then((m) => m.MyEvents),
      },
      {
        path: 'events/:id', // :id est un paramètre de route
        loadComponent: () =>
          import('./features/campus-life/event-details/event-details').then((m) => m.EventDetails),
      },
      {
        path: 'events/:id/register',
        title: 'Registration | UniDesk',
        loadComponent: () =>
          import('./features/campus-life/event-registration/event-registration').then(
            (m) => m.EventRegistration,
          ),
      },
    ],
  },
  {
    path: 'announcements',
    title: 'Announcements | UniDesk',
    loadComponent: () =>
      import('./features/announcements/announcement-list/announcement-list').then(
        (m) => m.AnnouncementList,
      ),
  },
  {
    path: 'notifications',
    title: 'Notifications | UniDesk',
    loadComponent: () =>
      import('./features/notifications/notification-center/notification-center').then(
        (m) => m.NotificationCenter,
      ),
  },

  {
    path: '**',
    loadComponent: () =>
      import('./shared/components/pages/not-found/not-found-page.component').then(
        (m) => m.NotFoundPageComponent,
      ),
  },
];
