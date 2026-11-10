import { IsString, IsNotEmpty, IsMongoId } from 'class-validator';

export class CrearPublicacionDto {
  @IsString({ message: 'El título debe ser un texto' })
  @IsNotEmpty({ message: 'El título es obligatorio' })
  titulo: string;

  @IsString({ message: 'La descripción debe ser un texto' })
  @IsNotEmpty({ message: 'La descripción es obligatoria' })
  descripcion: string;

  @IsMongoId({ message: 'El ID del autor no es válido' })
  @IsNotEmpty({ message: 'El autor es obligatorio' })
  autor: string; 
}