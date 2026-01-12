import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectDocumentEntity } from './domain/project-document.entity';
import { ProjectDocumentService } from './project-document.service';
import { ProjectDocumentController } from './project-document.controller';
import { PublicProjectDocumentController } from './public.project-document.controller';
import { ProjectDocumentPermissionService } from './project-document-permission.service';
import { ProjectDocumentPermissionEntity } from './domain/project-document-permission.entity';
import { UserModule } from '../user/user.module';
import { DepartmentModule } from '../department/department.module';
import { MinioModule } from 'src/common/minio/minio.module';

@Module({
  imports: [TypeOrmModule.forFeature([ProjectDocumentEntity, ProjectDocumentPermissionEntity]), UserModule, DepartmentModule, MinioModule],
  providers: [ProjectDocumentService, ProjectDocumentPermissionService],
  exports: [ProjectDocumentService, ProjectDocumentPermissionService],
  controllers: [ProjectDocumentController, PublicProjectDocumentController],
})
export class ProjectDocumentModule {}
