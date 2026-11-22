import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';

export const authGuard: CanActivateFn = (_route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.estaAutenticado()) {
    return router.createUrlTree(['/login']);
  }

  if (!authService.sesionVerificada()) {
    return router.createUrlTree(['/cargando'], {
      queryParams: { volverA: state.url },
    });
  }

  return true;
};