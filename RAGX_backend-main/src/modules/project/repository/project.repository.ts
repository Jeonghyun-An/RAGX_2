import { Repository } from 'typeorm';
import { ProjectEntity } from '../domain/project.entity';

export class ProjectRepository extends Repository<ProjectEntity> {}
