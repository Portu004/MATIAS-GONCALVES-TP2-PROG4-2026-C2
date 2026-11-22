import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema.js';
import { isValidObjectId } from 'mongoose';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private readonly userModel: Model<UserDocument>) {}


  async create(userData: any): Promise<UserDocument> {
    const newUser = new this.userModel(userData);
    return newUser.save();
  }

  async findByUsernameOrEmail(identificador: string): Promise<UserDocument | null> {
    // busca coincidencia en correo o en nombreUsuario
    return this.userModel.findOne({
      $or: [{ correo: identificador }, { nombreUsuario: identificador }]
    }).exec();
  }

  async findById(id: string) {
  if (!isValidObjectId(id)) {
    return null;
  }
  return this.userModel.findById(id).exec();
}

}