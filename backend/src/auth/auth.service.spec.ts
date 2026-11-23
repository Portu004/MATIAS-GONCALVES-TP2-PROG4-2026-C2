import { Test, TestingModule } from '@nestjs/testing';
import {
  BadRequestException,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service.js';
import { UsersService } from '../users/users.service.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';

describe('AuthService', () => {
  let service: AuthService;
  let usersService: {
    findByUsernameOrEmail: ReturnType<typeof vi.fn>;
    findById: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
  };
  let cloudinaryService: {
    uploadImage: ReturnType<typeof vi.fn>;
  };
  let jwtService: {
    sign: ReturnType<typeof vi.fn>;
    verifyAsync: ReturnType<typeof vi.fn>;
  };

  const mockUserBase = {
    _id: '65f1a2b3c4d5e6f7a8b9c0d1',
    nombre: 'Matías',
    apellido: 'Gonçalves',
    correo: 'matias@orbit.com',
    nombreUsuario: 'portu',
    perfil: 'usuario',
    contrasena: '',
  };

  beforeEach(async () => {
    usersService = {
      findByUsernameOrEmail: vi.fn(),
      findById: vi.fn(),
      create: vi.fn(),
    };

    cloudinaryService = {
      uploadImage: vi.fn(),
    };

    jwtService = {
      sign: vi.fn().mockReturnValue('token-jwt-mock'),
      verifyAsync: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: CloudinaryService, useValue: cloudinaryService },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    const dto = {
      nombre: 'Matías',
      apellido: 'Gonçalves',
      correo: 'matias@orbit.com',
      nombreUsuario: 'portu',
      contrasena: 'Password123',
      repetirContrasena: 'Password123',
      fechaNacimiento: '2004-11-28',
      descripcionBreve: 'Dev',
    } as any;

    it('debería registrar un usuario, devolver token con 15m y omitir la contraseña', async () => {
      usersService.findByUsernameOrEmail.mockResolvedValue(null);
      usersService.create.mockResolvedValue({
        toObject: () => ({ ...mockUserBase, contrasena: 'hashed-password' }),
      });

      const res = await service.register(dto);

      expect(jwtService.sign).toHaveBeenCalledWith(
        {
          sub: mockUserBase._id,
          correo: mockUserBase.correo,
          nombreUsuario: mockUserBase.nombreUsuario,
          perfil: 'usuario',
        },
        { expiresIn: '15m' },
      );
      expect(res.token).toBe('token-jwt-mock');
      expect(res.usuario).not.toHaveProperty('contrasena');
    });

    it('debería lanzar BadRequestException si las contraseñas no coinciden', async () => {
      await expect(
        service.register({ ...dto, repetirContrasena: 'OtraPassword1' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('debería lanzar ConflictException si el correo ya existe', async () => {
      usersService.findByUsernameOrEmail.mockResolvedValueOnce(mockUserBase);

      await expect(service.register(dto)).rejects.toThrow(ConflictException);
    });
  });

  describe('login', () => {
    it('debería validar credenciales y devolver usuario sin contraseña + token de 15m', async () => {
      const hash = await bcrypt.hash('Password123', 4);
      usersService.findByUsernameOrEmail.mockResolvedValue({
        contrasena: hash,
        toObject: () => ({ ...mockUserBase, contrasena: hash }),
      });

      const res = await service.login({
        identificador: 'portu',
        contrasena: 'Password123',
      });

      expect(jwtService.sign).toHaveBeenCalledWith(
        {
          sub: mockUserBase._id,
          correo: mockUserBase.correo,
          nombreUsuario: mockUserBase.nombreUsuario,
          perfil: 'usuario',
        },
        { expiresIn: '15m' },
      );
      expect(res.token).toBe('token-jwt-mock');
      expect(res.usuario).not.toHaveProperty('contrasena');
    });

    it('debería lanzar UnauthorizedException si las credenciales son inválidas', async () => {
      usersService.findByUsernameOrEmail.mockResolvedValue(null);

      await expect(
        service.login({ identificador: 'noexiste', contrasena: 'Password123' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('autorizar', () => {
    it('debería devolver los datos del usuario si el token es válido', async () => {
      jwtService.verifyAsync.mockResolvedValue({
        sub: mockUserBase._id,
        correo: mockUserBase.correo,
        nombreUsuario: mockUserBase.nombreUsuario,
        perfil: 'usuario',
      });
      usersService.findById.mockResolvedValue({
        toObject: () => ({ ...mockUserBase, contrasena: 'secret' }),
      });

      const res = await service.autorizar('token-valido');

      expect(jwtService.verifyAsync).toHaveBeenCalledWith('token-valido');
      expect(res.correo).toBe(mockUserBase.correo);
      expect(res).not.toHaveProperty('contrasena');
    });

    it('debería lanzar UnauthorizedException si no se envía token', async () => {
      await expect(service.autorizar('')).rejects.toThrow(UnauthorizedException);
    });

    it('debería lanzar UnauthorizedException (401) si el token es inválido o expirado', async () => {
      jwtService.verifyAsync.mockRejectedValue(new Error('jwt expired'));

      await expect(service.autorizar('token-vencido')).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });

  describe('refrescar', () => {
    it('debería generar un nuevo token con la misma payload y vencimiento de 15m', async () => {
      jwtService.verifyAsync.mockResolvedValue({
        sub: mockUserBase._id,
        correo: mockUserBase.correo,
        nombreUsuario: mockUserBase.nombreUsuario,
        perfil: 'usuario',
        iat: 1000,
        exp: 1900,
      });
      usersService.findById.mockResolvedValue({
        ...mockUserBase,
        activo: true,
      });
      jwtService.sign.mockReturnValue('nuevo-token-jwt');

      const res = await service.refrescar('token-actual');

      expect(jwtService.sign).toHaveBeenCalledWith(
        {
          sub: mockUserBase._id,
          correo: mockUserBase.correo,
          nombreUsuario: mockUserBase.nombreUsuario,
          perfil: 'usuario',
        },
        { expiresIn: '15m' },
      );
      expect(res).toEqual({ token: 'nuevo-token-jwt' });
    });

    it('debería lanzar UnauthorizedException si el token es inválido', async () => {
      jwtService.verifyAsync.mockRejectedValue(new Error('invalid signature'));

      await expect(service.refrescar('token-roto')).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});