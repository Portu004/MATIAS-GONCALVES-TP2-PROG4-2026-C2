import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.obtenerToken();

  const reqConToken = token
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      })
    : req;

  return next(reqConToken).pipe(
    catchError((error: HttpErrorResponse) => {
      const esAuthPublico =
        req.url.includes('/auth/login') || req.url.includes('/auth/registro');

      if (error.status === 401 && !esAuthPublico) {
        authService.cerrarSesion();
      }

      return throwError(() => error);
    }),
  );
};