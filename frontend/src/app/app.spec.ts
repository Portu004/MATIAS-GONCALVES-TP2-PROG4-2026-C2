import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { App } from './app';
import { AuthService } from './services/auth';

describe('App', () => {
  let authServiceMock: {
    usuarioActual: ReturnType<typeof signal<any>>;
    mostrarAvisoSesion: ReturnType<typeof signal<boolean>>;
    segundosRestantes: ReturnType<typeof signal<number | null>>;
    estaAutenticado: ReturnType<typeof vi.fn>;
    refrescar: ReturnType<typeof vi.fn>;
    cerrarSesion: ReturnType<typeof vi.fn>;
    ocultarAvisoSesion: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    authServiceMock = {
      usuarioActual: signal(null),
      mostrarAvisoSesion: signal(false),
      segundosRestantes: signal(null),
      estaAutenticado: vi.fn().mockReturnValue(false),
      refrescar: vi.fn().mockReturnValue(of({ token: 'nuevo' })),
      cerrarSesion: vi.fn(),
      ocultarAvisoSesion: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authServiceMock },
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('responderAvisoSesion(true) debería llamar a refrescar()', () => {
    const fixture = TestBed.createComponent(App);
    fixture.componentInstance.responderAvisoSesion(true);

    expect(authServiceMock.refrescar).toHaveBeenCalled();
    expect(authServiceMock.cerrarSesion).not.toHaveBeenCalled();
  });

  it('responderAvisoSesion(true) debería cerrar sesión si refrescar() falla', () => {
    authServiceMock.refrescar.mockReturnValue(throwError(() => new Error('401')));
    const fixture = TestBed.createComponent(App);

    fixture.componentInstance.responderAvisoSesion(true);

    expect(authServiceMock.cerrarSesion).toHaveBeenCalled();
  });

  it('responderAvisoSesion(false) debería ocultar el aviso sin cerrar sesión', () => {
    const fixture = TestBed.createComponent(App);
    fixture.componentInstance.responderAvisoSesion(false);

    expect(authServiceMock.ocultarAvisoSesion).toHaveBeenCalled();
    expect(authServiceMock.refrescar).not.toHaveBeenCalled();
  });
});