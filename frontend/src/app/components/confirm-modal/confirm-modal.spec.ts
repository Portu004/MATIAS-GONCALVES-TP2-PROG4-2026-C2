import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ConfirmModalComponent } from './confirm-modal';

describe('ConfirmModalComponent', () => {
  let component: ConfirmModalComponent;
  let fixture: ComponentFixture<ConfirmModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ConfirmModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debería crearse con los textos por defecto', () => {
    expect(component).toBeTruthy();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('¿Desea confirmar?');
    expect(el.querySelector('.btn-cancelar')?.textContent?.trim()).toBe('Cancelar');
    expect(el.querySelector('.btn-confirmar')?.textContent?.trim()).toBe('Confirmar');
  });

  it('debería emitir true al confirmar y false al cancelar', () => {
    const spy = vi.spyOn(component.respuesta, 'emit');

    component.responder(true);
    component.responder(false);

    expect(spy).toHaveBeenNthCalledWith(1, true);
    expect(spy).toHaveBeenNthCalledWith(2, false);
  });

  it('debería ocultar el botón cancelar y mostrar "Aceptar" cuando soloAceptar es true', () => {
    fixture.componentRef.setInput('mensaje', 'Ocurrió un error');
    fixture.componentRef.setInput('soloAceptar', true);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.btn-cancelar')).toBeNull();
    expect(el.querySelector('.btn-confirmar')?.textContent?.trim()).toBe('Aceptar');
  });
});