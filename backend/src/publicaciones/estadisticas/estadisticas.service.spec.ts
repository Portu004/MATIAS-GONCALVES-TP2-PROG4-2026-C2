import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { BadRequestException } from '@nestjs/common';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { EstadisticasService } from './estadisticas.service.js';
import { Publicacion } from '../schemas/publicacion.schema.js';
import { Comentario } from '../schemas/comentario.schema.js';
import { User } from '../../users/schemas/user.schema.js';

describe('EstadisticasService', () => {
  let service: EstadisticasService;
  let publicacionModelMock: any;
  let comentarioModelMock: any;
  let userModelMock: any;

  beforeEach(async () => {
    publicacionModelMock = {
      aggregate: vi.fn(),
      collection: { name: 'publicacions' },
    };
    comentarioModelMock = {
      aggregate: vi.fn(),
    };
    userModelMock = {
      collection: { name: 'users' },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EstadisticasService,
        { provide: getModelToken(Publicacion.name), useValue: publicacionModelMock },
        { provide: getModelToken(Comentario.name), useValue: comentarioModelMock },
        { provide: getModelToken(User.name), useValue: userModelMock },
      ],
    }).compile();

    service = module.get<EstadisticasService>(EstadisticasService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('publicacionesPorUsuario debería ejecutar aggregate con filtro activo y rango de fechas', async () => {
    const mockResultado = [
      { usuarioId: '1', nombreUsuario: 'portu', nombreCompleto: 'Matías Gonçalves', cantidad: 4 },
    ];
    publicacionModelMock.aggregate.mockResolvedValue(mockResultado);

    const res = await service.publicacionesPorUsuario('2026-11-01', '2026-11-22');

    expect(publicacionModelMock.aggregate).toHaveBeenCalledTimes(1);
    const pipeline = publicacionModelMock.aggregate.mock.calls[0][0];
    expect(pipeline[0].$match.activo).toBe(true);
    expect(pipeline[0].$match.createdAt.$gte).toBeInstanceOf(Date);
    expect(pipeline[0].$match.createdAt.$lte).toBeInstanceOf(Date);
    expect(res).toEqual(mockResultado);
  });

  it('comentariosEnTiempo debería devolver el total acumulado y el detalle por fecha', async () => {
    const porFecha = [
      { fecha: '2026-11-20', cantidad: 3 },
      { fecha: '2026-11-21', cantidad: 7 },
    ];
    comentarioModelMock.aggregate.mockResolvedValue(porFecha);

    const res = await service.comentariosEnTiempo('2026-11-01', '2026-11-22');

    expect(comentarioModelMock.aggregate).toHaveBeenCalledTimes(1);
    expect(res).toEqual({ total: 10, porFecha });
  });

  it('comentariosPorPublicacion debería devolver los comentarios agrupados por publicación', async () => {
    const mockResultado = [
      { publicacionId: 'p1', titulo: 'Mi primer post', cantidad: 5 },
    ];
    comentarioModelMock.aggregate.mockResolvedValue(mockResultado);

    const res = await service.comentariosPorPublicacion();

    expect(comentarioModelMock.aggregate).toHaveBeenCalledTimes(1);
    expect(res).toEqual(mockResultado);
  });

  it('debería lanzar BadRequestException si la fecha "desde" es inválida', async () => {
    await expect(service.publicacionesPorUsuario('fecha-rota')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('debería lanzar BadRequestException si "desde" es mayor a "hasta"', async () => {
    await expect(
      service.comentariosEnTiempo('2026-11-25', '2026-11-20'),
    ).rejects.toThrow(BadRequestException);
  });
});