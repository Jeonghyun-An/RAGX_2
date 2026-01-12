import { Repository } from 'typeorm';
import { ProjectPipelineEntity } from '../domain/project-pipeline.entity';

export class ProjectPipelineRepository extends Repository<ProjectPipelineEntity> {}
