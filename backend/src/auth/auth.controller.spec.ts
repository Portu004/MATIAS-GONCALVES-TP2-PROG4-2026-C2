import { Test, TestingModule } from '@nestjs/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

describe('AuthController', () => {
  let controller: AuthController;
  let authServiceMock: {
    register: ReturnType<typeof vi.fn>;
    login: ReturnType<typeof vi.fn>;
    autorizar: ReturnType<typeof vi.fn>;
    refrescar: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    authServiceMock = {
      register: vi.fn(),
      login: vi.fn(),
      autorizar: vi.fn(),
      refrescar: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: authServiceMock }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('registrar debería delegar body y file a authService.register', async () => {
    const dto = { correo: 'test@orbit.com', nombreUsuario: 'portu' } as any;
    const file = { originalname: 'avatar.png' } as Express.Multer.File;
    authServiceMock.register.mockResolvedValue({ token: 'jwt' });

    const res = await controller.registrar(dto, file);

    expect(authServiceMock.register).toHaveBeenCalledWith(dto, file);
    expect(res).toEqual({ token: 'jwt' });
  });

  it('login debería delegar credenciales a authService.login', async () => {
    const dto = { identificador: 'portu', contrasena: 'Password1' } as any;
    authServiceMock.login.mockResolvedValue({ token: 'jwt' });

    const res = await controller.login(dto);

    expect(authServiceMock.login).toHaveBeenCalledWith(dto);
    expect(res).toEqual({ token: 'jwt' });
  });

  it('autorizar debería extraer el token del header Bearer', async () => {
    authServiceMock.autorizar.mockResolvedValue({ correo: 'test@orbit.com' });

    const res = await controller.autorizar('Bearer mi-token-123', undefined);

    expect(authServiceMock.autorizar).toHaveBeenCalledWith('mi-token-123');
    expect(res).toEqual({ correo: 'test@orbit.com' });
  });

  it('autorizar debería usar el token del body si no hay header Bearer', async () => {
    authServiceMock.autorizar.mockResolvedValue({ correo: 'test@orbit.com' });

    await controller.autorizar(undefined, 'token-body');

    expect(authServiceMock.autorizar).toHaveBeenCalledWith('token-body');
  });

  it('autorizar debería pasar string vacío si no se envía ningún token', async () => {
    await controller.autorizar(undefined, undefined);

    expect(authServiceMock.autorizar).toHaveBeenCalledWith('');
  });

  it('refrescar debería extraer el token del header Bearer', async () => {
    authServiceMock.refrescar.mockResolvedValue({ token: 'nuevo-jwt' });

    const res = await controller.refrescar('Bearer token-viejo', undefined);

    expect(authServiceMock.refrescar).toHaveBeenCalledWith('token-viejo');
    expect(res).toEqual({ token: 'nuevo-jwt' });
  });

  it('refrescar debería usar el token del body como fallback', async () => {
    authServiceMock.refrescar.mockResolvedValue({ token: 'nuevo-jwt' });

    await controller.refrescar(undefined, 'token-body');

    expect(authServiceMock.refrescar).toHaveBeenCalledWith('token-body');
  });
});