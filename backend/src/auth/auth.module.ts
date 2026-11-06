import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { UsersModule } from '../users/users.module.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js'; 

@Module({
  imports: [UsersModule],
  controllers: [AuthController],
  providers: [AuthService, CloudinaryService], 
})
export class AuthModule {}