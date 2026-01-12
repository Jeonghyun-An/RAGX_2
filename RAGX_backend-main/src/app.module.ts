import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { join } from 'path';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ComapnyModule } from './modules/company/company.module';
import { DepartmentModule } from './modules/department/department.module';
import { UserModule } from './modules/user/user.module';
import { EncryptionModule } from './common/encryption/encryption.module';
import { AuthModule } from './modules/auth/auth.module';
import { ProjectModule } from './modules/project/project.module';
import { ProjectMemberModule } from './modules/project-member/project-member.module';
import { MongooseModule } from '@nestjs/mongoose';
import { ProjectDocumentModule } from './modules/project-document/project-document.module';
import { ProjectPipelineModule } from './modules/project-pipeline/project-pipeline.module';
import { ChattingRoomModule } from './modules/chatting-room/chatting-room.module';
import { MinioModule } from './common/minio/minio.module';
// import { AuthModule } from './modules/auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      ignoreEnvFile: false,
      envFilePath: [join(process.cwd(), 'envs', `.${process.env.NODE_ENV}.env`), join(process.cwd(), 'envs', '.env')],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('POSTGRES_HOST'),
        port: config.get('POSTGRES_PORT'),
        username: config.get('POSTGRES_ID'),
        password: config.get('POSTGRES_PASSWORD'),
        database: config.get('POSTGRES_DATABASE'),
        synchronize: true, // 개발 true, 운영 false
        entities: [join(__dirname, '/**/domain/*.entity.js')],
        charset: 'utf8mb4',
      }),
    }),
    MinioModule,
    EncryptionModule,
    AuthModule,
    ComapnyModule,
    DepartmentModule,
    UserModule,
    ProjectModule,
    ProjectMemberModule,
    ProjectDocumentModule,
    ProjectPipelineModule,
    ChattingRoomModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
