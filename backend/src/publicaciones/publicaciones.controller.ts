import { Controller, Post, Param , Delete , Get, Body, UploadedFile, UseInterceptors, Query } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { PublicacionesService } from './publicaciones.service.js';
import { CrearPublicacionDto } from './dto/crear-publicacion.dto.js';
import { UseGuards } from '@nestjs/common';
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
  @UseInterceptors(FileInterceptor('file')) 
  async crearPublicacion(
    @Body() crearPublicacionDto: CrearPublicacionDto,
    @UploadedFile() file?: Express.Multer.File 
  ) {
    return this.publicacionesService.crear(crearPublicacionDto, file);
  }

@Get()
  async obtenerPublicaciones(
    @Query('limit') limit: string = '10', 
    @Query('offset') offset: string = '0', 
    @Query('orden') orden: string = 'fecha', 
    @Query('usuarioId') usuarioId?: string 
  ) {
    return this.publicacionesService.obtenerTodas(+limit, +offset, orden, usuarioId);
  }

@Delete(':id')
  async eliminarPublicacion(
    @Param('id') id: string,
    @Query('usuarioId') usuarioId: string 
  ) {
    return this.publicacionesService.eliminarPropia(id, usuarioId);
  }

  @Post(':id/like')
  async darLike(
    @Param('id') id: string,
    @Body('usuarioId') usuarioId: string 
  ) {
    return this.publicacionesService.darMeGusta(id, usuarioId);
  }

  @Delete(':id/like')
  async quitarLike(
    @Param('id') id: string,
    @Query('usuarioId') usuarioId: string 
  ) {
    return this.publicacionesService.quitarMeGusta(id, usuarioId);
  }

}