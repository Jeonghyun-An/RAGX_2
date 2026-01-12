import { Repository } from 'typeorm';
import { CompanyEntity } from '../domain/company.entity';

export class CompanyRepository extends Repository<CompanyEntity> {}
