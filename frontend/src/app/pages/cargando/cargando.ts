import { Component, OnInit, inject } from '@angular/core';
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

  ngOnInit(): void {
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
      error: () => {
        ejecutarConDelay(() => this.authService.cerrarSesion());
      },
    });
  }
}