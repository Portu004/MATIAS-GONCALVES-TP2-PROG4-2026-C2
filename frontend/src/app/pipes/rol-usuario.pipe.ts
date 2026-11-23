import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'rolUsuario',
})
export class RolUsuarioPipe implements PipeTransform {
  transform(perfil: string | null | undefined): string {
    if (!perfil) return 'Sin rol';
    return perfil === 'administrador' ? 'Administrador' : 'Usuario estándar';
  }
}