import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(private readonly usersService: UsersService) {}

  async register(dto: RegisterDto) {
    if (dto.contrasena !== dto.repetirContrasena) {
      throw new BadRequestException('Las contraseñas no coinciden');
    }

    // Sprint 1: Contraseña encriptada
    const hashedPassword = await bcrypt.hash(dto.contrasena, 10);
    const { repetirContrasena, ...userData } = dto;
    
    await this.usersService.create({
      ...userData,
      contrasena: hashedPassword,
      perfil: 'usuario'
    });

    return { message: 'Usuario registrado exitosamente' };
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByUsernameOrEmail(dto.identificador);

    // Sprint 1: Encriptar para confirmar
    if (!user || !(await bcrypt.compare(dto.contrasena, user.contrasena))) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // Sprint 1: Solo devolver todos los datos del usuario
    return user; 
  }
}