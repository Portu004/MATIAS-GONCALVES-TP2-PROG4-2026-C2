import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true })
export class User {
    @Prop({ required: true })
    nombre: string;

    @Prop({ required: true })
    apellido: string;

    @Prop({ required: true, unique: true })
    correo: string;

    @Prop({ required: true, unique: true })
    nombreUsuario: string;

    @Prop({ required: true })
    contrasena: string; // aca voy a guardar el hash de bcrypt, nunca en texto plano.

    @Prop({ required: true })
    fechaNacimiento: Date;

    @Prop({ required: true })
    descripcionBreve: string;

    @Prop()
    imagenPerfilUrl: string; 

    // atributo para perfil por defecto "usuario" (modificable a "administrador")
    @Prop({ default: 'usuario', enum: ['usuario', 'administrador'] })
    perfil: string;

    @Prop({ default: true })
    activo: boolean;
    }

    

export const UserSchema = SchemaFactory.createForClass(User);