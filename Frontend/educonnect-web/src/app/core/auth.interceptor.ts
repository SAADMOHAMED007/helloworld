import { from, switchMap } from 'rxjs';
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  if (!auth.token() || ![environment.apiBaseUrl, environment.gatewayBaseUrl]
      .some(base => request.url.startsWith(base + '/'))) return next(request);

  return from(auth.validToken()).pipe(switchMap(token =>
    next(token ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : request)
  ));
};
