import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyEntity } from './domain/company.entity';
import { CompanyService } from './company.service';
import { CompanyController } from './company.controller';
import { DepartmentModule } from '../department/department.module';

@Module({
  imports: [TypeOrmModule.forFeature([CompanyEntity]), forwardRef(() => DepartmentModule)],

  providers: [CompanyService],
  exports: [CompanyService],
  controllers: [CompanyController],
})
export class ComapnyModule {}
