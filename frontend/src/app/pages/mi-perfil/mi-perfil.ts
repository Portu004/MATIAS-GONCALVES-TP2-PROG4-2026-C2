import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { DatePipe } from '@angular/common';
import { PublicacionesService } from '../../services/publicaciones';
import { ConfirmModalComponent } from '../../components/confirm-modal/confirm-modal';
import { AuthService } from '../../services/auth';
import { RouterLink } from '@angular/router';
import { TruncarTextoPipe } from '../../pipes/truncar-texto.pipe';

@Component({
  selector: 'app-mi-perfil',
  imports: [DatePipe, ConfirmModalComponent, RouterLink,TruncarTextoPipe],
  templateUrl: './mi-perfil.html',
  styleUrl: './mi-perfil.scss',
})
export class MiPerfil implements OnInit {
  usuarioActual: any;
  misPublicaciones: any[] = [];

  mostrarModalEliminar = false;
  publicacionAEliminar: string | null = null;
  mensajeError: string | null = null;

  constructor(
    private publicacionesService: PublicacionesService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.usuarioActual = this.authService.usuarioActual();
    if (this.usuarioActual) {
      this.cargarMisPublicaciones();
    }
  }

  cargarMisPublicaciones() {
    this.publicacionesService
      .obtenerPublicaciones(3, 0, 'fecha', this.usuarioActual._id)
      .subscribe({
        next: (res) => {
          this.misPublicaciones = res.publicaciones;
          this.cdr.detectChanges();
        },
        error: () => {
          this.mensajeError = 'No se pudieron cargar tus publicaciones.';
          this.cdr.detectChanges();
        },
      });
  }

  toggleLike(publicacion: any) {
    const yaDioLike = publicacion.meGustas.includes(this.usuarioActual?._id);
    const peticion$ = yaDioLike
      ? this.publicacionesService.quitarLike(publicacion._id)
      : this.publicacionesService.darLike(publicacion._id);

    peticion$.subscribe({
      next: () => this.cargarMisPublicaciones(),
      error: () => {
        this.mensajeError = 'No se pudo actualizar el me gusta.';
        this.cdr.detectChanges();
      },
    });
  }

  eliminar(publicacionId: string) {
    this.publicacionAEliminar = publicacionId;
    this.mostrarModalEliminar = true;
  }

  onConfirmarEliminar(confirmado: boolean) {
    if (confirmado && this.publicacionAEliminar) {
      this.publicacionesService.eliminarPublicacion(this.publicacionAEliminar).subscribe({
        next: () => this.cargarMisPublicaciones(),
        error: () => {
          this.mensajeError = 'No se pudo eliminar la publicación.';
          this.cdr.detectChanges();
        },
      });
    }
    this.mostrarModalEliminar = false;
    this.publicacionAEliminar = null;
  }
}