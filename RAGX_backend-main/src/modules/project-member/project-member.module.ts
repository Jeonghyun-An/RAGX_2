import { Module } from '@nestjs/common';
import { ProjectMemberService } from './project-member.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectMemberEntity } from './domain/project-member.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ProjectMemberEntity])],
  providers: [ProjectMemberService],
  exports: [ProjectMemberService],
  controllers: [],
})
export class ProjectMemberModule {}
