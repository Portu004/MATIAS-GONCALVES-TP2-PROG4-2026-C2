import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Publicacion, PublicacionDocument } from '../schemas/publicacion.schema.js';
import { Comentario, ComentarioDocument } from '../schemas/comentario.schema.js';
import { User, UserDocument } from '../../users/schemas/user.schema.js';

@Injectable()
export class EstadisticasService {
  private readonly timeZone = 'America/Argentina/Buenos_Aires';

  constructor(
    @InjectModel(Publicacion.name)
    private readonly publicacionModel: Model<PublicacionDocument>,
    @InjectModel(Comentario.name)
    private readonly comentarioModel: Model<ComentarioDocument>,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  private construirFiltroFecha(desde?: string, hasta?: string) {
    const soloFechaRegex = /^\d{4}-\d{2}-\d{2}$/;
    const rango: Record<string, Date> = {};

    if (desde) {
      const fechaDesde = soloFechaRegex.test(desde)
        ? new Date(`${desde}T00:00:00.000-03:00`)
        : new Date(desde);
      if (Number.isNaN(fechaDesde.getTime())) {
        throw new BadRequestException('Fecha "desde" inválida');
      }
      rango.$gte = fechaDesde;
    }

    if (hasta) {
      const fechaHasta = soloFechaRegex.test(hasta)
        ? new Date(`${hasta}T23:59:59.999-03:00`)
        : new Date(hasta);
      if (Number.isNaN(fechaHasta.getTime())) {
        throw new BadRequestException('Fecha "hasta" inválida');
      }
      rango.$lte = fechaHasta;
    }

    if (rango.$gte && rango.$lte && rango.$gte > rango.$lte) {
      throw new BadRequestException('La fecha "desde" no puede ser mayor a "hasta"');
    }

    return Object.keys(rango).length > 0 ? rango : null;
  }

  async publicacionesPorUsuario(desde?: string, hasta?: string) {
    const filtroFecha = this.construirFiltroFecha(desde, hasta);
    const match: Record<string, any> = { activo: true };
    if (filtroFecha) {
      match.createdAt = filtroFecha;
    }

    return this.publicacionModel.aggregate([
      { $match: match },
      {
        $addFields: {
          autorObjId: {
            $convert: {
              input: '$autor',
              to: 'objectId',
              onError: '$autor',
              onNull: '$autor',
            },
          },
        },
      },
      { $group: { _id: '$autorObjId', cantidad: { $sum: 1 } } }, {$lookup: {
          from: this.userModel.collection.name,
          localField: '_id',
          foreignField: '_id',
          as: 'usuario',
        },
      },
      { $unwind: { path: '$usuario', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          usuarioId: '$_id',
          nombreUsuario: { $ifNull: ['$usuario.nombreUsuario', 'Desconocido'] },
          nombreCompleto: {
            $trim: {
              input: {
                $concat: [
                  { $ifNull: ['$usuario.nombre', ''] },
                  ' ',
                  { $ifNull: ['$usuario.apellido', ''] },
                ],
              },
            },
          },
          cantidad: 1,
        },
      },
      { $sort: { cantidad: -1 } },
    ]);
  }

  async comentariosEnTiempo(desde?: string, hasta?: string) {
    const filtroFecha = this.construirFiltroFecha(desde, hasta);
    const match: Record<string, any> = {};
    if (filtroFecha) {
      match.createdAt = filtroFecha;
    }

    const porFecha = await this.comentarioModel.aggregate([
      { $match: match },
      {
        $lookup: {
          from: this.publicacionModel.collection.name,
          localField: 'publicacion',
          foreignField: '_id',
          as: 'pub',
        },
      },
      { $unwind: '$pub' },
      { $match: { 'pub.activo': true } },
      {
        $group: {
          _id: {
            $dateToString: {
              format: '%Y-%m-%d',
              date: '$createdAt',
              timezone: this.timeZone,
            },
          },
          cantidad: { $sum: 1 }, }, }, {$project: { _id: 0, fecha: '$_id', cantidad: 1 } }, {$sort: { fecha: 1 } },
    ]);

    const total = porFecha.reduce((acc, item) => acc + item.cantidad, 0);
    return { total, porFecha };
  }

  async comentariosPorPublicacion(desde?: string, hasta?: string) {
    const filtroFecha = this.construirFiltroFecha(desde, hasta);
    const match: Record<string, any> = {};
    if (filtroFecha) {
      match.createdAt = filtroFecha;
    }

    return this.comentarioModel.aggregate([
      { $match: match },
      {
        $lookup: {
          from: this.publicacionModel.collection.name,
          localField: 'publicacion',
          foreignField: '_id',
          as: 'pub',
        },
      },
      { $unwind: '$pub' },
      { $match: { 'pub.activo': true } },
      {
        $group: {
          _id: '$publicacion',
          titulo: { $first: '$pub.titulo' },
          cantidad: { $sum: 1 }, }, }, {$project: { _id: 0, publicacionId: '$_id', titulo: 1, cantidad: 1 } }, {$sort: { cantidad: -1 } },
    ]);
  }
}