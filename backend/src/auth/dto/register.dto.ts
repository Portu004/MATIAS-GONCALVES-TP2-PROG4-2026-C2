import { IsString, IsEmail, IsNotEmpty, MinLength, Matches, IsDateString, IsOptional } from 'class-validator';

export class RegisterDto {
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsString()
  @IsNotEmpty()
  apellido: string;

  @IsEmail({}, { message: 'Debe ser un correo válido' })
  correo: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^[^@\s]+$/, {
    message: 'El nombre de usuario no puede contener @ ni espacios',
  })
  nombreUsuario: string;

  @IsString()
  @Matches(/^(?=.*[A-Z])(?=.*\d).{8,}$/, {
    message: 'La contraseña debe tener mínimo 8 caracteres, una mayúscula y un número',
  })
  contrasena: string;

  @IsString()
  repetirContrasena: string; // lo recibo para validar, pero no va al Schema

  @IsDateString()
  fechaNacimiento: string;

  @IsString()
  @IsNotEmpty()
  descripcionBreve: string;

  @IsOptional()
  @IsString()
  imagenPerfilUrl?: string;
}