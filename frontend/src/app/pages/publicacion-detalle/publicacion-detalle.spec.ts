import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { PublicacionDetalleComponent } from './publicacion-detalle';
import { PublicacionesService } from '../../services/publicaciones';
import { ComentariosService } from '../../services/comentarios';
import { AuthService } from '../../services/auth';

describe('PublicacionDetalleComponent', () => {
  let component: PublicacionDetalleComponent;
  let fixture: ComponentFixture<PublicacionDetalleComponent>;

  const usuarioMock = { _id: 'user-1', nombre: 'Matías', nombreUsuario: 'portu' };
  const publicacionMock = {
    _id: 'pub-1',
    titulo: 'Post de prueba',
    descripcion: 'Contenido completo',
    createdAt: new Date().toISOString(),
    meGustas: [],
    cantidadLikes: 0,
    autor: usuarioMock,
  };

  let publicacionesServiceMock: {
    obtenerPublicacionPorId: ReturnType<typeof vi.fn>;
    darLike: ReturnType<typeof vi.fn>;
    quitarLike: ReturnType<typeof vi.fn>;
    eliminarPublicacion: ReturnType<typeof vi.fn>;
  };

  let comentariosServiceMock: {
    obtenerComentarios: ReturnType<typeof vi.fn>;
    crearComentario: ReturnType<typeof vi.fn>;
    modificarComentario: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    publicacionesServiceMock = {
      obtenerPublicacionPorId: vi.fn().mockReturnValue(of(publicacionMock)),
      darLike: vi.fn().mockReturnValue(of({})),
      quitarLike: vi.fn().mockReturnValue(of({})),
      eliminarPublicacion: vi.fn().mockReturnValue(of({})),
    };

    comentariosServiceMock = {
      obtenerComentarios: vi.fn().mockReturnValue(
        of({
          comentarios: [
            { _id: 'c1', mensaje: 'Primer comentario', modificado: false, autor: usuarioMock },
          ],
          total: 2,
          hayMas: true,
        }),
      ),
      crearComentario: vi.fn(),
      modificarComentario: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [PublicacionDetalleComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: 'pub-1' }) } },
        },
        { provide: PublicacionesService, useValue: publicacionesServiceMock },
        { provide: ComentariosService, useValue: comentariosServiceMock },
        { provide: AuthService, useValue: { usuarioActual: () => usuarioMock } },
      ],
    }).compileComponents();

    const router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(PublicacionDetalleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debería cargar la publicación y la primera página de comentarios al iniciar', () => {
    expect(publicacionesServiceMock.obtenerPublicacionPorId).toHaveBeenCalledWith('pub-1');
    expect(comentariosServiceMock.obtenerComentarios).toHaveBeenCalledWith('pub-1', 5, 0);
    expect(component.publicacion.titulo).toBe('Post de prueba');
    expect(component.comentarios.length).toBe(1);
    expect(component.hayMasComentarios).toBe(true);
  });

  it('debería agregar un comentario nuevo al inicio de la lista', () => {
    const creado = { _id: 'c-nuevo', mensaje: 'Nuevo!', modificado: false, autor: usuarioMock };
    comentariosServiceMock.crearComentario.mockReturnValue(of(creado));

    component.nuevoComentario = '  Nuevo!  ';
    component.enviarComentario();

    expect(comentariosServiceMock.crearComentario).toHaveBeenCalledWith('pub-1', 'Nuevo!');
    expect(component.comentarios[0]._id).toBe('c-nuevo');
    expect(component.nuevoComentario).toBe('');
  });

  it('debería concatenar más comentarios al paginar', () => {
    comentariosServiceMock.obtenerComentarios.mockReturnValueOnce(
      of({
        comentarios: [{ _id: 'c2', mensaje: 'Segundo', modificado: false, autor: usuarioMock }],
        total: 2,
        hayMas: false,
      }),
    );

    component.cargarComentarios(true);

    expect(component.comentarios.length).toBe(2);
    expect(component.hayMasComentarios).toBe(false);
  });

  it('debería editar un comentario propio y marcarlo como modificado', () => {
    const comentario = component.comentarios[0];
    comentariosServiceMock.modificarComentario.mockReturnValue(
      of({ ...comentario, mensaje: 'Texto editado', modificado: true }),
    );

    component.iniciarEdicion(comentario);
    component.textoEdicion = 'Texto editado';
    component.guardarEdicion(comentario);

    expect(comentariosServiceMock.modificarComentario).toHaveBeenCalledWith('c1', 'Texto editado');
    expect(component.comentarios[0].mensaje).toBe('Texto editado');
    expect(component.comentarios[0].modificado).toBe(true);
    expect(component.comentarioEditandoId).toBeNull();
  });
});