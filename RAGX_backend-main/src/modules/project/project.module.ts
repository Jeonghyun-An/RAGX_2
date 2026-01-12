import { Module } from '@nestjs/common';
import { ProjectController } from './project.controller';
import { ProjectService } from './project.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectEntity } from './domain/project.entity';
import { ProjectMemberModule } from '../project-member/project-member.module';
import { UserModule } from '../user/user.module';

@Module({
  imports: [TypeOrmModule.forFeature([ProjectEntity]), ProjectMemberModule, UserModule],
  providers: [ProjectService],
  controllers: [ProjectController],
})
export class ProjectModule {}
