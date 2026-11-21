import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, it, expect, beforeEach } from 'vitest';
import { PublicacionCardComponent } from './publicacion-card';

describe('PublicacionCardComponent', () => {
  let component: PublicacionCardComponent;
  let fixture: ComponentFixture<PublicacionCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PublicacionCardComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(PublicacionCardComponent);
    component = fixture.componentInstance;
    component.post = {
      _id: 'pub-1',
      titulo: 'Título de prueba',
      descripcion: 'Descripción de prueba',
      createdAt: new Date().toISOString(),
      meGustas: [],
      cantidadLikes: 0,
      autor: {
        _id: 'user-1',
        nombre: 'Matías',
        apellido: 'Gonçalves',
        nombreUsuario: 'portu',
      },
    };
    component.usuarioActualId = 'user-1';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});