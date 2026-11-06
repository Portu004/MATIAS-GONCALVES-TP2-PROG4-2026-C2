import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js'; 
import 'multer';


@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly cloudinaryService: CloudinaryService 
  ) {}

  async register(dto: RegisterDto, file?: Express.Multer.File) {
    if (dto.contrasena !== dto.repetirContrasena) {
      throw new BadRequestException('Las contraseñas no coinciden');
    }
    
    // sprint 1: contraseña encriptada
    const hashedPassword = await bcrypt.hash(dto.contrasena, 10);
    const { repetirContrasena, ...userData } = dto;
    
    // logica de Cloudinary: si hay imagen, se sube y obtengo la URL
    let imagenUrl = null;
    if (file) {
      const uploadResult = await this.cloudinaryService.uploadImage(file);
      imagenUrl = uploadResult.secure_url;
    }

    await this.usersService.create({
      ...userData,
      contrasena: hashedPassword,
      perfil: 'usuario', 
      imagenPerfilUrl: imagenUrl 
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