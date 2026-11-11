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
    this.publicacionesService.obtenerPublicaciones(50, 0, 'fecha').subscribe({
      next: (res) => {
        // filtro para que el autor coincida con mi ID
      this.misPublicaciones = res.publicaciones
          .filter((post: any) => post.autor._id === this.usuarioActual._id)
          .slice(0, 3);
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