import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CompanyEntity } from './domain/company.entity';
import { CompanyRepository } from './repository/company.repository';
import { CreateCompanyBody } from './dto/create-company.dto';
import { DepartmentService } from '../department/department.service';

@Injectable()
export class CompanyService {
  constructor(
    @InjectRepository(CompanyEntity)
    private readonly repository: CompanyRepository,

    @Inject(forwardRef(() => DepartmentService))
    private readonly departmentService: DepartmentService,
  ) {}

  // NOTE: 회사 생성
  async create(body: CreateCompanyBody) {
    const companyEntity = this.repository.create(body);
    const company = await this.repository.save(companyEntity);

    const allDepartment = await this.departmentService.create({ name: 'organization', companyId: company.id });
    await this.departmentService.create({ name: 'departments', companyId: company.id, parentId: allDepartment.id });
    await this.departmentService.create({ name: 'unassigned', companyId: company.id, parentId: allDepartment.id });

    return company;
  }

  // NOTE: 회사ID 검색
  async getById(id: number) {
    const company = await this.repository.findOneBy({ id });
    return company;
  }

  // NOTE: 회사 존재 여부
  async existsById(id: number): Promise<boolean> {
    return this.repository.existsBy({ id });
  }
}
