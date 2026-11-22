import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { UsersService } from './users.service.js';
import { User } from './schemas/user.schema.js';

describe('UsersService', () => {
  let service: UsersService;
  let saveMock: ReturnType<typeof vi.fn>;
  let userModelMock: any;

  beforeEach(async () => {
    saveMock = vi.fn();

    userModelMock = vi.fn(function (data: any) {
      return {
        ...data,
        save: saveMock,
      };
    });
    userModelMock.findOne = vi.fn();
    userModelMock.findById = vi.fn();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getModelToken(User.name), useValue: userModelMock },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('create debería instanciar el modelo y guardar el usuario', async () => {
    const userData = { correo: 'matias@orbit.com', nombreUsuario: 'portu' };
    saveMock.mockResolvedValue({ _id: '123', ...userData });

    const res = await service.create(userData);

    expect(userModelMock).toHaveBeenCalledWith(userData);
    expect(saveMock).toHaveBeenCalled();
    expect(res).toEqual({ _id: '123', ...userData });
  });

  it('findByUsernameOrEmail debería buscar por correo o nombreUsuario', async () => {
    const usuario = { _id: '123', nombreUsuario: 'portu' };
    userModelMock.findOne.mockReturnValue({
      exec: vi.fn().mockResolvedValue(usuario),
    });

    const res = await service.findByUsernameOrEmail('portu');

    expect(userModelMock.findOne).toHaveBeenCalledWith({
      $or: [{ correo: 'portu' }, { nombreUsuario: 'portu' }],
    });
    expect(res).toEqual(usuario);
  });

  it('findById debería devolver null sin consultar la DB si el ID es inválido', async () => {
    const res = await service.findById('id-invalido');

    expect(res).toBeNull();
    expect(userModelMock.findById).not.toHaveBeenCalled();
  });

  it('findById debería buscar y devolver el usuario si el ObjectId es válido', async () => {
    const validId = new Types.ObjectId().toString();
    const usuario = { _id: validId, nombreUsuario: 'portu' };
    userModelMock.findById.mockReturnValue({
      exec: vi.fn().mockResolvedValue(usuario),
    });

    const res = await service.findById(validId);

    expect(userModelMock.findById).toHaveBeenCalledWith(validId);
    expect(res).toEqual(usuario);
  });
});