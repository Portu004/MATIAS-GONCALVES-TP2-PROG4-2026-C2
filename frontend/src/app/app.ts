import { Component } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { NavbarComponent } from './components/navbar/navbar';
import { ConfirmModalComponent } from './components/confirm-modal/confirm-modal';
import { AuthService } from './services/auth';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavbarComponent, ConfirmModalComponent],
  templateUrl: './app.html',
  styleUrls: ['./app.scss'],
})
export class App {
  mostrarNavbar = false;

  constructor(
    private router: Router,
    public authService: AuthService,
  ) {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        const url = event.urlAfterRedirects;
        this.mostrarNavbar = !(
          url.includes('/login') ||
          url.includes('/registro') ||
          url.includes('/cargando')
        );
      });
  }

  responderAvisoSesion(extender: boolean): void {
    if (extender) {
      this.authService.refrescar().subscribe({
        error: () => this.authService.cerrarSesion(),
      });
    } else {
      this.authService.ocultarAvisoSesion();
    }
  }
}