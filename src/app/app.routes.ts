import { Routes } from '@angular/router';
export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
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
    path: '**',
    loadComponent: () =>
      import('./shared/components/pages/not-found/not-found-page.component').then(
        (m) => m.NotFoundPageComponent,
      ),
  },
];
