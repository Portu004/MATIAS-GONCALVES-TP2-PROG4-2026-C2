import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Comentario, ComentarioDocument } from './schemas/comentario.schema.js';
import { Publicacion, PublicacionDocument } from './schemas/publicacion.schema.js';
import { ComentarioDto } from './dto/comentario.dto.js';

@Injectable()
export class ComentariosService {
  constructor(
    @InjectModel(Comentario.name)
    private readonly comentarioModel: Model<ComentarioDocument>,
    @InjectModel(Publicacion.name)
    private readonly publicacionModel: Model<PublicacionDocument>,
  ) {}

  async obtenerPorPublicacion(publicacionId: string, limit = 5, offset = 0) {
    if (!Types.ObjectId.isValid(publicacionId)) {
      throw new BadRequestException('ID de publicación inválido');
    }

    const existe = await this.publicacionModel
      .exists({ _id: publicacionId, activo: true })
      .exec();
    if (!existe) {
      throw new NotFoundException('Publicación no encontrada');
    }

    const limitSeguro = Math.min(Number.isNaN(limit) || limit <= 0 ? 5 : limit, 50);
    const offsetSeguro = Number.isNaN(offset) || offset < 0 ? 0 : offset;

    const filtro = { publicacion: new Types.ObjectId(publicacionId) };

    const [comentarios, total] = await Promise.all([
      this.comentarioModel
        .find(filtro)
        .sort({ createdAt: -1 })
        .skip(offsetSeguro)
        .limit(limitSeguro)
        .populate('autor', 'nombre apellido nombreUsuario imagenPerfilUrl')
        .exec(),
      this.comentarioModel.countDocuments(filtro).exec(),
    ]);

    return {
      comentarios,
      total,
      hayMas: offsetSeguro + comentarios.length < total,
    };
  }

  async crear(publicacionId: string, usuarioId: string, dto: ComentarioDto) {
    if (!Types.ObjectId.isValid(publicacionId)) {
      throw new BadRequestException('ID de publicación inválido');
    }

    const existe = await this.publicacionModel
      .exists({ _id: publicacionId, activo: true })
      .exec();
    if (!existe) {
      throw new NotFoundException('Publicación no encontrada');
    }

    const nuevo = new this.comentarioModel({
      mensaje: dto.mensaje.trim(),
      publicacion: new Types.ObjectId(publicacionId),
      autor: new Types.ObjectId(usuarioId),
      modificado: false,
    });

    const guardado = await nuevo.save();
    return guardado.populate('autor', 'nombre apellido nombreUsuario imagenPerfilUrl');
  }

  async modificar(comentarioId: string, usuarioId: string, dto: ComentarioDto) {
    if (!Types.ObjectId.isValid(comentarioId)) {
      throw new BadRequestException('ID de comentario inválido');
    }

    const comentario = await this.comentarioModel.findById(comentarioId).exec();
    if (!comentario) {
      throw new NotFoundException('Comentario no encontrado');
    }

    const pubActiva = await this.publicacionModel
      .exists({ _id: comentario.publicacion, activo: true })
      .exec();
    if (!pubActiva) {
      throw new NotFoundException('La publicación ya no está disponible');
    }

    if (comentario.autor.toString() !== usuarioId) {
      throw new ForbiddenException('Solo podés editar tus propios comentarios');
    }

    comentario.mensaje = dto.mensaje.trim();
    comentario.modificado = true;

    

    const actualizado = await comentario.save();
    return actualizado.populate('autor', 'nombre apellido nombreUsuario imagenPerfilUrl');

    
  }
}