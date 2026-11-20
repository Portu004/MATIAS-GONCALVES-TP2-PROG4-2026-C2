import {
  Controller,
  Post,
  Body,
  Headers,
  UseInterceptors,
  UploadedFile,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  private extraerToken(authHeader?: string, bodyToken?: string): string {
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.slice(7);
    }
    return bodyToken || '';
  }

  @Post('registro')
  @UseInterceptors(FileInterceptor('file'))
  registrar(
    @Body() body: RegisterDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.authService.register(body, file);
  }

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