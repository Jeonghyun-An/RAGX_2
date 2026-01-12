import { Repository } from 'typeorm';
import { ProjectMemberEntity } from '../domain/project-member.entity';

export class ProjectMemberRepository extends Repository<ProjectMemberEntity> {}
