import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';
import { PublicacionesModule } from './publicaciones/publicaciones.module.js';
import { CloudinaryService } from './cloudinary/cloudinary.service.js';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(process.env.MONGODB_URI as string),
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 60_000,
          limit: 100,
        },
      ],
      errorMessage: 'Demasiados intentos. Por favor, esperá un minuto antes de volver a intentar.',
    }),
    UsersModule,
    AuthModule,
    PublicacionesModule,
  ],
  controllers: [AppController],
  providers: [
    AppService, CloudinaryService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
   ],
})
export class AppModule {}