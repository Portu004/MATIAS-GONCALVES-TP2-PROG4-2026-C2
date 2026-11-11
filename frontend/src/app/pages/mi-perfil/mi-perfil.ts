import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { DatePipe, NgStyle } from '@angular/common';
import { PublicacionesService } from '../../services/publicaciones'; 
import { ConfirmModalComponent } from '../../components/confirm-modal/confirm-modal';

@Component({
  selector: 'app-mi-perfil',
  imports: [DatePipe, NgStyle, ConfirmModalComponent], 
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
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const userStr = localStorage.getItem('usuario_logueado');
    if (userStr) {
      this.usuarioActual = JSON.parse(userStr);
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