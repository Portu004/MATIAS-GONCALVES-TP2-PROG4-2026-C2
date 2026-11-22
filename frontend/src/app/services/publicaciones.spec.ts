import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { PublicacionesService } from './publicaciones';
import { environment } from '../../environments/environment';

describe('PublicacionesService', () => {
  let service: PublicacionesService;
  let httpMock: HttpTestingController;
  const apiUrl = `${environment.apiUrl}/publicaciones`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(PublicacionesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('obtenerPublicaciones debería enviar limit, offset, orden y usuarioId opcional', () => {
    service.obtenerPublicaciones(8, 0, 'likes', 'user-1').subscribe();

    const req = httpMock.expectOne(
      `${apiUrl}?limit=8&offset=0&orden=likes&usuarioId=user-1`,
    );
    expect(req.request.method).toBe('GET');
    req.flush({ total: 0, publicaciones: [] });
  });

  it('eliminarPublicacion debería hacer DELETE sin enviar usuarioId en query', () => {
    service.eliminarPublicacion('pub-1').subscribe();

    const req = httpMock.expectOne(`${apiUrl}/pub-1`);
    expect(req.request.method).toBe('DELETE');
    req.flush({ activo: false });
  });

  it('darLike debería hacer POST a /:id/like con body vacío', () => {
    service.darLike('pub-1').subscribe();

    const req = httpMock.expectOne(`${apiUrl}/pub-1/like`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({});
    req.flush({ cantidadLikes: 1 });
  });

  it('quitarLike debería hacer DELETE a /:id/like sin query params', () => {
    service.quitarLike('pub-1').subscribe();

    const req = httpMock.expectOne(`${apiUrl}/pub-1/like`);
    expect(req.request.method).toBe('DELETE');
    req.flush({ cantidadLikes: 0 });
  });

  it('obtenerPublicacionPorId debería hacer GET a /:id', () => {
    service.obtenerPublicacionPorId('pub-1').subscribe();

    const req = httpMock.expectOne(`${apiUrl}/pub-1`);
    expect(req.request.method).toBe('GET');
    req.flush({ _id: 'pub-1' });
  });
});