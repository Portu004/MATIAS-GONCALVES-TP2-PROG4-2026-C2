import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { ComentariosService } from './comentarios.service.js';
import { ComentarioDto } from './dto/comentario.dto.js';

@UseGuards(JwtAuthGuard)
@Controller('comentarios')
export class ComentariosController {
  constructor(private readonly comentariosService: ComentariosService) {}

  @Get(':publicacionId')
  obtenerComentarios(
    @Param('publicacionId') publicacionId: string,
    @Query('limit') limit: string = '5',
    @Query('offset') offset: string = '0',
  ) {
    return this.comentariosService.obtenerPorPublicacion(
      publicacionId,
      Math.max(1, +limit || 5),
      Math.max(0, +offset || 0),
    );
  }

  @Post(':publicacionId')
  crearComentario(
    @Param('publicacionId') publicacionId: string,
    @Body() dto: ComentarioDto,
    @Request() req: any,
  ) {
    return this.comentariosService.crear(publicacionId, req.user.sub, dto);
  }

  @Put(':comentarioId')
  modificarComentario(
    @Param('comentarioId') comentarioId: string,
    @Body() dto: ComentarioDto,
    @Request() req: any,
  ) {
    return this.comentariosService.modificar(comentarioId, req.user.sub, dto);
  }
}