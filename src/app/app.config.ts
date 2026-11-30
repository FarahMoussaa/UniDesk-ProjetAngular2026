import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import { API_URL } from './core/config/api.config';
import { provideRouter, withComponentInputBinding } from '@angular/router';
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
    provideZonelessChangeDetection(),
    provideRouter(routes, withComponentInputBinding()),
    { provide: API_URL, useValue: 'http://localhost:3000' },
    provideHttpClient(withFetch()),
    provideLucideIcons(
      LucideSearch,
      LucideLayoutDashboard,
      LucideUserRound,
      LucideBell,
      LucideMenu,
      LucideFileText,
      LucideCalendarDays,
    ),
  ],
};
