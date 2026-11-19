import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { MiPerfil } from './mi-perfil';
import { PublicacionesService } from '../../services/publicaciones';

describe('MiPerfil', () => {
  let component: MiPerfil;
  let fixture: ComponentFixture<MiPerfil>;

  beforeEach(async () => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: {
        getItem: () => null,
        setItem: () => {},
        removeItem: () => {},
      },
      configurable: true,
    });

    await TestBed.configureTestingModule({
      imports: [MiPerfil],
      providers: [
        {
          provide: PublicacionesService,
          useValue: {
            obtenerPublicaciones: () => of({ total: 0, publicaciones: [] }),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MiPerfil);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});