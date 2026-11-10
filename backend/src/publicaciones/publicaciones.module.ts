import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PublicacionesController } from './publicaciones.controller.js';
import { PublicacionesService } from './publicaciones.service.js';
import { Publicacion, PublicacionSchema } from './schemas/publicacion.schema.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js'; 
import { User, UserSchema } from '../users/schemas/user.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Publicacion.name, schema: PublicacionSchema },
      { name: User.name, schema: UserSchema } 
    ])
  ],
  controllers: [PublicacionesController],
  providers: [PublicacionesService, CloudinaryService]
})
export class PublicacionesModule {}