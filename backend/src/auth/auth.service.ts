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

    // sprint 1: contraseña encriptada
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

    // sprint 1: encriptar para confirmar
    if (!user || !(await bcrypt.compare(dto.contrasena, user.contrasena))) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // sprint 1: solo devuelvo todos los datos del usuario
    return user; 
  }
}