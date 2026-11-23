import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, isValidObjectId } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from './schemas/user.schema.js';
import { CreateUserAdminDto } from './dto/create-user-admin.dto.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';
import 'multer';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  async create(userData: any): Promise<UserDocument> {
    const newUser = new this.userModel(userData);
    return newUser.save();
  }

  async findByUsernameOrEmail(identificador: string): Promise<UserDocument | null> {
    return this.userModel
      .findOne({
        $or: [{ correo: identificador }, { nombreUsuario: identificador }],
      })
      .exec();
  }

  async findById(id: string) {
    if (!isValidObjectId(id)) {
      return null;
    }
    return this.userModel.findById(id).exec();
  }

  async findAll() {
    return this.userModel.find().select('-contrasena').sort({ createdAt: -1 }).exec();
  }

  async createFromAdmin(dto: CreateUserAdminDto, file?: Express.Multer.File) {
    if (dto.contrasena !== dto.repetirContrasena) {
      throw new BadRequestException('Las contraseñas no coinciden');
    }

    const existeCorreo = await this.findByUsernameOrEmail(dto.correo);
    if (existeCorreo) {
      throw new ConflictException('El correo ya está registrado');
    }

    const existeUsuario = await this.findByUsernameOrEmail(dto.nombreUsuario);
    if (existeUsuario) {
      throw new ConflictException('El nombre de usuario ya está en uso');
    }

    const hashedPassword = await bcrypt.hash(dto.contrasena, 10);
    const { repetirContrasena, ...userData } = dto;

    let imagenUrl: string | null = null;
    if (file) {
      const uploadResult = await this.cloudinaryService.uploadImage(file);
      imagenUrl = uploadResult.secure_url;
    }

    try {
      const usuarioCreado = await this.create({
        ...userData,
        contrasena: hashedPassword,
        perfil: dto.perfil || 'usuario',
        activo: true,
        imagenPerfilUrl: imagenUrl,
      });

      const { contrasena, ...userSinPassword } = usuarioCreado.toObject();
      return userSinPassword;
    } catch (error: any) {
      if (error?.code === 11000) {
        throw new ConflictException('El correo o nombre de usuario ya existe');
      }
      throw error;
    }
  }

  async deshabilitar(id: string, adminId: string) {
    if (!isValidObjectId(id)) {
      throw new BadRequestException('ID de usuario inválido');
    }
    if (id === adminId) {
      throw new BadRequestException('No podés deshabilitar tu propia cuenta');
    }

    const user = await this.userModel
      .findByIdAndUpdate(id, { activo: false }, { new: true })
      .select('-contrasena')
      .exec();

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return user;
  }

  async rehabilitar(id: string) {
    if (!isValidObjectId(id)) {
      throw new BadRequestException('ID de usuario inválido');
    }

    const user = await this.userModel
      .findByIdAndUpdate(id, { activo: true }, { new: true })
      .select('-contrasena')
      .exec();

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return user;
  }
}