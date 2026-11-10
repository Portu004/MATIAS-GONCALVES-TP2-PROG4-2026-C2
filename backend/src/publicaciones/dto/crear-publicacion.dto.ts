import { IsString, IsNotEmpty, IsMongoId } from 'class-validator';

export class CrearPublicacionDto {
  @IsString({ message: 'El título debe ser un texto' })
  @IsNotEmpty({ message: 'El título es obligatorio' })
  titulo: string;

  @IsString({ message: 'La descripción debe ser un texto' })
  @IsNotEmpty({ message: 'La descripción es obligatoria' })
  descripcion: string;

  // Como todavía no usamos JWT (Sprint 3), el frontend nos tiene que mandar 
  // explícitamente el ID del usuario que está creando la publicación
  @IsMongoId({ message: 'El ID del autor no es válido' })
  @IsNotEmpty({ message: 'El autor es obligatorio' })
  autor: string; 
}