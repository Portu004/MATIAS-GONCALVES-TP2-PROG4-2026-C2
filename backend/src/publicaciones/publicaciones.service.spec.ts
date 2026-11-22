import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import {
  BadRequestException,
  ForbiddenException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { PublicacionesService } from './publicaciones.service.js';
import { Publicacion } from './schemas/publicacion.schema.js';
import { User } from '../users/schemas/user.schema.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';

describe('PublicacionesService', () => {
  let service: PublicacionesService;
  let saveMock: ReturnType<typeof vi.fn>;
  let publicacionModelMock: any;
  let userModelMock: { findById: ReturnType<typeof vi.fn> };
  let cloudinaryServiceMock: { uploadImage: ReturnType<typeof vi.fn> };

  const validPubId = new Types.ObjectId().toString();
  const validUserId = new Types.ObjectId().toString();
  const otherUserId = new Types.ObjectId().toString();

  beforeEach(async () => {
    saveMock = vi.fn();

    // Función normal (no arrow) para que soporte `new this.publicacionModel(...)`
    publicacionModelMock = vi.fn(function (data: any) {
      return {
        ...data,
        save: saveMock,
      };
    });

    publicacionModelMock.find = vi.fn();
    publicacionModelMock.countDocuments = vi.fn();
    publicacionModelMock.findOne = vi.fn();
    publicacionModelMock.findOneAndUpdate = vi.fn();
    publicacionModelMock.exists = vi.fn();

    userModelMock = {
      findById: vi.fn(),
    };

    cloudinaryServiceMock = {
      uploadImage: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PublicacionesService,
        { provide: getModelToken(Publicacion.name), useValue: publicacionModelMock },
        { provide: getModelToken(User.name), useValue: userModelMock },
        { provide: CloudinaryService, useValue: cloudinaryServiceMock },
      ],
    }).compile();

    service = module.get<PublicacionesService>(PublicacionesService);
  });

  describe('crear', () => {
    it('debería crear una publicación sin imagen usando el autorId del token', async () => {
      const dto = { titulo: 'Hola', descripcion: 'Mundo' };
      const esperada = { _id: validPubId, ...dto, autor: validUserId, imagenUrl: null };
      saveMock.mockResolvedValue(esperada);

      const res = await service.crear(dto, validUserId);

      expect(cloudinaryServiceMock.uploadImage).not.toHaveBeenCalled();
      expect(publicacionModelMock).toHaveBeenCalledWith({
        ...dto,
        autor: validUserId,
        imagenUrl: null,
      });
      expect(res).toEqual(esperada);
    });

    it('debería subir la imagen a Cloudinary si recibe archivo', async () => {
      const dto = { titulo: 'Foto', descripcion: 'Con imagen' };
      const fakeFile = { originalname: 'foto.png', mimetype: 'image/png' } as Express.Multer.File;
      cloudinaryServiceMock.uploadImage.mockResolvedValue({
        secure_url: 'https://cloudinary.com/foto.png',
      });
      saveMock.mockResolvedValue({ ...dto, autor: validUserId, imagenUrl: 'https://cloudinary.com/foto.png' });

      const res = await service.crear(dto, validUserId, fakeFile);

      expect(cloudinaryServiceMock.uploadImage).toHaveBeenCalled();
      expect(res.imagenUrl).toBe('https://cloudinary.com/foto.png');
    });

    it('debería lanzar InternalServerErrorException ante un error inesperado', async () => {
      saveMock.mockRejectedValue(new Error('DB caída'));

      await expect(
        service.crear({ titulo: 'A', descripcion: 'B' }, validUserId),
      ).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('obtenerTodas', () => {
    it('debería lanzar BadRequestException si usuarioId no es un ObjectId válido', async () => {
      await expect(service.obtenerTodas(10, 0, 'fecha', 'id-invalido')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('debería devolver publicaciones paginadas y limitar el máximo a 50', async () => {
      const execMock = vi.fn().mockResolvedValue([{ _id: validPubId }]);
      const populateMock = vi.fn().mockReturnValue({ exec: execMock });
      const limitMock = vi.fn().mockReturnValue({ populate: populateMock });
      const skipMock = vi.fn().mockReturnValue({ limit: limitMock });
      const sortMock = vi.fn().mockReturnValue({ skip: skipMock });

      publicacionModelMock.find.mockReturnValue({ sort: sortMock });
      publicacionModelMock.countDocuments.mockResolvedValue(1);

      const res = await service.obtenerTodas(999, 0, 'likes');

      expect(sortMock).toHaveBeenCalledWith({ cantidadLikes: -1, createdAt: -1 });
      expect(limitMock).toHaveBeenCalledWith(50);
      expect(res).toEqual({ total: 1, publicaciones: [{ _id: validPubId }] });
    });
  });

  describe('eliminarPropia', () => {
    it('debería lanzar BadRequestException si el ID de publicación es inválido', async () => {
      await expect(service.eliminarPropia('mal-id', validUserId)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('debería lanzar NotFoundException si la publicación no existe', async () => {
      publicacionModelMock.findOne.mockResolvedValue(null);

      await expect(service.eliminarPropia(validPubId, validUserId)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('debería lanzar ForbiddenException si no es autor ni administrador', async () => {
      publicacionModelMock.findOne.mockResolvedValue({
        _id: validPubId,
        autor: otherUserId,
        activo: true,
      });
      userModelMock.findById.mockResolvedValue({ _id: validUserId, perfil: 'usuario' });

      await expect(service.eliminarPropia(validPubId, validUserId)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('debería hacer baja lógica (activo = false) si es el autor', async () => {
      const pubMock = {
        _id: validPubId,
        autor: validUserId,
        activo: true,
        save: vi.fn().mockResolvedValue({ _id: validPubId, activo: false }),
      };
      publicacionModelMock.findOne.mockResolvedValue(pubMock);
      userModelMock.findById.mockResolvedValue({ _id: validUserId, perfil: 'usuario' });

      const res = await service.eliminarPropia(validPubId, validUserId);

      expect(pubMock.activo).toBe(false);
      expect(pubMock.save).toHaveBeenCalled();
      expect(res.activo).toBe(false);
    });

    it('debería permitir eliminar si el usuario es administrador', async () => {
      const pubMock = {
        _id: validPubId,
        autor: otherUserId,
        activo: true,
        save: vi.fn().mockResolvedValue({ _id: validPubId, activo: false }),
      };
      publicacionModelMock.findOne.mockResolvedValue(pubMock);
      userModelMock.findById.mockResolvedValue({ _id: validUserId, perfil: 'administrador' });

      await service.eliminarPropia(validPubId, validUserId);

      expect(pubMock.activo).toBe(false);
      expect(pubMock.save).toHaveBeenCalled();
    });
  });

  describe('darMeGusta', () => {
    it('debería sumar like si el usuario todavía no dio me gusta', async () => {
      const actualizada = { _id: validPubId, cantidadLikes: 1 };
      publicacionModelMock.findOneAndUpdate.mockResolvedValue(actualizada);

      const res = await service.darMeGusta(validPubId, validUserId);

      expect(res).toEqual(actualizada);
    });

    it('debería lanzar BadRequestException si ya había dado me gusta', async () => {
      publicacionModelMock.findOneAndUpdate.mockResolvedValue(null);
      publicacionModelMock.exists.mockResolvedValue({ _id: validPubId });

      await expect(service.darMeGusta(validPubId, validUserId)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('debería lanzar NotFoundException si la publicación no existe', async () => {
      publicacionModelMock.findOneAndUpdate.mockResolvedValue(null);
      publicacionModelMock.exists.mockResolvedValue(null);

      await expect(service.darMeGusta(validPubId, validUserId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('quitarMeGusta', () => {
    it('debería quitar like si el usuario ya había dado me gusta', async () => {
      const actualizada = { _id: validPubId, cantidadLikes: 0 };
      publicacionModelMock.findOneAndUpdate.mockResolvedValue(actualizada);

      const res = await service.quitarMeGusta(validPubId, validUserId);

      expect(res).toEqual(actualizada);
    });

    it('debería lanzar BadRequestException si no había dado me gusta antes', async () => {
      publicacionModelMock.findOneAndUpdate.mockResolvedValue(null);
      publicacionModelMock.exists.mockResolvedValue({ _id: validPubId });

      await expect(service.quitarMeGusta(validPubId, validUserId)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('obtenerPorId', () => {
    it('debería lanzar BadRequestException con ID inválido', async () => {
      await expect(service.obtenerPorId('no-es-objectid')).rejects.toThrow(BadRequestException);
    });

    it('debería lanzar NotFoundException si no encuentra la publicación', async () => {
      publicacionModelMock.findOne.mockReturnValue({
        populate: vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue(null) }),
      });

      await expect(service.obtenerPorId(validPubId)).rejects.toThrow(NotFoundException);
    });

    it('debería devolver la publicación encontrada', async () => {
      const pub = { _id: validPubId, titulo: 'Detalle' };
      publicacionModelMock.findOne.mockReturnValue({
        populate: vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue(pub) }),
      });

      const res = await service.obtenerPorId(validPubId);

      expect(res).toEqual(pub);
    });
  });
});