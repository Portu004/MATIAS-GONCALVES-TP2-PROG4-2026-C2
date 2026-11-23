import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login';
import { RegistroComponent } from './pages/registro/registro';
import { Publicaciones } from './pages/publicaciones/publicaciones';
import { MiPerfil } from './pages/mi-perfil/mi-perfil';
import { authGuard } from './guards/auth.guard';
import { publicGuard } from './guards/public.guard';
import { adminGuard } from './guards/admin.guard';
import { CargandoComponent } from './pages/cargando/cargando';
import { PublicacionDetalleComponent } from './pages/publicacion-detalle/publicacion-detalle';


export const routes: Routes = [
  { path: 'cargando', component: CargandoComponent },
  { path: 'login', component: LoginComponent, canActivate: [publicGuard] },
  { path: 'registro', component: RegistroComponent, canActivate: [publicGuard] },
  { path: 'publicaciones', component: Publicaciones, canActivate: [authGuard] },
  { path: 'publicaciones/:id', component: PublicacionDetalleComponent, canActivate: [authGuard] },
  { path: 'mi-perfil', component: MiPerfil, canActivate: [authGuard] },
  {
    path: 'dashboard/usuarios',
    loadComponent: () =>
      import('./pages/dashboard-usuarios/dashboard-usuarios').then(
        (m) => m.DashboardUsuariosComponent,
      ),
    canActivate: [authGuard, adminGuard],
  },
  {
    path: 'dashboard/estadisticas',
    loadComponent: () =>
      import('./pages/dashboard-estadisticas/dashboard-estadisticas').then(
        (m) => m.DashboardEstadisticasComponent,
      ),
    canActivate: [authGuard, adminGuard],
  },
  { path: '', redirectTo: '/cargando', pathMatch: 'full' },
  { path: '**', redirectTo: '/cargando' },
];