import { Routes } from '@angular/router';
import { HomePageComponent } from './shared/components/home/home-page.component';
import { NotFoundPageComponent } from './shared/components/home/not-found-page.component';

export const routes: Routes = [
  { path: '', component: HomePageComponent },
  // Feature routes (Lost & Found, Dashboard, Profile) are added in Phase 2-4.
  { path: '**', component: NotFoundPageComponent },
];
