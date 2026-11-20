import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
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
    private readonly cloudinaryService: CloudinaryService,
    private readonly jwtService: JwtService,
  ) {}

  private generarToken(user: any): string {
    const payload = {
      sub: user._id.toString(),
      correo: user.correo,
      nombreUsuario: user.nombreUsuario,
      perfil: user.perfil,
    };
    return this.jwtService.sign(payload, { expiresIn: '15m' });
  }

  async register(dto: RegisterDto, file?: Express.Multer.File) {
    if (dto.contrasena !== dto.repetirContrasena) {
      throw new BadRequestException('Las contraseñas no coinciden');
    }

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
      const usuarioCreado = await this.usersService.create({
        ...userData,
        contrasena: hashedPassword,
        perfil: 'usuario',
        imagenPerfilUrl: imagenUrl,
      });

      const { contrasena, ...userSinPassword } = usuarioCreado.toObject();
      const token = this.generarToken(userSinPassword);

      return {
        message: 'Usuario registrado exitosamente',
        usuario: userSinPassword,
        token,
      };
    } catch (error: any) {
      if (error?.code === 11000) {
        throw new ConflictException('El correo o nombre de usuario ya existe');
      }
      throw error;
    }
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByUsernameOrEmail(dto.identificador);

    if (!user || !(await bcrypt.compare(dto.contrasena, user.contrasena))) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const { contrasena, ...userSinPassword } = user.toObject();
    const token = this.generarToken(userSinPassword);

    return {
      usuario: userSinPassword,
      token,
    };
  }

  async autorizar(token: string) {
    if (!token) {
      throw new UnauthorizedException('Token no proporcionado');
    }

    try {
      const payload = await this.jwtService.verifyAsync(token);
      const user = await this.usersService.findByUsernameOrEmail(payload.correo);

      if (!user) {
        throw new UnauthorizedException('Usuario no encontrado');
      }

      const { contrasena, ...userSinPassword } = user.toObject();
      return userSinPassword;
    } catch {
      throw new UnauthorizedException('Token inválido o expirado');
    }
  }

  async refrescar(token: string) {
    if (!token) {
      throw new UnauthorizedException('Token no proporcionado');
    }

    try {
      const payload = await this.jwtService.verifyAsync(token);
      const nuevoPayload = {
        sub: payload.sub,
        correo: payload.correo,
        nombreUsuario: payload.nombreUsuario,
        perfil: payload.perfil,
      };

      const nuevoToken = this.jwtService.sign(nuevoPayload, { expiresIn: '15m' });
      return { token: nuevoToken };
    } catch {
      throw new UnauthorizedException('Token inválido o expirado');
    }
  }
}