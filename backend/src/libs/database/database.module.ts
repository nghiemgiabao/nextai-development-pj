import { Module, Global } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import {
  Conversation,
  Message,
  MessageConfidence,
  User,
  Admin,
  TrainingFile,
  Group,
  RagChunk,
} from './entities';

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const config: any = {
          type: 'postgres',
          host: configService.get<string>('DB_HOST', 'localhost'),
          port: configService.get<number>('DB_PORT', 5432),
          username: configService.get<string>('POSTGRES_USER', 'postgres'),
          password: configService.get<string>('POSTGRES_PASSWORD', 'password'),
          database: configService.get<string>('POSTGRES_DB'),
          entities: [
            Conversation,
            Message,
            MessageConfidence,
            TrainingFile,
            User,
            Admin,
            Group,
            RagChunk,
          ],
          synchronize: configService.get<string>('NODE_ENV') === 'development',
          logging: configService.get<string>('NODE_ENV') === 'development',
        };
        return config as TypeOrmModuleOptions;
      },
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature([
      Conversation,
      Message,
      MessageConfidence,
      TrainingFile,
      User,
      Admin,
      Group,
      RagChunk,
    ]),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
