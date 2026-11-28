import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideHttpClient, withFetch } from '@angular/common/http';
import {
  provideLucideIcons,
  LucideSearch,
  LucideLayoutDashboard,
  LucideUserRound,
  LucideBell,
  LucideMenu,
  LucideFileText,
  LucideCalendarDays,
} from '@lucide/angular';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withFetch()),
    provideLucideIcons(
      LucideSearch,
      LucideLayoutDashboard,
      LucideUserRound,
      LucideBell,
      LucideMenu,
      LucideFileText,
      LucideCalendarDays
    ),
  ],
};
