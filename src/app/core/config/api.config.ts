import { InjectionToken } from '@angular/core';

/** Base URL of the REST API. Provided once in app.config.ts. */
export const API_URL = new InjectionToken<string>('API_URL', {
  providedIn: 'root',
  factory: () => 'http://localhost:3000',
});
