import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';

export const adminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const usuario = authService.usuarioActual();

  if (usuario && usuario.perfil === 'administrador') {
    return true;
  }

  return router.createUrlTree(['/publicaciones']);
};