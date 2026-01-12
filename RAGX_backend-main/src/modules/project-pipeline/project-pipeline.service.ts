import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ProjectPipelineEntity } from './domain/project-pipeline.entity';
import { ProjectPipelineRepository } from './repository/project-pipeline.repository';
import { DeleteProjectPipelineDto } from './dto/delete-project-pipeline.dto';
import { createdProjectPipelineDto } from './dto/create-project-pipeline.dto';

@Injectable()
export class ProjectPipelineService {
  constructor(
    @InjectRepository(ProjectPipelineEntity)
    private readonly repository: ProjectPipelineRepository,
  ) {}

  // NOTE: 파이프라인 생성
  create(dto: createdProjectPipelineDto) {
    const pipelineEntity = this.repository.create({
      name: dto.name,
      code: dto.code,
      project: { id: dto.projectId },
      createdUser: { id: dto.createdBy },
      updatedUser: { id: dto.createdBy },
    });

    const pipeline = this.repository.save(pipelineEntity);
  }

  // NOTE: 파이프라인 ID 찾기
  findById(id: number) {
    return this.repository.findOneBy({ id });
  }

  // NOTE: 파이프라인 프로젝트 ID 찾기
  findByProjectId(projectId: number) {
    return this.repository.find({ where: { projectId} });
  }

  // NOTE: 파이프라인 논리 삭제
  async softDelete(dto: DeleteProjectPipelineDto) {
    await this.repository.softDelete({ id: dto.pipelineId });
    await this.repository.update({ id: dto.pipelineId }, { deletedUser: { id: dto.deleteBy } });
  }
}
