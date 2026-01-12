import { Injectable } from '@nestjs/common';
import { ProjectMemberRepository } from './repository/project-member.repository';
import { InjectRepository } from '@nestjs/typeorm';
import { ProjectMemberEntity } from './domain/project-member.entity';
import { UpsertProjectMemberDto } from './dto/base-project-member.dto';
import { ProjectMemberRole } from './domain/role.enum';

@Injectable()
export class ProjectMemberService {
  constructor(
    @InjectRepository(ProjectMemberEntity)
    private readonly repository: ProjectMemberRepository,
  ) {}

  create(dto: UpsertProjectMemberDto) {
    const memberEntity = this.repository.create({ role: dto.role, user: { id: dto.id }, project: { id: dto.projectId } });
    return this.repository.save(memberEntity);
  }

  findByProjectId(projectId: number) {
    return this.repository.findBy({ project: { id: projectId } });
  }

  deleteById(id: number) {
    return this.repository.delete({ id });
  }

  findById(id: number) {
    return this.repository.findOneBy({ id });
  }
  existsById(id: number): Promise<boolean> {
    return this.repository.existsBy({ id });
  }

  updateRoleById(id: number, role: ProjectMemberRole) {
    return this.repository.update({ id }, { role });
  }
}
