import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-modal',
  templateUrl: './confirm-modal.html',
  styleUrls: ['./confirm-modal.scss'],
  imports: [CommonModule],
})
export class ConfirmModalComponent {
  @Input() mensaje: string = '¿Desea confirmar?';
  @Input() textoConfirmar: string = 'Confirmar';
  @Input() textoCancelar: string = 'Cancelar';
  @Input() soloAceptar: boolean = false;

  @Output() respuesta = new EventEmitter<boolean>();

  responder(confirmado: boolean) {
    this.respuesta.emit(confirmado);
  }
}