import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PublicacionesService } from '../../services/publicaciones';
import { ConfirmModalComponent } from '../../components/confirm-modal/confirm-modal';
import { PublicacionCardComponent } from '../../components/publicacion-card/publicacion-card';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-publicaciones',
  imports: [FormsModule,ConfirmModalComponent, PublicacionCardComponent],
  templateUrl: './publicaciones.html',
  styleUrl: './publicaciones.scss',
})
export class Publicaciones implements OnInit {
  publicaciones: any[] = [];
  nuevoTitulo: string = '';
  nuevaPublicacionTexto: string = '';
  usuarioActual: any;
  archivoSeleccionado: File | null = null;

  limit = 8;
  offset = 0;
  totalPublicaciones = 0;
  ordenActual = 'fecha';

  // modal de confirmacion
  mostrarModalEliminar = false;
  publicacionAEliminar: string | null = null;

  constructor(private publicacionesService: PublicacionesService,private authService: AuthService, private cdr: ChangeDetectorRef) {}

  get hayMasPublicaciones(): boolean {
    return this.publicaciones.length < this.totalPublicaciones;
  }

  ngOnInit(): void {
    this.usuarioActual = this.authService.usuarioActual();
    this.cargarPublicaciones();
  }
  
  cargarPublicaciones() {
    this.publicacionesService.obtenerPublicaciones(this.limit, this.offset, this.ordenActual)
      .subscribe({
        next: (res) => {
          this.publicaciones = res.publicaciones;
          this.totalPublicaciones = res.total;
          this.cdr.detectChanges();
        },
        error: (err) => console.error('Error al cargar publicaciones', err),
      });
  }

  cargarMasPublicaciones() {
    if (!this.hayMasPublicaciones) return;

    this.offset += this.limit;

    this.publicacionesService.obtenerPublicaciones(this.limit, this.offset, this.ordenActual)
      .subscribe({
        next: (res) => {
          this.totalPublicaciones = res.total;
          if (res.publicaciones.length > 0) {
            this.publicaciones = [...this.publicaciones, ...res.publicaciones];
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
    if (!this.nuevoTitulo.trim() || !this.nuevaPublicacionTexto.trim()) return;

    const formData = new FormData();
    formData.append('titulo', this.nuevoTitulo.trim());
    formData.append('descripcion', this.nuevaPublicacionTexto.trim());
    formData.append('autor', this.usuarioActual._id);

    if (this.archivoSeleccionado) {
      formData.append('file', this.archivoSeleccionado);
    }

    this.publicacionesService.crearPublicacion(formData).subscribe({
      next: () => {
        this.nuevoTitulo = '';
        this.nuevaPublicacionTexto = '';
        this.archivoSeleccionado = null;
        this.offset = 0;
        this.cargarPublicaciones();
      },
      error: (err) => console.error('Error al publicar', err),
    });
  }

toggleLike(publicacion: any) {
    const userId = this.usuarioActual._id;
    const yaDioLike = publicacion.meGustas.includes(userId);
    
    if (yaDioLike) {
      // filtro creando un arreglo nuevo para que se detecte el cambio rapido
      publicacion.meGustas = publicacion.meGustas.filter((id: string) => id !== userId);
      publicacion.cantidadLikes = Math.max(0, (publicacion.cantidadLikes || 0) - 1);
    } else {
      // agrego el ID creando un arreglo nuevo
      publicacion.meGustas = [...publicacion.meGustas, userId];
      publicacion.cantidadLikes = (publicacion.cantidadLikes || 0) + 1;
    }
    
    this.cdr.detectChanges();

    // hago una peticion (Silenciosa)
    if (yaDioLike) {
      this.publicacionesService.quitarLike(publicacion._id, userId).subscribe({
        error: (err) => {
          console.error('Error al quitar like, revirtiendo...', err);
          publicacion.meGustas = [...publicacion.meGustas, userId];
          publicacion.cantidadLikes += 1;
          this.cdr.detectChanges();
        }
      });
    } else {
      this.publicacionesService.darLike(publicacion._id, userId).subscribe({
        error: (err) => {
          console.error('Error al dar like, revirtiendo...', err);
          // si el servidor falla, le saco el like (revertimos)
          publicacion.meGustas = publicacion.meGustas.filter((id: string) => id !== userId);
          publicacion.cantidadLikes -= 1;
          this.cdr.detectChanges();
        }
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
      
      // filtro el arreglo para dejar todas las publicaciones menos la que borre
      this.publicaciones = this.publicaciones.filter(pub => pub._id !== idAEliminar);
      this.publicacionesService.eliminarPublicacion(idAEliminar, this.usuarioActual._id).subscribe({
        error: (err) => {
          console.error('Error al eliminar en el backend, revirtiendo...', err);
          this.cargarPublicaciones();
        }
      });
    }
    
    this.mostrarModalEliminar = false;
    this.publicacionAEliminar = null;
    this.cdr.detectChanges();
  }
}