import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { NavbarComponent } from './navbar';
import { AuthService } from '../../services/auth';

describe('NavbarComponent', () => {
  let component: NavbarComponent;
  let fixture: ComponentFixture<NavbarComponent>;
  let segundosSignal = signal<number | null>(null);
  let authServiceMock: {
    segundosRestantes: typeof segundosSignal;
    cerrarSesion: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    segundosSignal = signal<number | null>(null);
    authServiceMock = {
      segundosRestantes: segundosSignal,
      cerrarSesion: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [NavbarComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(NavbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debería crearse correctamente', () => {
    expect(component).toBeTruthy();
  });

  it('debería devolver string vacío si segundosRestantes es null', () => {
    expect(component.tiempoRestante()).toBe('');
  });

  it('debería formatear los segundos restantes en MM:SS', () => {
    segundosSignal.set(297);
    expect(component.tiempoRestante()).toBe('4:57');

    segundosSignal.set(65);
    expect(component.tiempoRestante()).toBe('1:05');
  });

  it('salir() debería llamar a authService.cerrarSesion', () => {
    component.salir();
    expect(authServiceMock.cerrarSesion).toHaveBeenCalled();
  });
});