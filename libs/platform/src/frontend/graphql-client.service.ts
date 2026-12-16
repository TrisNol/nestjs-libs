import { HttpClient } from '@angular/common/http';
import { Inject, Injectable, InjectionToken } from '@angular/core';
import { map, Observable } from 'rxjs';

export const PLATFORM_GRAPHQL_ENDPOINT = new InjectionToken<string>(
  'PLATFORM_GRAPHQL_ENDPOINT',
  {
    providedIn: 'root',
    factory: () => '/graphql',
  },
);

interface GraphqlResponse<T> {
  data?: T;
  errors?: Array<{ message: string }>;
}

@Injectable({ providedIn: 'root' })
export class PlatformGraphqlClient {
  constructor(
    private readonly http: HttpClient,
    @Inject(PLATFORM_GRAPHQL_ENDPOINT) private readonly endpoint: string,
  ) {}

  request<T>(
    query: string,
    variables?: Record<string, unknown>,
  ): Observable<T> {
    return this.http
      .post<GraphqlResponse<T>>(this.endpoint, { query, variables })
      .pipe(
        map((response) => {
          if (response.errors?.length) {
            throw new Error(
              response.errors.map((error) => error.message).join('; '),
            );
          }
          if (!response.data) {
            throw new Error('The GraphQL API returned no data.');
          }
          return response.data;
        }),
      );
  }
}
