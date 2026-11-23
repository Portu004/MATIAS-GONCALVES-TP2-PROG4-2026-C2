import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'truncarTexto',
})
export class TruncarTextoPipe implements PipeTransform {
  transform(value: string | null | undefined, limite = 140): string {
    if (!value) return '';
    if (value.length <= limite) return value;
    return `${value.slice(0, limite).trimEnd()}…`;
  }
}