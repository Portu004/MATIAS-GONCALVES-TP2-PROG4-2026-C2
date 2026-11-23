import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PublicacionesService } from '../../services/publicaciones';
import { ConfirmModalComponent } from '../../components/confirm-modal/confirm-modal';
import { PublicacionCardComponent } from '../../components/publicacion-card/publicacion-card';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-publicaciones',
  imports: [FormsModule, ConfirmModalComponent, PublicacionCardComponent],
  templateUrl: './publicaciones.html',
  styleUrl: './publicaciones.scss',
})
export class Publicaciones implements OnInit {
  publicaciones: any[] = [];
  nuevoTitulo: string = '';
  errorTitulo = '';
  errorDescripcion = '';
  nuevaPublicacionTexto: string = '';
  usuarioActual: any;
  archivoSeleccionado: File | null = null;

  limit = 8;
  offset = 0;
  totalPublicaciones = 0;
  ordenActual = 'fecha';

  mostrarModalEliminar = false;
  publicacionAEliminar: string | null = null;
  mensajeError: string | null = null;

  esAdmin = false;

  constructor(
    private publicacionesService: PublicacionesService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
  ) {}

  get hayMasPublicaciones(): boolean {
    return this.publicaciones.length < this.totalPublicaciones;
  }

  ngOnInit(): void {
    this.usuarioActual = this.authService.usuarioActual();
    this.esAdmin = this.usuarioActual?.perfil === 'administrador';
    this.cargarPublicaciones();
  }

  cargarPublicaciones() {
    this.publicacionesService.obtenerPublicaciones(this.limit, 0, this.ordenActual).subscribe({
      next: (res) => {
        this.publicaciones = res.publicaciones;
        this.totalPublicaciones = res.total;
        this.offset = this.publicaciones.length;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar publicaciones', err),
    });
  }

  cargarMasPublicaciones() {
    if (!this.hayMasPublicaciones) return;

    this.publicacionesService
      .obtenerPublicaciones(this.limit, this.publicaciones.length, this.ordenActual)
      .subscribe({
        next: (res) => {
          this.totalPublicaciones = res.total;
          if (res.publicaciones.length > 0) {
            this.publicaciones = [...this.publicaciones, ...res.publicaciones];
            this.offset = this.publicaciones.length;
            this.cdr.detectChanges();
          }
        },
        error: (err) => console.error('Error al cargar más publicaciones', err),
      });
  }

  cambiarOrden(nuevoOrden: string) {
    this.ordenActual = nuevoOrden;
    this.offset = 0;
    this.cargarPublicaciones();
  }

  alSeleccionarArchivo(event: any) {
    this.archivoSeleccionado = event.target.files[0];
  }

  publicar() {
    this.errorTitulo = '';
    this.errorDescripcion = '';

    if (!this.nuevoTitulo.trim()) {
      this.errorTitulo = 'Debés ingresar un título para poder publicar.';
    }

    if (!this.nuevaPublicacionTexto.trim()) {
      this.errorDescripcion = 'Debés escribir una descripción para poder publicar.';
    }

    if (this.errorTitulo || this.errorDescripcion) {
      return;
    }

    const formData = new FormData();
    formData.append('titulo', this.nuevoTitulo.trim());
    formData.append('descripcion', this.nuevaPublicacionTexto.trim());

    if (this.archivoSeleccionado) {
      formData.append('file', this.archivoSeleccionado);
    }

    this.publicacionesService.crearPublicacion(formData).subscribe({
      next: () => {
        this.nuevoTitulo = '';
        this.nuevaPublicacionTexto = '';
        this.archivoSeleccionado = null;
        this.errorTitulo = '';
        this.errorDescripcion = '';
        this.offset = 0;
        this.cargarPublicaciones();
      },
      error: (err) => {
        this.mensajeError =
          err?.status === 413
          ? 'La imagen supera el máximo de 5 MB.'
          : err.error?.message || 'No se pudo crear la publicación. Revisá los datos o la imagen.';
        this.cdr.detectChanges();
      },
    });
  }

  toggleLike(publicacion: any) {
    const userId = this.usuarioActual._id;
    const yaDioLike = publicacion.meGustas.includes(userId);

    if (yaDioLike) {
      publicacion.meGustas = publicacion.meGustas.filter((id: string) => id !== userId);
      publicacion.cantidadLikes = Math.max(0, (publicacion.cantidadLikes || 0) - 1);
    } else {
      publicacion.meGustas = [...publicacion.meGustas, userId];
      publicacion.cantidadLikes = (publicacion.cantidadLikes || 0) + 1;
    }

    this.cdr.detectChanges();

    if (yaDioLike) {
      this.publicacionesService.quitarLike(publicacion._id).subscribe({
        error: () => {
          publicacion.meGustas = [...publicacion.meGustas, userId];
          publicacion.cantidadLikes += 1;
          this.cdr.detectChanges();
        },
      });
    } else {
      this.publicacionesService.darLike(publicacion._id).subscribe({
        error: () => {
          publicacion.meGustas = publicacion.meGustas.filter((id: string) => id !== userId);
          publicacion.cantidadLikes -= 1;
          this.cdr.detectChanges();
        },
      });
    }
  }

  eliminar(publicacionId: string) {
    this.publicacionAEliminar = publicacionId;
    this.mostrarModalEliminar = true;
  }

  onConfirmarEliminar(confirmado: boolean) {
    if (confirmado && this.publicacionAEliminar) {
      const idAEliminar = this.publicacionAEliminar;

      this.publicaciones = this.publicaciones.filter((pub) => pub._id !== idAEliminar);
      this.totalPublicaciones = Math.max(0, this.totalPublicaciones - 1);

      this.publicacionesService.eliminarPublicacion(idAEliminar).subscribe({
        error: () => {
          this.mensajeError = 'No se pudo eliminar la publicación.';
          this.cargarPublicaciones();
        },
      });
    }

    this.mostrarModalEliminar = false;
    this.publicacionAEliminar = null;
    this.cdr.detectChanges();
  }
}