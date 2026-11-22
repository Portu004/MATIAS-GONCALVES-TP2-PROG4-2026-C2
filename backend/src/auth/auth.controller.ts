import {
  Controller,
  Post,
  Body,
  Headers,
  UseInterceptors,
  UploadedFile,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { Throttle } from '@nestjs/throttler';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  private extraerToken(authHeader?: string, bodyToken?: string): string {
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.slice(7);
    }
    return bodyToken || '';
  }

  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('registro')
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
  registrar(
    @Body() body: RegisterDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.authService.register(body, file);
  }

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() body: LoginDto) {
    return this.authService.login(body);
  }

  @Post('autorizar')
  @HttpCode(HttpStatus.OK)
  autorizar(
    @Headers('authorization') authHeader?: string,
    @Body('token') bodyToken?: string,
  ) {
    const token = this.extraerToken(authHeader, bodyToken);
    return this.authService.autorizar(token);
  }

  @Post('refrescar')
  @HttpCode(HttpStatus.OK)
  refrescar(
    @Headers('authorization') authHeader?: string,
    @Body('token') bodyToken?: string,
  ) {
    const token = this.extraerToken(authHeader, bodyToken);
    return this.authService.refrescar(token);
  }
}