import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from './domain/user.entity';
import { UserService } from './user.service';
import { AuthModule } from '../auth/auth.module';
import { DepartmentModule } from '../department/department.module';
import { EncryptionModule } from 'src/common/encryption/encryption.module';
import { PublicUserController } from './public.user.controller';
import { UserController } from './user.controller';

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity]), EncryptionModule, forwardRef(() => AuthModule), forwardRef(() => DepartmentModule)],
  providers: [UserService],
  exports: [UserService],
  controllers: [PublicUserController, UserController],
})
export class UserModule {}
