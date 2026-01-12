import { Repository } from 'typeorm';
import { ProjectDocumentEntity } from '../domain/project-document.entity';

export class ProjectDocumentRepository extends Repository<ProjectDocumentEntity> {}
