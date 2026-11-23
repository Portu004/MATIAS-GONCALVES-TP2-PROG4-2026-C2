import { Component, Input, Output, EventEmitter } from '@angular/core';
import { DatePipe} from '@angular/common';
import { RouterLink } from '@angular/router';
import { TiempoRelativoPipe } from '../../pipes/tiempo-relativo.pipe';
import { TruncarTextoPipe } from '../../pipes/truncar-texto.pipe';
import { ImagenFallbackDirective } from '../../directives/imagen-fallback.directive';
import { ResaltarCardDirective } from '../../directives/resaltar-card.directive';

@Component({
  selector: 'app-publicacion-card',
  imports: [
    RouterLink,
    TiempoRelativoPipe,
    TruncarTextoPipe,
    ImagenFallbackDirective,
    ResaltarCardDirective,
  ],
  templateUrl: './publicacion-card.html',
  styleUrls: ['./publicacion-card.scss']
})
export class PublicacionCardComponent {
  // recibe los datos de la publicacion y del usuario logueado
  @Input() post: any; 
  @Input() usuarioActualId: string = ''; 
  @Input() esAdmin: boolean = false;
  

  // emite eventos hacia el componente padre
  @Output() like = new EventEmitter<string>();
  @Output() eliminar = new EventEmitter<string>();

  onLike() {
    this.like.emit(this.post);
  }

  onEliminar() {
    this.eliminar.emit(this.post._id);
  }
}