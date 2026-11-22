import { Test, TestingModule } from '@nestjs/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { JwtService } from '@nestjs/jwt';
import { PublicacionesController } from './publicaciones.controller.js';
import { PublicacionesService } from './publicaciones.service.js';

describe('PublicacionesController', () => {
  let controller: PublicacionesController;
  let publicacionesServiceMock: {
    obtenerPorId: ReturnType<typeof vi.fn>;
    crear: ReturnType<typeof vi.fn>;
    obtenerTodas: ReturnType<typeof vi.fn>;
    eliminarPropia: ReturnType<typeof vi.fn>;
    darMeGusta: ReturnType<typeof vi.fn>;
    quitarMeGusta: ReturnType<typeof vi.fn>;
  };

  const mockReq = { user: { sub: 'user-id-jwt' } };

  beforeEach(async () => {
    publicacionesServiceMock = {
      obtenerPorId: vi.fn(),
      crear: vi.fn(),
      obtenerTodas: vi.fn(),
      eliminarPropia: vi.fn(),
      darMeGusta: vi.fn(),
      quitarMeGusta: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [PublicacionesController],
      providers: [
        { provide: PublicacionesService, useValue: publicacionesServiceMock },
        {
          provide: JwtService,
          useValue: {
            verifyAsync: vi.fn(),
            sign: vi.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<PublicacionesController>(PublicacionesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('obtenerPublicacionPorId debería delegar al servicio', async () => {
    publicacionesServiceMock.obtenerPorId.mockResolvedValue({ _id: 'pub1' });

    const res = await controller.obtenerPublicacionPorId('pub1');

    expect(publicacionesServiceMock.obtenerPorId).toHaveBeenCalledWith('pub1');
    expect(res).toEqual({ _id: 'pub1' });
  });

  it('crearPublicacion debería usar req.user.sub y reenviar dto y file', async () => {
    const dto = { titulo: 'Hola', descripcion: 'Mundo' };
    const file = { originalname: 'foto.jpg' } as Express.Multer.File;
    publicacionesServiceMock.crear.mockResolvedValue({ _id: 'pub1' });

    const res = await controller.crearPublicacion(dto, mockReq, file);

    expect(publicacionesServiceMock.crear).toHaveBeenCalledWith(dto, 'user-id-jwt', file);
    expect(res).toEqual({ _id: 'pub1' });
  });

  it('obtenerPublicaciones debería convertir limit y offset a número', async () => {
    publicacionesServiceMock.obtenerTodas.mockResolvedValue({ total: 0, publicaciones: [] });

    await controller.obtenerPublicaciones('8', '16', 'likes', 'user-123');

    expect(publicacionesServiceMock.obtenerTodas).toHaveBeenCalledWith(8, 16, 'likes', 'user-123');
  });

  it('eliminarPublicacion debería pasar id y req.user.sub a eliminarPropia', async () => {
    publicacionesServiceMock.eliminarPropia.mockResolvedValue({ activo: false });

    await controller.eliminarPublicacion('pub1', mockReq);

    expect(publicacionesServiceMock.eliminarPropia).toHaveBeenCalledWith('pub1', 'user-id-jwt');
  });

  it('darLike debería pasar id y req.user.sub a darMeGusta', async () => {
    publicacionesServiceMock.darMeGusta.mockResolvedValue({ cantidadLikes: 1 });

    await controller.darLike('pub1', mockReq);

    expect(publicacionesServiceMock.darMeGusta).toHaveBeenCalledWith('pub1', 'user-id-jwt');
  });

  it('quitarLike debería pasar id y req.user.sub a quitarMeGusta', async () => {
    publicacionesServiceMock.quitarMeGusta.mockResolvedValue({ cantidadLikes: 0 });

    await controller.quitarLike('pub1', mockReq);

    expect(publicacionesServiceMock.quitarMeGusta).toHaveBeenCalledWith('pub1', 'user-id-jwt');
  });
});