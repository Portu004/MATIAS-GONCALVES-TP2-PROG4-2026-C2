import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { App } from './app';
import { AuthService } from './services/auth';

describe('App', () => {
  beforeEach(async () => {
    const authServiceMock = {
      usuarioActual: signal(null),
      mostrarAvisoSesion: signal(false),
      estaAutenticado: vi.fn().mockReturnValue(false),
      refrescar: vi.fn().mockReturnValue(of({})),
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
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });
});