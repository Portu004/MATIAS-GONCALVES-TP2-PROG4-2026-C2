import { Test, TestingModule } from '@nestjs/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { EstadisticasController } from './estadisticas.controller.js';
import { EstadisticasService } from './estadisticas.service.js';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard.js';
import { AdminGuard } from '../../auth/guards/admin.guard.js';

describe('EstadisticasController', () => {
  let controller: EstadisticasController;
  let serviceMock: {
    publicacionesPorUsuario: ReturnType<typeof vi.fn>;
    comentariosEnTiempo: ReturnType<typeof vi.fn>;
    comentariosPorPublicacion: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    serviceMock = {
      publicacionesPorUsuario: vi.fn(),
      comentariosEnTiempo: vi.fn(),
      comentariosPorPublicacion: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [EstadisticasController],
      providers: [{ provide: EstadisticasService, useValue: serviceMock }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(AdminGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<EstadisticasController>(EstadisticasController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('publicacionesPorUsuario debería delegar los filtros al servicio', async () => {
    const esperado = [{ nombreUsuario: 'portu', cantidad: 3 }];
    serviceMock.publicacionesPorUsuario.mockResolvedValue(esperado);

    const res = await controller.publicacionesPorUsuario('2026-11-01', '2026-11-22');

    expect(serviceMock.publicacionesPorUsuario).toHaveBeenCalledWith(
      '2026-11-01',
      '2026-11-22',
    );
    expect(res).toEqual(esperado);
  });

  it('comentariosPorTiempo debería delegar a comentariosEnTiempo en el servicio', async () => {
    const esperado = { total: 5, porFecha: [{ fecha: '2026-11-21', cantidad: 5 }] };
    serviceMock.comentariosEnTiempo.mockResolvedValue(esperado);

    const res = await controller.comentariosPorTiempo('2026-11-01', '2026-11-22');

    expect(serviceMock.comentariosEnTiempo).toHaveBeenCalledWith(
      '2026-11-01',
      '2026-11-22',
    );
    expect(res).toEqual(esperado);
  });

  it('comentariosPorPublicacion debería delegar los filtros al servicio', async () => {
    const esperado = [{ publicacionId: '1', titulo: 'Post', cantidad: 2 }];
    serviceMock.comentariosPorPublicacion.mockResolvedValue(esperado);

    const res = await controller.comentariosPorPublicacion('2026-11-01', '2026-11-22');

    expect(serviceMock.comentariosPorPublicacion).toHaveBeenCalledWith(
      '2026-11-01',
      '2026-11-22',
    );
    expect(res).toEqual(esperado);
  });
});