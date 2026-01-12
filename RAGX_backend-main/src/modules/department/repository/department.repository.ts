import { Repository } from 'typeorm';
import { DepartmentEntity } from '../domain/department.entity';

export class DepartmentRepository extends Repository<DepartmentEntity> {}
