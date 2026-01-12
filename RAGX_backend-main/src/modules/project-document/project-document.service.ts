import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ProjectDocumentEntity } from './domain/project-document.entity';
import { ProjectDocumentRepository } from './repository/project-document.repository';
import { CreateProjectDocumentDto } from './dto/create-project-document.dto';
import { DeleteProjectDocumentDto } from './dto/delete-project-document.dto';
import { UpdateStatusProjectDocumentDto } from './dto/update-status.dto';

@Injectable()
export class ProjectDocumentService {
  constructor(
    @InjectRepository(ProjectDocumentEntity)
    private readonly respository: ProjectDocumentRepository,
  ) {}

  async create(dto: CreateProjectDocumentDto) {
    const projectDocumentEntity = this.respository.create({
      filename: dto.filename,
      filesize: dto.filesize,
      project: { id: dto.projectId },
      createdUser: { id: dto.createdBy },
    });
    const projectDocument = await this.respository.save(projectDocumentEntity);
    return projectDocument;
  }
  async delete(dto: DeleteProjectDocumentDto) {
    await this.respository.delete({ id: dto.projectDocumentId });
  }
  async updateStatusById(dto: UpdateStatusProjectDocumentDto) {
    await this.respository.update({ id: dto.id }, { status: dto.status });
  }
  async findAllByProjectId(id: number) {
    return this.respository.find({ where: { projectId: id } });
  }
}
