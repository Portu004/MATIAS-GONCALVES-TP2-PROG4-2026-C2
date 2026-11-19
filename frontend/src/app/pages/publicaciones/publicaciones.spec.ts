import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { Publicaciones } from './publicaciones';
import { PublicacionesService } from '../../services/publicaciones';

describe('Publicaciones', () => {
  let component: Publicaciones;
  let fixture: ComponentFixture<Publicaciones>;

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
      imports: [Publicaciones],
      providers: [
        {
          provide: PublicacionesService,
          useValue: {
            obtenerPublicaciones: () => of({ total: 0, publicaciones: [] }),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Publicaciones);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});