import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Request,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UsersService } from './users.service.js';
import { CreateUserAdminDto } from './dto/create-user-admin.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { AdminGuard } from '../auth/guards/admin.guard.js';

@UseGuards(JwtAuthGuard, AdminGuard)
@Controller('usuarios')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  listarUsuarios() {
    return this.usersService.findAll();
  }

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 5 * 1024 * 1024 },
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
  crearUsuario(
    @Body() dto: CreateUserAdminDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.usersService.createFromAdmin(dto, file);
  }

  @Delete(':id')
  deshabilitarUsuario(@Param('id') id: string, @Request() req: any) {
    return this.usersService.deshabilitar(id, req.user.sub);
  }

  @Post(':id/rehabilitar')
  @HttpCode(HttpStatus.OK)
  rehabilitarUsuario(@Param('id') id: string) {
    return this.usersService.rehabilitar(id);
  }
}