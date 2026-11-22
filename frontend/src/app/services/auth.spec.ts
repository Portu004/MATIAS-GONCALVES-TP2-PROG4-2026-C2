import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { AuthService } from './auth';
import { environment } from '../../environments/environment';

function crearJwtMock(expSegundos: number): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      sub: 'user-1',
      correo: 'test@orbit.com',
      nombreUsuario: 'portu',
      perfil: 'usuario',
      exp: expSegundos,
    }),
  );
  return `${header}.${payload}.firma`;
}

function crearLocalStorageMock() {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => (key in store ? store[key] : null),
    setItem: (key: string, value: string) => {
      store[key] = String(value);
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
}

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let router: Router;
  let storageMock: ReturnType<typeof crearLocalStorageMock>;

  beforeEach(() => {
    storageMock = crearLocalStorageMock();
    vi.stubGlobal('localStorage', storageMock);

    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  afterEach(() => {
    service?.limpiarSesion();
    httpMock?.verify();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('debería guardar orbit_token y orbit_usuario al hacer login', () => {
    const token = crearJwtMock(Math.floor(Date.now() / 1000) + 900);
    const usuario = { _id: 'user-1', nombreUsuario: 'portu' };

    service.login({ identificador: 'portu', contrasena: 'Password123' }).subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
    expect(req.request.method).toBe('POST');
    req.flush({ token, usuario });

    expect(storageMock.getItem('orbit_token')).toBe(token);
    expect(service.usuarioActual()).toEqual(usuario);
  });

  it('debería guardar orbit_token y orbit_usuario al hacer registro', () => {
    const token = crearJwtMock(Math.floor(Date.now() / 1000) + 900);
    const usuario = { _id: 'user-2', nombreUsuario: 'nuevo' };

    service.registro(new FormData()).subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/auth/registro`);
    expect(req.request.method).toBe('POST');
    req.flush({ token, usuario });

    expect(storageMock.getItem('orbit_token')).toBe(token);
    expect(service.usuarioActual()).toEqual(usuario);
  });

  it('debería mostrar aviso a los 10 minutos y cerrar sesión a los 15 minutos', () => {
    vi.useFakeTimers();
    const expEn15Min = Math.floor(Date.now() / 1000) + 15 * 60;
    const token = crearJwtMock(expEn15Min);

    storageMock.setItem('orbit_token', token);
    service.iniciarTemporizadorSesion();

    // A los 9 minutos todavía no avisa
    vi.advanceTimersByTime(9 * 60 * 1000);
    expect(service.mostrarAvisoSesion()).toBe(false);

    // Al llegar a los 10 minutos (5 min restantes) muestra el modal
    vi.advanceTimersByTime(1 * 60 * 1000);
    expect(service.mostrarAvisoSesion()).toBe(true);

    // Al llegar a los 15 minutos cierra sesión y manda a /login
    vi.advanceTimersByTime(5 * 60 * 1000);
    expect(storageMock.getItem('orbit_token')).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('debería actualizar el token y ocultar el modal al refrescar sesión', () => {
    const nuevoToken = crearJwtMock(Math.floor(Date.now() / 1000) + 900);
    service.mostrarAvisoSesion.set(true);

    service.refrescar().subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/auth/refrescar`);
    expect(req.request.method).toBe('POST');
    req.flush({ token: nuevoToken });

    expect(service.mostrarAvisoSesion()).toBe(false);
    expect(storageMock.getItem('orbit_token')).toBe(nuevoToken);
  });
});