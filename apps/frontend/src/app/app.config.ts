import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { PLATFORM_GRAPHQL_ENDPOINT } from '@workspace/platform/frontend';
import { appRoutes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(appRoutes),
    provideHttpClient(withXhr()),
    {
      provide: PLATFORM_GRAPHQL_ENDPOINT,
      useValue: 'http://localhost:3000/graphql',
    },
  ],
};
