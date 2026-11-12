import { Injectable, InternalServerErrorException, NotFoundException, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Publicacion, PublicacionDocument } from './schemas/publicacion.schema.js';
import { CrearPublicacionDto } from './dto/crear-publicacion.dto.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';

@Injectable()
export class PublicacionesService {
constructor(
    @InjectModel(Publicacion.name) private publicacionModel: Model<PublicacionDocument>,
    private cloudinaryService: CloudinaryService
) {}

async crear(crearPublicacionDto: CrearPublicacionDto, file?: Express.Multer.File) {
    try {
    let imagenUrl = null;


    if (file) {
    const uploadResult = await this.cloudinaryService.uploadImage(file, {
      folder: 'orbit_publicaciones',
      transformation: [
        { width: 800, crop: 'limit' } 
      ]
    });
    imagenUrl = uploadResult.secure_url;
    }

      // creo la publicacion en la base de datos
    const nuevaPublicacion = new this.publicacionModel({
        ...crearPublicacionDto,
        imagenUrl: imagenUrl,
    });

    return await nuevaPublicacion.save();
    } catch (error) {
    throw new InternalServerErrorException('Error al crear la publicación');
    }
  }

async obtenerTodas(limit: number, offset: number, orden: string, usuarioId?: string) {
    // solo traigo las publicaciones activas (que no sufrieron una baja)
    const filtro: any = { activo: true };

    if (usuarioId) {
      filtro.autor = usuarioId;
    }

    // el ordenamiento
    let sortQuery: any = { createdAt: -1 }; // mas nuevas primero 
    if (orden === 'likes') {
    sortQuery = { cantidadLikes: -1, createdAt: -1 }; 
    }

    const publicaciones = await this.publicacionModel
        .find(filtro)
        .sort(sortQuery)
        .skip(offset)
        .limit(limit)
        .populate('autor', 'nombre apellido nombreUsuario imagenPerfilUrl') 
        .exec();

    const total = await this.publicacionModel.countDocuments(filtro);

    return {
    total,
    publicaciones,
    };
  }

// eliminar
  async eliminarPropia(idPublicacion: string, usuarioId: string) {
    const publicacion = await this.publicacionModel.findById(idPublicacion);
    if (!publicacion) throw new NotFoundException('Publicación no encontrada');
    
    // valida que solo la borre el creador
    if (publicacion.autor.toString() !== usuarioId) {
    throw new UnauthorizedException('No tienes permiso para eliminar esta publicación');
    }

    publicacion.activo = false; 
    return await publicacion.save();
}


async darMeGusta(idPublicacion: string, usuarioId: string) {
    const publicacion = await this.publicacionModel.findById(idPublicacion);
    if (!publicacion) throw new NotFoundException('Publicación no encontrada');

    // verifico si ya dio like (el usuario puede dar un solo me gusta)
    if (publicacion.meGustas.includes(usuarioId as any)) {
      throw new BadRequestException('Ya le diste me gusta a esta publicación');
    }

    publicacion.meGustas.push(usuarioId as any);
    publicacion.cantidadLikes += 1; // contador para el ordenamiento
    return await publicacion.save();
  }

  // sacar me gusta
  async quitarMeGusta(idPublicacion: string, usuarioId: string) {
    const publicacion = await this.publicacionModel.findById(idPublicacion);
    if (!publicacion) throw new NotFoundException('Publicación no encontrada');

    const index = publicacion.meGustas.indexOf(usuarioId as any);
    if (index === -1) {
    throw new BadRequestException('No le habías dado me gusta a esta publicación');
    }

    publicacion.meGustas.splice(index, 1);
    publicacion.cantidadLikes -= 1;
    return await publicacion.save();
}


}