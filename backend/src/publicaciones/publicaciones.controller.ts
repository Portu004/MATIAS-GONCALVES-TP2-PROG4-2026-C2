import {
  Controller,
  Post,
  Param,
  Delete,
  Get,
  Body,
  UploadedFile,
  UseInterceptors,
  Query,
  UseGuards,
  Request,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { PublicacionesService } from './publicaciones.service.js';
import { CrearPublicacionDto } from './dto/crear-publicacion.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

@UseGuards(JwtAuthGuard)
@Controller('publicaciones')
export class PublicacionesController {
  constructor(private readonly publicacionesService: PublicacionesService) {}

  @Get(':id')
  async obtenerPublicacionPorId(@Param('id') id: string) {
    return this.publicacionesService.obtenerPorId(id);
  }

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
      fileFilter: (_req, file, cb) => {
        if (!/^image\/(jpeg|png|webp|gif)$/.test(file.mimetype)) {
          return cb(
            new BadRequestException('Solo se permiten imágenes (JPEG, PNG, WEBP o GIF)'),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  async crearPublicacion(
    @Body() crearPublicacionDto: CrearPublicacionDto,
    @Request() req: any,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.publicacionesService.crear(crearPublicacionDto, req.user.sub, file);
  }

  @Get()
  async obtenerPublicaciones(
    @Query('limit') limit: string = '10',
    @Query('offset') offset: string = '0',
    @Query('orden') orden: string = 'fecha',
    @Query('usuarioId') usuarioId?: string,
  ) {
    return this.publicacionesService.obtenerTodas(+limit, +offset, orden, usuarioId);
  }

  @Delete(':id')
  async eliminarPublicacion(@Param('id') id: string, @Request() req: any) {
    return this.publicacionesService.eliminarPropia(id, req.user.sub);
  }

  @Post(':id/like')
  async darLike(@Param('id') id: string, @Request() req: any) {
    return this.publicacionesService.darMeGusta(id, req.user.sub);
  }

  @Delete(':id/like')
  async quitarLike(@Param('id') id: string, @Request() req: any) {
    return this.publicacionesService.quitarMeGusta(id, req.user.sub);
  }
}