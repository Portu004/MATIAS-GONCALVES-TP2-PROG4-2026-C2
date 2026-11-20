import {Injectable,InternalServerErrorException,NotFoundException,ForbiddenException,BadRequestException,HttpException} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types, isValidObjectId } from 'mongoose';
import { Publicacion, PublicacionDocument } from './schemas/publicacion.schema.js';
import { User, UserDocument } from '../users/schemas/user.schema.js';
import { CrearPublicacionDto } from './dto/crear-publicacion.dto.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';

@Injectable()
export class PublicacionesService {
  constructor(
    @InjectModel(Publicacion.name) private publicacionModel: Model<PublicacionDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private cloudinaryService: CloudinaryService,
  ) {}

  async crear(crearPublicacionDto: CrearPublicacionDto, file?: Express.Multer.File) {
    try {
      let imagenUrl = null;

      if (file) {
        const uploadResult = await this.cloudinaryService.uploadImage(file, {
          folder: 'orbit_publicaciones',
          transformation: [{ width: 800, crop: 'limit' }],
        });
        imagenUrl = uploadResult.secure_url;
      }

      const nuevaPublicacion = new this.publicacionModel({
        ...crearPublicacionDto,
        imagenUrl,
      });

      return await nuevaPublicacion.save();
    } catch (error) {
      // Si ya es una excepción HTTP de Nest, la dejamos pasar sin convertirla en 500
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException('Error al crear la publicación');
    }
  }

  async obtenerTodas(limit: number, offset: number, orden: string, usuarioId?: string) {
    const filtro: any = { activo: true };

    if (usuarioId) {
      if (!isValidObjectId(usuarioId)) {
        throw new BadRequestException('El ID de usuario no es válido');
      }
      filtro.autor = usuarioId;
    }

    const limitSeguro = Number.isNaN(limit) || limit <= 0 ? 10 : limit;
    const offsetSeguro = Number.isNaN(offset) || offset < 0 ? 0 : offset;

    let sortQuery: any = { createdAt: -1 };
    if (orden === 'likes') {
      sortQuery = { cantidadLikes: -1, createdAt: -1 };
    }

    const publicaciones = await this.publicacionModel
      .find(filtro)
      .sort(sortQuery)
      .skip(offsetSeguro)
      .limit(limitSeguro)
      .populate('autor', 'nombre apellido nombreUsuario correo imagenPerfilUrl')
      .exec();

    const total = await this.publicacionModel.countDocuments(filtro);

    return {
      total,
      publicaciones,
    };
  }

  async eliminarPropia(idPublicacion: string, usuarioId: string) {
    if (!isValidObjectId(idPublicacion)) {
      throw new BadRequestException('El ID de la publicación no es válido');
    }
    if (!isValidObjectId(usuarioId)) {
      throw new BadRequestException('El ID de usuario no es válido');
    }

    const publicacion = await this.publicacionModel.findOne({
      _id: idPublicacion,
      activo: true,
    });
    if (!publicacion) {
      throw new NotFoundException('Publicación no encontrada');
    }

    // consulto el usuario real en la BD para verificar si es administrador
    const usuario = await this.userModel.findById(usuarioId);
    const esAutor = publicacion.autor.toString() === usuarioId;
    const esAdmin = usuario?.perfil === 'administrador';

    if (!esAutor && !esAdmin) {
      throw new ForbiddenException('No tienes permiso para eliminar esta publicación');
    }

    publicacion.activo = false;
    return await publicacion.save();
  }

  async darMeGusta(idPublicacion: string, usuarioId: string) {
    if (!isValidObjectId(idPublicacion)) {
      throw new BadRequestException('El ID de la publicación no es válido');
    }
    if (!isValidObjectId(usuarioId)) {
      throw new BadRequestException('El ID de usuario no es válido');
    }

    const userObjectId = new Types.ObjectId(usuarioId);

    // operacion atomica: solo actualiza si esta activa y el usuario todavia no dio like
    const publicacionActualizada = await this.publicacionModel.findOneAndUpdate(
      {
        _id: idPublicacion,
        activo: true,
        meGustas: { $ne: userObjectId },
      },
      {
        $addToSet: { meGustas: userObjectId },
        $inc: { cantidadLikes: 1 },
      },
      { returnDocument: 'after' },
    );

    if (!publicacionActualizada) {
      const existe = await this.publicacionModel.exists({ _id: idPublicacion, activo: true });
      if (!existe) {
        throw new NotFoundException('Publicación no encontrada');
      }
      throw new BadRequestException('Ya le diste me gusta a esta publicación');
    }

    return publicacionActualizada;
  }

  async quitarMeGusta(idPublicacion: string, usuarioId: string) {
    if (!isValidObjectId(idPublicacion)) {
      throw new BadRequestException('El ID de la publicación no es válido');
    }
    if (!isValidObjectId(usuarioId)) {
      throw new BadRequestException('El ID de usuario no es válido');
    }

    const userObjectId = new Types.ObjectId(usuarioId);

    // operacion atomica: solo quita si esta activa y el usuario ya habia dado like
    const publicacionActualizada = await this.publicacionModel.findOneAndUpdate(
      {
        _id: idPublicacion,
        activo: true,
        meGustas: userObjectId,
      },
      {
        $pull: { meGustas: userObjectId },
        $inc: { cantidadLikes: -1 },
      },
      { returnDocument: 'after' },
    );

    if (!publicacionActualizada) {
      const existe = await this.publicacionModel.exists({ _id: idPublicacion, activo: true });
      if (!existe) {
        throw new NotFoundException('Publicación no encontrada');
      }
      throw new BadRequestException('No le habías dado me gusta a esta publicación');
    }

    return publicacionActualizada;
  }

async obtenerPorId(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('ID de publicación inválido');
    }

    const publicacion = await this.publicacionModel
      .findOne({ _id: id, activo: true })
      .populate('autor', 'nombre apellido nombreUsuario imagenPerfilUrl')
      .exec();

    if (!publicacion) {
      throw new NotFoundException('Publicación no encontrada');
    }

    return publicacion;
  }



}