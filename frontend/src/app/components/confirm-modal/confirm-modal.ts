import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-modal',
  templateUrl: './confirm-modal.html',
  styleUrls: ['./confirm-modal.scss'],
  standalone: true,
  imports: [CommonModule]
})
export class ConfirmModalComponent {
  @Input() mensaje: string = '¿Desea confirmar?';
  
  // uso EventEmitter para enviar la respuesta (true o false) al componente padre
  @Output() respuesta = new EventEmitter<boolean>();

  responder(confirmado: boolean) {
    this.respuesta.emit(confirmado);
  }
}