import { Component, computed, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-navbar',
  imports: [RouterModule],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.scss'],
})
export class NavbarComponent {
  readonly authService = inject(AuthService);

  readonly tiempoRestante = computed(() => {
    const s = this.authService.segundosRestantes();
    if (s === null) return '';
    const min = Math.floor(s / 60);
    const seg = String(s % 60).padStart(2, '0');
    return `${min}:${seg}`;
  });

  readonly esAdmin = computed(
    () => this.authService.usuarioActual?.()?.perfil === 'administrador',
  );

  salir(): void {
    this.authService.cerrarSesion();
  }
}