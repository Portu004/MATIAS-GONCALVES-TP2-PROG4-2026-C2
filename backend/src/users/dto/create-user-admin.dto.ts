import { IsIn, IsOptional } from 'class-validator';
import { RegisterDto } from '../../auth/dto/register.dto.js';

export class CreateUserAdminDto extends RegisterDto {
  @IsOptional()
  @IsIn(['usuario', 'administrador'], {
    message: 'El perfil debe ser "usuario" o "administrador"',
  })
  perfil?: 'usuario' | 'administrador';
}