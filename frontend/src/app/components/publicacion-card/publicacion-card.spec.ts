import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PublicacionCardComponent } from './publicacion-card';

describe('PublicacionCardComponent', () => {
  let component: PublicacionCardComponent;
  let fixture: ComponentFixture<PublicacionCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PublicacionCardComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PublicacionCardComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('post', {
      _id: '1',
      titulo: 'Prueba',
      descripcion: 'Texto',
      autor: { nombre: 'Test', apellido: 'User', nombreUsuario: 'testuser' },
      meGustas: [],
      cantidadLikes: 0,
      createdAt: new Date().toISOString(),
    });
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});