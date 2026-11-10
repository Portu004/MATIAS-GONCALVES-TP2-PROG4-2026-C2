import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PublicacionDocument = Publicacion & Document;

@Schema({ timestamps: true })
export class Publicacion {
    @Prop({ required: true })
    titulo: string; // alta de publicacion

    @Prop({ required: true })
    descripcion: string; 

    @Prop({ required: false })
    imagenUrl: string; 

    // usuario que creo la publicacion
    @Prop({ type: Types.ObjectId, ref: 'Usuario', required: true })
    autor: Types.ObjectId;

    // evito que un usuario dé mas de un me gusta
    @Prop({ type: [{ type: Types.ObjectId, ref: 'Usuario' }], default: [] })
    meGustas: Types.ObjectId[];

    @Prop({ default: 0 })
    cantidadLikes: number;

    // bandera para el (DELETE)
    @Prop({ default: true })
    activo: boolean; 
}

export const PublicacionSchema = SchemaFactory.createForClass(Publicacion);