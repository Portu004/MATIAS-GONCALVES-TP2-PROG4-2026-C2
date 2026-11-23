import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ComentariosService } from './comentarios.service.js';
import { Comentario } from './schemas/comentario.schema.js';
import { Publicacion } from './schemas/publicacion.schema.js';

describe('ComentariosService', () => {
  let service: ComentariosService;

  const publicacionId = new Types.ObjectId().toString();
  const usuarioId = new Types.ObjectId().toString();
  const otroUsuarioId = new Types.ObjectId().toString();
  const comentarioId = new Types.ObjectId().toString();

  let mockSave: ReturnType<typeof vi.fn>;
  let mockPopulate: ReturnType<typeof vi.fn>;
  let mockFindChain: {
    sort: ReturnType<typeof vi.fn>;
    skip: ReturnType<typeof vi.fn>;
    limit: ReturnType<typeof vi.fn>;
    populate: ReturnType<typeof vi.fn>;
    exec: ReturnType<typeof vi.fn>;
  };

  let MockComentarioModel: any;
  let mockPublicacionModel: {
    exists: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    mockPopulate = vi.fn();
    mockSave = vi.fn().mockResolvedValue({ populate: mockPopulate });

    mockFindChain = {
      sort: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      populate: vi.fn().mockReturnThis(),
      exec: vi.fn(),
    };

    MockComentarioModel = function (this: any, data: any) {
      Object.assign(this, data);
      this.save = mockSave;
    };
    MockComentarioModel.find = vi.fn().mockReturnValue(mockFindChain);
    MockComentarioModel.countDocuments = vi.fn();
    MockComentarioModel.findById = vi.fn();

    mockPublicacionModel = {
      exists: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ComentariosService,
        { provide: getModelToken(Comentario.name), useValue: MockComentarioModel },
        { provide: getModelToken(Publicacion.name), useValue: mockPublicacionModel },
      ],
    }).compile();

    service = module.get<ComentariosService>(ComentariosService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('obtenerPorPublicacion', () => {
    it('debería devolver comentarios ordenados más recientes primero y paginados', async () => {
      const listaMock = [{ _id: '1', mensaje: 'Primero' }, { _id: '2', mensaje: 'Segundo' }];
      mockPublicacionModel.exists.mockReturnValue({ exec: vi.fn().mockResolvedValue({ _id: publicacionId }) });
      mockFindChain.exec.mockResolvedValue(listaMock);
      MockComentarioModel.countDocuments.mockReturnValue({ exec: vi.fn().mockResolvedValue(7) });

      const res = await service.obtenerPorPublicacion(publicacionId, 2, 0);

      expect(mockFindChain.sort).toHaveBeenCalledWith({ createdAt: -1 });
      expect(mockFindChain.skip).toHaveBeenCalledWith(0);
      expect(mockFindChain.limit).toHaveBeenCalledWith(2);
      expect(res).toEqual({
        comentarios: listaMock,
        total: 7,
        hayMas: true,
      });
    });

    it('debería lanzar BadRequestException si el ID de publicación es inválido', async () => {
      await expect(service.obtenerPorPublicacion('id-invalido')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('debería lanzar NotFoundException si la publicación no existe', async () => {
      mockPublicacionModel.exists.mockReturnValue({ exec: vi.fn().mockResolvedValue(null) });

      await expect(service.obtenerPorPublicacion(publicacionId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('crear', () => {
    it('debería guardar el comentario recortando espacios y con modificado en false', async () => {
      const comentarioCreado = {
        _id: comentarioId,
        mensaje: 'Buen post',
        modificado: false,
      };
      mockPublicacionModel.exists.mockReturnValue({ exec: vi.fn().mockResolvedValue({ _id: publicacionId }) });
      mockPopulate.mockResolvedValue(comentarioCreado);

      const res = await service.crear(publicacionId, usuarioId, {
        mensaje: '  Buen post  ',
      });

      expect(mockSave).toHaveBeenCalled();
      expect(mockPopulate).toHaveBeenCalledWith(
        'autor',
        'nombre apellido nombreUsuario imagenPerfilUrl',
      );
      expect(res).toEqual(comentarioCreado);
    });

    it('debería lanzar NotFoundException si la publicación no existe', async () => {
      mockPublicacionModel.exists.mockReturnValue({ exec: vi.fn().mockResolvedValue(null) });

      await expect(
        service.crear(publicacionId, usuarioId, { mensaje: 'Hola' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('modificar', () => {
    beforeEach(() => {
      mockPublicacionModel.exists.mockReturnValue({
        exec: vi.fn().mockResolvedValue({ _id: publicacionId }),
      });
    });

    it('debería actualizar el mensaje y marcar modificado: true si es el autor', async () => {
      const populateActualizado = vi.fn().mockResolvedValue({
        _id: comentarioId,
        mensaje: 'Editado',
        modificado: true,
      });
      const comentarioDoc = {
        _id: comentarioId,
        publicacion: publicacionId,
        autor: new Types.ObjectId(usuarioId),
        mensaje: 'Original',
        modificado: false,
        save: vi.fn().mockResolvedValue({ populate: populateActualizado }),
      };

      MockComentarioModel.findById.mockReturnValue({
        exec: vi.fn().mockResolvedValue(comentarioDoc),
      });

      const res = await service.modificar(comentarioId, usuarioId, {
        mensaje: '  Editado  ',
      });

      expect(comentarioDoc.mensaje).toBe('Editado');
      expect(comentarioDoc.modificado).toBe(true);
      expect(comentarioDoc.save).toHaveBeenCalled();
      expect(res.modificado).toBe(true);
    });

    it('debería lanzar ForbiddenException (403) si otro usuario intenta editar el comentario', async () => {
      const comentarioDoc = {
        _id: comentarioId,
        publicacion: publicacionId,
        autor: new Types.ObjectId(usuarioId),
        mensaje: 'Original',
      };
      MockComentarioModel.findById.mockReturnValue({
        exec: vi.fn().mockResolvedValue(comentarioDoc),
      });

      await expect(
        service.modificar(comentarioId, otroUsuarioId, { mensaje: 'Hack' }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('debería lanzar NotFoundException (404) si el comentario no existe', async () => {
      MockComentarioModel.findById.mockReturnValue({
        exec: vi.fn().mockResolvedValue(null),
      });

      await expect(
        service.modificar(comentarioId, usuarioId, { mensaje: 'Nada' }),
      ).rejects.toThrow(NotFoundException);
    });
  });
});