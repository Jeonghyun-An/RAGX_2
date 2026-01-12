import { forwardRef, Inject, Injectable, UnprocessableEntityException } from '@nestjs/common';
import { UserRepository } from './repository/user.repository';
import { UserEntity } from './domain/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { DeepPartial, In } from 'typeorm';
import { DepartmentService } from '../department/department.service';
import { UpdateUserDepartmentDto } from './dto/update-user-department.dto';
import { EncryptionService } from 'src/common/encryption/encryption.service';
import { UserRole } from './domain/role.enum';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly repository: UserRepository,

    @Inject(forwardRef(() => DepartmentService))
    private readonly departmentService: DepartmentService,
    private readonly encryptionService: EncryptionService,
  ) {}

  // NOTE: 유저 생성
  async create(body: CreateUserDto) {
    const { username, password, realname, companyId } = body;

    const checkedUser = await this.findByUsername(username);
    if (checkedUser) throw new UnprocessableEntityException('중복되는 아이디입니다.');

    const unassignedDepartment = await this.departmentService.findUnassignedDepartmentByCompanyId(companyId);
    const entity: DeepPartial<UserEntity> = {
      username,
      password: await this.encryptionService.encrypt(password),
      realname,
      company: { id: companyId },
      department: { id: unassignedDepartment.id },
    };

    const userEntity = this.repository.create(entity);
    await this.repository.save(userEntity);
    return true;
  }

  // NOTE: 유저 존재 여부
  async existsById(id: number): Promise<boolean> {
    return this.repository.existsBy({ id });
  }

  // NOTE: 유저 조회
  async findById(id: number) {
    return this.repository.findOneBy({ id });
  }

  // NOTE: 유저 아이디 검색
  async findByUsername(username: string) {
    return this.repository.findOneBy({ username });
  }

  // NOTE: 회사 소속 유저 검색
  findByDepartmentId(departmentId: number) {
    return this.repository.find({ where: { department: { id: departmentId } } });
  }

  // NOTE: 유저 부서 변경
  async patchDepartmentById(dto: UpdateUserDepartmentDto) {
    if (dto.companyUser.role !== UserRole.COMPANY) {
      throw new UnprocessableEntityException('접근 불가능한 권한입니다.');
    }

    const user = await this.findById(dto.userId);
    if (!user) {
      throw new UnprocessableEntityException('존재하지 않는 유저입니다.');
    }

    if (dto.companyUser.companyId !== user.companyId) {
      throw new UnprocessableEntityException('해당유저는 접근할 수 없는 부서입니다.'); // 다른 회사 유저 접근 불가능
    }

    const department = await this.departmentService.findById(dto.departmentId);
    if (!department) {
      throw new UnprocessableEntityException('존재하지 않는 부서입니다.');
    }

    if (user.companyId !== department.companyId || department.depth === 0) {
      throw new UnprocessableEntityException('해당유저는 접근할 수 없는 부서입니다.');
    }

    return this.repository.update({ id: dto.userId }, { department: { id: dto.departmentId } });
  }

  // NOTE: 권한 변동 관련
  async findByPermissionIds(ids: number[]) {
    return ids.length ? await this.repository.findBy({ id: In(ids) }) : [];
  }
}
