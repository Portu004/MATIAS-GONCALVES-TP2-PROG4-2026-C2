import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Publicaciones } from './publicaciones';
import { PublicacionesService } from '../../services/publicaciones';
import { AuthService } from '../../services/auth';

describe('Publicaciones', () => {
  let component: Publicaciones;
  let fixture: ComponentFixture<Publicaciones>;
  let publicacionesServiceMock: {
    obtenerPublicaciones: ReturnType<typeof vi.fn>;
    crearPublicacion: ReturnType<typeof vi.fn>;
    darLike: ReturnType<typeof vi.fn>;
    quitarLike: ReturnType<typeof vi.fn>;
    eliminarPublicacion: ReturnType<typeof vi.fn>;
  };

  const mockUser = { _id: 'user-1', nombreUsuario: 'portu' };

  beforeEach(async () => {
    publicacionesServiceMock = {
      obtenerPublicaciones: vi.fn().mockReturnValue(of({ total: 0, publicaciones: [] })),
      crearPublicacion: vi.fn().mockReturnValue(of({})),
      darLike: vi.fn().mockReturnValue(of({})),
      quitarLike: vi.fn().mockReturnValue(of({})),
      eliminarPublicacion: vi.fn().mockReturnValue(of({})),
    };

    await TestBed.configureTestingModule({
      imports: [Publicaciones],
      providers: [
        provideRouter([]),
        { provide: PublicacionesService, useValue: publicacionesServiceMock },
        { provide: AuthService, useValue: { usuarioActual: signal(mockUser) } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Publicaciones);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debería cargar publicaciones al iniciar', () => {
    expect(publicacionesServiceMock.obtenerPublicaciones).toHaveBeenCalledWith(8, 0, 'fecha');
  });

  it('cambiarOrden debería actualizar ordenActual y recargar desde offset 0', () => {
    component.cambiarOrden('likes');

    expect(component.ordenActual).toBe('likes');
    expect(publicacionesServiceMock.obtenerPublicaciones).toHaveBeenLastCalledWith(8, 0, 'likes');
  });

  it('publicar debería enviar FormData con título y descripción y limpiar el formulario', () => {
    component.nuevoTitulo = '  Título nuevo  ';
    component.nuevaPublicacionTexto = '  Contenido  ';

    component.publicar();

    expect(publicacionesServiceMock.crearPublicacion).toHaveBeenCalledTimes(1);
    const formData: FormData = publicacionesServiceMock.crearPublicacion.mock.calls[0][0];
    expect(formData.get('titulo')).toBe('Título nuevo');
    expect(formData.get('descripcion')).toBe('Contenido');
    expect(formData.get('autor')).toBeNull();
    expect(component.nuevoTitulo).toBe('');
    expect(component.nuevaPublicacionTexto).toBe('');
  });

  it('toggleLike debería revertir el like optimista si el backend falla', () => {
    publicacionesServiceMock.darLike.mockReturnValue(throwError(() => new Error('Error')));
    const post = { _id: 'pub-1', meGustas: [] as string[], cantidadLikes: 0 };

    component.toggleLike(post);

    expect(post.meGustas).toEqual([]);
    expect(post.cantidadLikes).toBe(0);
  });

  it('onConfirmarEliminar(true) debería quitar la publicación de la lista y llamar al servicio', () => {
    const pubBase = {
      titulo: 'Título',
      descripcion: 'Desc',
      createdAt: new Date().toISOString(),
      meGustas: [],
      cantidadLikes: 0,
      autor: { _id: 'user-1', nombre: 'Matías', apellido: 'Gonçalves', correo: 'm@orbit.com', imagenPerfilUrl: '' },
    };
    component.publicaciones = [
      { _id: 'pub-1', ...pubBase },
      { _id: 'pub-2', ...pubBase },
    ];
    component.totalPublicaciones = 2;

    component.eliminar('pub-1');
    component.onConfirmarEliminar(true);

    expect(component.publicaciones.map((p) => p._id)).toEqual(['pub-2']);
    expect(component.totalPublicaciones).toBe(1);
    expect(publicacionesServiceMock.eliminarPublicacion).toHaveBeenCalledWith('pub-1');
  });
});