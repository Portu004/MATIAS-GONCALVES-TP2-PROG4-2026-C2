import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { UsersService } from './users.service.js';
import { User } from './schemas/user.schema.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';

vi.mock('bcrypt', () => ({
  hash: vi.fn().mockResolvedValue('hashed_password'),
  default: { hash: vi.fn().mockResolvedValue('hashed_password') },
}));

describe('UsersService', () => {
  let service: UsersService;
  let saveMock: ReturnType<typeof vi.fn>;
  let userModelMock: any;
  let cloudinaryServiceMock: { uploadImage: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    saveMock = vi.fn();

    userModelMock = vi.fn(function (data: any) {
      return {
        ...data,
        save: saveMock,
      };
    });
    userModelMock.find = vi.fn();
    userModelMock.findOne = vi.fn();
    userModelMock.findById = vi.fn();
    userModelMock.findByIdAndUpdate = vi.fn();

    cloudinaryServiceMock = {
      uploadImage: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getModelToken(User.name), useValue: userModelMock },
        { provide: CloudinaryService, useValue: cloudinaryServiceMock },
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

  // --- Tests nuevos Sprint 4 ---

  it('findAll debería listar usuarios sin contraseña ordenados por fecha descendente', async () => {
    const usuarios = [{ _id: '1', nombreUsuario: 'admin' }];
    const execMock = vi.fn().mockResolvedValue(usuarios);
    const sortMock = vi.fn().mockReturnValue({ exec: execMock });
    const selectMock = vi.fn().mockReturnValue({ sort: sortMock });
    userModelMock.find.mockReturnValue({ select: selectMock });

    const res = await service.findAll();

    expect(userModelMock.find).toHaveBeenCalled();
    expect(selectMock).toHaveBeenCalledWith('-contrasena');
    expect(sortMock).toHaveBeenCalledWith({ createdAt: -1 });
    expect(res).toEqual(usuarios);
  });

  it('createFromAdmin debería crear un usuario con imagen, rol y devolverlo sin contraseña', async () => {
    const dto: any = {
      nombre: 'Ana',
      apellido: 'Pérez',
      correo: 'ana@orbit.com',
      nombreUsuario: 'anaperez',
      contrasena: 'Password1',
      repetirContrasena: 'Password1',
      perfil: 'administrador',
    };
    const fileMock = { originalname: 'avatar.png' } as Express.Multer.File;

    userModelMock.findOne.mockReturnValue({
      exec: vi.fn().mockResolvedValue(null),
    });
    cloudinaryServiceMock.uploadImage.mockResolvedValue({
      secure_url: 'https://cloudinary.com/avatar.png',
    });
    saveMock.mockResolvedValue({
      toObject: () => ({
        _id: 'new-id',
        nombre: 'Ana',
        apellido: 'Pérez',
        correo: 'ana@orbit.com',
        nombreUsuario: 'anaperez',
        contrasena: 'hashed_password',
        perfil: 'administrador',
        activo: true,
        imagenPerfilUrl: 'https://cloudinary.com/avatar.png',
      }),
    });

    const res = await service.createFromAdmin(dto, fileMock);

    expect(cloudinaryServiceMock.uploadImage).toHaveBeenCalledWith(fileMock);
    expect(res).not.toHaveProperty('contrasena');
    expect(res.perfil).toBe('administrador');
    expect(res.imagenPerfilUrl).toBe('https://cloudinary.com/avatar.png');
  });

  it('createFromAdmin debería lanzar BadRequestException si las contraseñas no coinciden', async () => {
    const dto: any = {
      correo: 'ana@orbit.com',
      nombreUsuario: 'anaperez',
      contrasena: 'Password1',
      repetirContrasena: 'OtraPassword1',
    };

    await expect(service.createFromAdmin(dto)).rejects.toThrow(BadRequestException);
  });

  it('createFromAdmin debería lanzar ConflictException si el correo ya existe', async () => {
    const dto: any = {
      correo: 'ana@orbit.com',
      nombreUsuario: 'anaperez',
      contrasena: 'Password1',
      repetirContrasena: 'Password1',
    };
    userModelMock.findOne.mockReturnValue({
      exec: vi.fn().mockResolvedValue({ _id: 'existente' }),
    });

    await expect(service.createFromAdmin(dto)).rejects.toThrow(ConflictException);
  });

  it('deshabilitar debería marcar activo en false para un usuario válido', async () => {
    const userId = new Types.ObjectId().toString();
    const adminId = new Types.ObjectId().toString();
    const updatedUser = { _id: userId, activo: false };

    userModelMock.findByIdAndUpdate.mockReturnValue({
      select: vi.fn().mockReturnValue({
        exec: vi.fn().mockResolvedValue(updatedUser),
      }),
    });

    const res = await service.deshabilitar(userId, adminId);

    expect(userModelMock.findByIdAndUpdate).toHaveBeenCalledWith(
      userId,
      { activo: false },
      { new: true },
    );
    expect(res).toEqual(updatedUser);
  });

  it('deshabilitar debería lanzar BadRequestException si el admin intenta deshabilitarse a sí mismo', async () => {
    const sameId = new Types.ObjectId().toString();

    await expect(service.deshabilitar(sameId, sameId)).rejects.toThrow(
      BadRequestException,
    );
    expect(userModelMock.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it('rehabilitar debería marcar activo en true o lanzar NotFoundException si no existe', async () => {
    const userId = new Types.ObjectId().toString();
    const updatedUser = { _id: userId, activo: true };

    userModelMock.findByIdAndUpdate.mockReturnValueOnce({
      select: vi.fn().mockReturnValue({
        exec: vi.fn().mockResolvedValue(updatedUser),
      }),
    });

    const res = await service.rehabilitar(userId);
    expect(userModelMock.findByIdAndUpdate).toHaveBeenCalledWith(
      userId,
      { activo: true },
      { new: true },
    );
    expect(res).toEqual(updatedUser);

    userModelMock.findByIdAndUpdate.mockReturnValueOnce({
      select: vi.fn().mockReturnValue({
        exec: vi.fn().mockResolvedValue(null),
      }),
    });

    await expect(service.rehabilitar(userId)).rejects.toThrow(NotFoundException);
  });
});