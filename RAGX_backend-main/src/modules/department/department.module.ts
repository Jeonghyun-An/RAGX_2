import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DepartmentEntity } from './domain/department.entity';
import { DepartmentService } from './department.service';
import { DepartmentController } from './department.controller';
import { ComapnyModule } from '../company/company.module';
import { UserModule } from '../user/user.module';

@Module({
  imports: [TypeOrmModule.forFeature([DepartmentEntity]), forwardRef(() => ComapnyModule), forwardRef(() => UserModule)],
  providers: [DepartmentService],
  exports: [DepartmentService],
  controllers: [DepartmentController],
})
export class DepartmentModule {}
