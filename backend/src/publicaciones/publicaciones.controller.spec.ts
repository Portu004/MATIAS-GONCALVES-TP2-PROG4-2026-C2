import { Test, TestingModule } from '@nestjs/testing';
import { describe, it, expect, beforeEach } from 'vitest';
import { PublicacionesController } from './publicaciones.controller.js';
import { PublicacionesService } from './publicaciones.service.js';

describe('PublicacionesController', () => {
  let controller: PublicacionesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PublicacionesController],
      providers: [
        { provide: PublicacionesService, useValue: {} },
      ],
    }).compile();

    controller = module.get<PublicacionesController>(PublicacionesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});