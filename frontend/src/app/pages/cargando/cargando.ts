import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-cargando',
  imports: [],
  templateUrl: './cargando.html',
  styleUrl: './cargando.scss',
})
export class CargandoComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly DURACION_MINIMA_MS = 1500;

  errorConexion = signal(false);

  ngOnInit(): void {
    this.verificarSesion();
  }

  verificarSesion(): void {
    this.errorConexion.set(false);
    const inicio = Date.now();
    const volverA = this.route.snapshot.queryParamMap.get('volverA');
    const destino =
      volverA?.startsWith('/') && !volverA.startsWith('//')
        ? volverA
        : '/publicaciones';

    const ejecutarConDelay = (accion: () => void) => {
      const transcurrido = Date.now() - inicio;
      const restante = Math.max(0, this.DURACION_MINIMA_MS - transcurrido);
      setTimeout(accion, restante);
    };

    if (!this.authService.estaAutenticado()) {
      ejecutarConDelay(() => this.router.navigate(['/login']));
      return;
    }

    this.authService.autorizar().subscribe({
      next: () => {
        ejecutarConDelay(() => this.router.navigateByUrl(destino));
      },
      error: (err) => {
        if (err?.status === 401) {
          ejecutarConDelay(() => this.authService.cerrarSesion());
        } else if (err?.status === 403) {
          ejecutarConDelay(() => {
            this.authService.cerrarSesion();
            this.router.navigate(['/login'], {
              queryParams: { motivo: 'deshabilitada' },
            });
          });
        } else {
          this.errorConexion.set(true);
        }
      },
    });
  }
}