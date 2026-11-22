import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { CargandoComponent } from './cargando';
import { AuthService } from '../../services/auth';

describe('CargandoComponent', () => {
  let fixture: ComponentFixture<CargandoComponent>;
  let router: Router;
  let authServiceMock: {
    estaAutenticado: ReturnType<typeof vi.fn>;
    autorizar: ReturnType<typeof vi.fn>;
    cerrarSesion: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    vi.useFakeTimers();

    authServiceMock = {
      estaAutenticado: vi.fn(),
      autorizar: vi.fn(),
      cerrarSesion: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [CargandoComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authServiceMock },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('debería redirigir a /login si no hay token guardado', () => {
    authServiceMock.estaAutenticado.mockReturnValue(false);

    fixture = TestBed.createComponent(CargandoComponent);
    fixture.detectChanges();
    vi.runAllTimers();

    expect(router.navigate).toHaveBeenCalledWith(['/login']);
    expect(authServiceMock.autorizar).not.toHaveBeenCalled();
  });

  it('debería redirigir a /publicaciones si autorizar responde OK', () => {
    authServiceMock.estaAutenticado.mockReturnValue(true);
    authServiceMock.autorizar.mockReturnValue(of({ _id: 'user-1' }));

    fixture = TestBed.createComponent(CargandoComponent);
    fixture.detectChanges();
    vi.runAllTimers();

    expect(authServiceMock.autorizar).toHaveBeenCalled();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/publicaciones');
  });

  it('debería cerrar sesión si autorizar falla con 401', () => {
    authServiceMock.estaAutenticado.mockReturnValue(true);
    authServiceMock.autorizar.mockReturnValue(throwError(() => ({ status: 401 })));

    fixture = TestBed.createComponent(CargandoComponent);
    fixture.detectChanges();
    vi.runAllTimers();

    expect(authServiceMock.cerrarSesion).toHaveBeenCalled();
  });
});