import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PublicacionesService } from '../../services/publicaciones';
import { ComentariosService } from '../../services/comentarios';
import { AuthService } from '../../services/auth';
import { ConfirmModalComponent } from '../../components/confirm-modal/confirm-modal';
import { ImagenFallbackDirective } from '../../directives/imagen-fallback.directive';

@Component({
  selector: 'app-publicacion-detalle',
  imports: [DatePipe, FormsModule, RouterLink,ImagenFallbackDirective, ConfirmModalComponent],
  templateUrl: './publicacion-detalle.html',
  styleUrl: './publicacion-detalle.scss',
})
export class PublicacionDetalleComponent implements OnInit {
  publicacionId = '';
  publicacion: any = null;
  usuarioActual: any = null;
  esAdmin = false;
  cargando = true;
  errorCarga = '';

  // comentarios y paginacion
  comentarios: any[] = [];
  totalComentarios = 0;
  hayMasComentarios = false;
  limit = 5;
  offset = 0;
  cargandoComentarios = false;

  // nuevo comentario
  nuevoComentario = '';
  enviandoComentario = false;
  errorComentario = '';


  mensajeError: string | null = null;

  
  comentarioEditandoId: string | null = null;
  textoEdicion = '';
  guardandoEdicion = false;

  // modal eliminar publicacion
  mostrarModalEliminar = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private publicacionesService: PublicacionesService,
    private comentariosService: ComentariosService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.usuarioActual = this.authService.usuarioActual();
    this.esAdmin = this.usuarioActual?.perfil === 'administrador';
    this.publicacionId = this.route.snapshot.paramMap.get('id') || '';

    if (!this.publicacionId) {
      this.router.navigate(['/publicaciones']);
      return;
    }

    this.cargarPublicacion();
    this.cargarComentarios();
  }

  cargarPublicacion(): void {
    this.cargando = true;
    this.publicacionesService.obtenerPublicacionPorId(this.publicacionId).subscribe({
      next: (pub) => {
        this.publicacion = pub;
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar publicación', err);
        this.errorCarga = 'No se pudo cargar la publicación.';
        this.cargando = false;
        this.cdr.detectChanges();
      },
    });
  }

  cargarComentarios(cargarMas = false): void {
    if (this.cargandoComentarios) return;
    this.cargandoComentarios = true;

    this.comentariosService
      .obtenerComentarios(this.publicacionId, this.limit, this.offset)
      .subscribe({
        next: (res) => {
          this.comentarios = cargarMas
            ? [...this.comentarios, ...res.comentarios]
            : res.comentarios;
          this.totalComentarios = res.total;
          this.hayMasComentarios = res.hayMas;
          this.offset += res.comentarios.length;
          this.cargandoComentarios = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Error al cargar comentarios', err);
          this.cargandoComentarios = false;
          this.cdr.detectChanges();
        },
      });
  }

  enviarComentario(): void {
    const mensaje = this.nuevoComentario.trim();
    if (!mensaje || this.enviandoComentario) return;

    this.enviandoComentario = true;
    this.errorComentario = '';

    this.comentariosService.crearComentario(this.publicacionId, mensaje).subscribe({
      next: (creado) => {
        this.comentarios = [creado, ...this.comentarios];
        this.totalComentarios += 1;
        this.offset += 1;
        this.nuevoComentario = '';
        this.enviandoComentario = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al crear comentario', err);
        this.errorComentario = err.error?.message || 'No se pudo enviar el comentario.';
        this.enviandoComentario = false;
        this.cdr.detectChanges();
      },
    });
  }

  iniciarEdicion(comentario: any): void {
    this.comentarioEditandoId = comentario._id;
    this.textoEdicion = comentario.mensaje;
  }

  cancelarEdicion(): void {
    this.comentarioEditandoId = null;
    this.textoEdicion = '';
  }

  guardarEdicion(comentario: any): void {
    const mensaje = this.textoEdicion.trim();
    if (!mensaje || this.guardandoEdicion) return;

    this.guardandoEdicion = true;

    this.comentariosService.modificarComentario(comentario._id, mensaje).subscribe({
      next: (actualizado) => {
        this.comentarios = this.comentarios.map((c) =>
          c._id === actualizado._id ? actualizado : c,
        );
        this.comentarioEditandoId = null;
        this.textoEdicion = '';
        this.guardandoEdicion = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.mensajeError = err.error?.message || 'No se pudo editar el comentario.';
        this.guardandoEdicion = false;
        this.cdr.detectChanges();
      },
    });
  }

  toggleLike(): void {
    if (!this.publicacion || !this.usuarioActual) return;
    const userId = this.usuarioActual._id;
    const yaDioLike = this.publicacion.meGustas.includes(userId);

    if (yaDioLike) {
      this.publicacion.meGustas = this.publicacion.meGustas.filter((id: string) => id !== userId);
      this.publicacion.cantidadLikes = Math.max(0, (this.publicacion.cantidadLikes || 0) - 1);
      this.publicacionesService.quitarLike(this.publicacion._id).subscribe({
        error: () => {
          this.publicacion.meGustas = [...this.publicacion.meGustas, userId];
          this.publicacion.cantidadLikes += 1;
          this.cdr.detectChanges();
        },
      });
    } else {
      this.publicacion.meGustas = [...this.publicacion.meGustas, userId];
      this.publicacion.cantidadLikes = (this.publicacion.cantidadLikes || 0) + 1;
      this.publicacionesService.darLike(this.publicacion._id).subscribe({
        error: () => {
          this.publicacion.meGustas = this.publicacion.meGustas.filter(
            (id: string) => id !== userId,
          );
          this.publicacion.cantidadLikes -= 1;
          this.cdr.detectChanges();
        },
      });
    }
    this.cdr.detectChanges();
  }

  onConfirmarEliminar(confirmado: boolean): void {
    this.mostrarModalEliminar = false;
    if (confirmado && this.publicacion && this.usuarioActual) {
      this.publicacionesService.eliminarPublicacion(this.publicacion._id).subscribe({
        next: () => this.router.navigate(['/publicaciones']),
        error: () => {
          this.mensajeError = 'No se pudo eliminar la publicación.';
          this.cdr.detectChanges();
        },
      });
    }
  }
}