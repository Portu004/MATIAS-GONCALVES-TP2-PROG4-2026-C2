import { Injectable, UnauthorizedException, BadRequestException, ConflictException } from '@nestjs/common';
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

    // verifico duplicados antes de subir imagen o guardar
    const existeCorreo = await this.usersService.findByUsernameOrEmail(dto.correo);
    if (existeCorreo) {
      throw new ConflictException('El correo ya está registrado');
    }

    const existeUsuario = await this.usersService.findByUsernameOrEmail(dto.nombreUsuario);
    if (existeUsuario) {
      throw new ConflictException('El nombre de usuario ya está en uso');
    }

    const hashedPassword = await bcrypt.hash(dto.contrasena, 10);
    const { repetirContrasena, ...userData } = dto;

    let imagenUrl = null;
    if (file) {
      const uploadResult = await this.cloudinaryService.uploadImage(file);
      imagenUrl = uploadResult.secure_url;
    }

    try {
      await this.usersService.create({
        ...userData,
        contrasena: hashedPassword,
        perfil: 'usuario',
        imagenPerfilUrl: imagenUrl,
      });
    } catch (error: any) {
      if (error?.code === 11000) {
        throw new ConflictException('El correo o nombre de usuario ya existe');
      }
      throw error;
    }

    return { message: 'Usuario registrado exitosamente' };
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByUsernameOrEmail(dto.identificador);

    if (!user || !(await bcrypt.compare(dto.contrasena, user.contrasena))) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // para no devolver el hash de la contraseña
    const { contrasena, ...userSinPassword } = user.toObject();
    return userSinPassword;
  }
}