import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { DatePipe} from '@angular/common';
import { PublicacionesService } from '../../services/publicaciones'; 
import { ConfirmModalComponent } from '../../components/confirm-modal/confirm-modal';
import { AuthService } from '../../services/auth';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-mi-perfil',
  imports: [DatePipe, ConfirmModalComponent, RouterLink], 
  templateUrl: './mi-perfil.html',
  styleUrl: './mi-perfil.scss',
})
export class MiPerfil implements OnInit {
  usuarioActual: any;
  misPublicaciones: any[] = [];
  pestanaActiva: string = 'publicaciones';

  // modal de confirmacion
  mostrarModalEliminar = false;
  publicacionAEliminar: string | null = null;

  constructor(
    private publicacionesService: PublicacionesService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.usuarioActual = this.authService.usuarioActual();
    if (this.usuarioActual) {
      this.cargarMisPublicaciones();
    }
  }

  cargarMisPublicaciones() {
    // limit, offset, orden y como 4to parametro el ID del usuario actual
    this.publicacionesService.obtenerPublicaciones(3, 0, 'fecha', this.usuarioActual._id).subscribe({
      next: (res) => {
        // el backend ya filtro y limito, le asigno la respuesta
        this.misPublicaciones = res.publicaciones;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar mi perfil', err)
    });
  }

  toggleLike(publicacion: any) {
    const yaDioLike = publicacion.meGustas.includes(this.usuarioActual?._id);
    if (yaDioLike) {
      this.publicacionesService.quitarLike(publicacion._id, this.usuarioActual._id).subscribe(() => this.cargarMisPublicaciones());
    } else {
      this.publicacionesService.darLike(publicacion._id, this.usuarioActual._id).subscribe(() => this.cargarMisPublicaciones());
    }
  }

  eliminar(publicacionId: string) {
    this.publicacionAEliminar = publicacionId;
    this.mostrarModalEliminar = true;
  }

  onConfirmarEliminar(confirmado: boolean) {
    if (confirmado && this.publicacionAEliminar) {
      this.publicacionesService.eliminarPublicacion(this.publicacionAEliminar, this.usuarioActual._id).subscribe(() => {
        this.cargarMisPublicaciones();
      });
    }
    this.mostrarModalEliminar = false;
    this.publicacionAEliminar = null;
  }

  cambiarPestana(pestana: string) {
    this.pestanaActiva = pestana;
  }
}