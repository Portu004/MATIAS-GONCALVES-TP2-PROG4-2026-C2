import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MiPerfil } from './mi-perfil';
import { PublicacionesService } from '../../services/publicaciones';
import { AuthService } from '../../services/auth';

describe('MiPerfil', () => {
  let component: MiPerfil;
  let fixture: ComponentFixture<MiPerfil>;
  let publicacionesServiceMock: {
    obtenerPublicaciones: ReturnType<typeof vi.fn>;
    darLike: ReturnType<typeof vi.fn>;
    quitarLike: ReturnType<typeof vi.fn>;
    eliminarPublicacion: ReturnType<typeof vi.fn>;
  };

  const mockUser = {
    _id: 'user-1',
    nombre: 'Matías',
    apellido: 'Gonçalves',
    nombreUsuario: 'portu',
    correo: 'matias@orbit.com',
    perfil: 'usuario',
  };

  beforeEach(async () => {
    publicacionesServiceMock = {
      obtenerPublicaciones: vi.fn().mockReturnValue(of({ total: 0, publicaciones: [] })),
      darLike: vi.fn().mockReturnValue(of({})),
      quitarLike: vi.fn().mockReturnValue(of({})),
      eliminarPublicacion: vi.fn().mockReturnValue(of({})),
    };

    await TestBed.configureTestingModule({
      imports: [MiPerfil],
      providers: [
        provideRouter([]),
        { provide: PublicacionesService, useValue: publicacionesServiceMock },
        { provide: AuthService, useValue: { usuarioActual: signal(mockUser) } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MiPerfil);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debería cargar las últimas 3 publicaciones del usuario al iniciar', () => {
    expect(publicacionesServiceMock.obtenerPublicaciones).toHaveBeenCalledWith(
      3,
      0,
      'fecha',
      'user-1',
    );
  });

  it('toggleLike debería llamar a darLike o quitarLike según corresponda', () => {
    component.toggleLike({ _id: 'pub-1', meGustas: [] });
    expect(publicacionesServiceMock.darLike).toHaveBeenCalledWith('pub-1');

    component.toggleLike({ _id: 'pub-2', meGustas: ['user-1'] });
    expect(publicacionesServiceMock.quitarLike).toHaveBeenCalledWith('pub-2');
  });

  it('onConfirmarEliminar(true) debería eliminar la publicación y recargar', () => {
    component.eliminar('pub-1');
    expect(component.mostrarModalEliminar).toBe(true);

    component.onConfirmarEliminar(true);

    expect(publicacionesServiceMock.eliminarPublicacion).toHaveBeenCalledWith('pub-1');
    expect(component.mostrarModalEliminar).toBe(false);
    expect(component.publicacionAEliminar).toBeNull();
  });

  it('debería setear mensajeError si falla la eliminación', () => {
    publicacionesServiceMock.eliminarPublicacion.mockReturnValue(
      throwError(() => new Error('Error 500')),
    );

    component.eliminar('pub-1');
    component.onConfirmarEliminar(true);

    expect(component.mensajeError).toBe('No se pudo eliminar la publicación.');
  });
});