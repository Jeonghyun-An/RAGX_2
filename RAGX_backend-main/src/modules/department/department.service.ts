import { forwardRef, Inject, Injectable, UnprocessableEntityException } from '@nestjs/common';
import { DepartmentRepository } from './repository/department.repository';
import { InjectRepository } from '@nestjs/typeorm';
import { DepartmentEntity } from './domain/department.entity';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { DeepPartial, In, TreeRepository } from 'typeorm';
import { CompanyService } from '../company/company.service';
import { UserRole } from '../user/domain/role.enum';
import { PatchDepartmentNameDto } from './dto/patch-department-name.dto';
import { DeleteDepartmentDto } from './dto/delete-department-dto';
import { UserService } from '../user/user.service';
import { plainToInstance } from 'class-transformer';
import { DepartmentTree } from './dto/department-tree.dto';

@Injectable()
export class DepartmentService {
  constructor(
    @InjectRepository(DepartmentEntity)
    private readonly repository: DepartmentRepository,

    @Inject(forwardRef(() => CompanyService))
    private readonly companyService: CompanyService,

    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
  ) {}

  // NOTE: 부서 생성
  async create(body: CreateDepartmentDto) {
    const entity: DeepPartial<DepartmentEntity> = {
      depth: 0,
      name: body.name,
      company: { id: body.companyId },
      parent: undefined,
    };

    if (body.parentId) {
      entity.parent = { id: body.parentId };
      entity.depth = ((await this.findById(body.parentId))?.depth || 0) + 1; // TODO: 상위 부모 없을 때 에러처리 및 상위 부모가 현재 회사랑 일치하지 않을 경우 에러처리
    }

    if (entity.depth === 1) {
      throw new UnprocessableEntityException('접근 불가능한 부서입니다.'); // depth 0에서는 값을 추가 할 수 없음 (최상단-바로 하단이 조직도, 비소속 분류)
    }

    const department = this.repository.create(entity);
    return this.repository.save(department);
  }

  // NOTE: 부서명 수정
  async patchNameById(dto: PatchDepartmentNameDto) {
    if (dto.user.role !== UserRole.COMPANY) {
      throw new UnprocessableEntityException('접근 불가능한 권한입니다.'); // 기업 관리자 아니면 수정 불가능
    }

    const department = await this.findById(dto.departmentId);
    if (!department) {
      throw new UnprocessableEntityException('존재하지 않는 부서입니다.');
    }

    if (department.depth < 2) {
      throw new UnprocessableEntityException('접근 불가능한 권한입니다.'); // 0, 1은 수정 불가능
    }

    if (dto.user.companyId !== department.companyId) {
      throw new UnprocessableEntityException('접근 불가능한 권한입니다.'); // 다른 회사 부서명 수정 불가능
    }

    await this.repository.update({ id: dto.departmentId }, { name: dto.name });
    return true;
  }

  // NOTE: 부서 삭제
  async deleteById(dto: DeleteDepartmentDto) {
    if (dto.user.role !== UserRole.COMPANY) {
      throw new UnprocessableEntityException('접근 불가능한 권한입니다.'); // 기업 관리자 아니면 삭제 불가능
    }

    const department = await this.findById(dto.departmentId);

    if (!department) {
      throw new UnprocessableEntityException('존재하지 않는 부서입니다.');
    }

    if (department.depth < 2) {
      throw new UnprocessableEntityException('접근 불가능한 권한입니다.'); // 0, 1은 삭제 불가능
    }

    if (dto.user.companyId !== department.companyId) {
      throw new UnprocessableEntityException('접근 불가능한 권한입니다.'); // 다른 회사 부서 삭제 불가능
    }

    if (department?.children) {
      await Promise.all(department?.children.map((item) => this.deleteById({ departmentId: item.id, user: dto.user })));
    }

    const departmentUsers = await this.userService.findByDepartmentId(department.id);
    const unassignedDepartment = await this.findUnassignedDepartmentByCompanyId(department.companyId);

    await Promise.all(
      departmentUsers.map((user) =>
        this.userService.patchDepartmentById({ userId: user.id, companyUser: dto.user, departmentId: unassignedDepartment.id }),
      ),
    );
    await this.repository.delete({ id: department.id });
    return true;
  }

  // NOTE: 부서PK 검색
  findById(id: number) {
    const department = this.repository.findOne({
      where: { id },
      relations: ['children'],
    });
    return department;
  }

  // NOTE: 부서 존재 여부
  async existsById(id: number): Promise<boolean> {
    return this.repository.existsBy({ id });
  }

  // NOTE: 부서 회사PK unassigned 검색
  async findUnassignedDepartmentByCompanyId(companyId: number) {
    // NOTE: 1. 회사 존재 여부 확인
    const existCompany = await this.companyService.existsById(companyId);
    if (!existCompany) {
      throw new UnprocessableEntityException('존재하지 않는 회사입니다.');
    }

    // NOTE: 2. 회사 부서 unassigned 조회
    const unassignedDepartment = await this.repository.findOne({
      where: { name: 'unassigned', depth: 1, company: { id: companyId } },
      relations: ['users'],
    });

    if (!unassignedDepartment) {
      throw new UnprocessableEntityException('회사의 기본 부서가 존재하지 않습니다.');
    }

    return unassignedDepartment;
  }

  // NOTE: 비소속된 부서만 조회 (부서에 소속되지 않음)
  async findUnassignedDepartmentTrees(companyId: number) {
    const unassignedDepartment = await this.findUnassignedDepartmentByCompanyId(companyId);
    return this.findRecusiveDepartmentByIdTree(unassignedDepartment.id);
  }

  // NOTE: 소속된 부서만 조회 (부서에 소속됨)
  async findAssignedDepartmentTree(companyId: number) {
    // NOTE: 1. 회사 존재 여부 확인
    const existCompany = await this.companyService.existsById(companyId);
    if (!existCompany) {
      throw new UnprocessableEntityException('존재하지 않는 회사입니다.');
    }

    // NOTE: 2. 회사 부서 departments 조회
    const department = await this.repository.findOneOrFail({
      where: { name: 'departments', depth: 1, company: { id: companyId } },
      relations: ['users', 'children'],
    });

    return this.findRecusiveDepartmentByIdTree(department.id);
  }

  // NOTE: 전체 부서 조회
  async findAllDepartmentTree(companyId: number) {
    // NOTE: 1. 회사 존재 여부 확인
    const existCompany = await this.companyService.existsById(companyId);
    if (!existCompany) {
      throw new UnprocessableEntityException('존재하지 않는 회사입니다.');
    }

    // NOTE: 2. 회사 부서 departments 조회
    const department = await this.repository.findOneOrFail({
      where: { name: 'organization', depth: 0, company: { id: companyId } },
      relations: ['users', 'children'],
    });

    return this.findRecusiveDepartmentByIdTree(department.id);
  }

  async findRecusiveDepartmentByIdTree(id: number) {
    const department = await this.repository.findOneOrFail({
      where: { id },
      relations: ['users', 'children', 'company'],
    });

    if (!department.parentId) {
      department.parentId = -1;
    }

    if (department.depth === 1 && department.name === 'departments') {
      department.name = department.company.name;
    }

    const departmentInstance = plainToInstance(DepartmentTree, department);
    departmentInstance.children = await Promise.all(
      departmentInstance.children?.map((childDepartment) => this.findRecusiveDepartmentByIdTree(childDepartment.id)),
    );

    return departmentInstance;
  }

  // NOTE: 권한 변동 관련
  async findByPermissionIds(ids: number[]) {
    return ids.length ? await this.repository.findBy({ id: In(ids) }) : [];
  }
}
