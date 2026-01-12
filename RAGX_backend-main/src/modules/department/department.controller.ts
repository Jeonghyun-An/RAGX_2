import { Controller, UnprocessableEntityException, UseGuards } from '@nestjs/common';
import { DepartmentService } from './department.service';
import { TypedBody, TypedParam, TypedRoute } from '@nestia/core';
import { CreateDepartmentBody, CreateDepartmentDto } from './dto/create-department.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt/jwt.guard';
import { LoginPayload } from '../user/dto/login.dto';
import { UserPayload } from '../auth/auth.decorator';
import { UserRole } from '../user/domain/role.enum';
import { PatchDepartmentNameBody } from './dto/patch-department-name.dto';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('부서 API')
@Controller('departments')
export class DepartmentController {
  constructor(private readonly departmentService: DepartmentService) {}

  /**
   * 부서를 생성합니다.
   *
   * @summary 부서 생성
   */
  @TypedRoute.Post('/')
  async createDepartment(@UserPayload() user: LoginPayload, @TypedBody() body: CreateDepartmentBody) {
    if (user.role !== UserRole.COMPANY) {
      throw new UnprocessableEntityException('접근 불가능한 권한입니다.');
    }

    await this.departmentService.create({ companyId: user.companyId, ...body });
  }

  /**
   * 부서명을 수정합니다
   *
   * @summary 부서명 수정
   */
  @TypedRoute.Patch('/:id/name')
  async patchDepartmentName(@UserPayload() user: LoginPayload, @TypedParam('id') id: number, @TypedBody() body: PatchDepartmentNameBody) {
    return this.departmentService.patchNameById({
      user,
      departmentId: id,
      name: body.name,
    });
  }

  /**
   * 부서를 삭제합니다. 삭제된 부서의 유저들은 비소속 그룹으로 이동합니다.
   *
   * @summary 부서 삭제
   */
  @TypedRoute.Delete('/:id')
  async deleteDepartment(@UserPayload() user: LoginPayload, @TypedParam('id') id: number) {
    if (user.role !== UserRole.COMPANY) {
      throw new UnprocessableEntityException('접근 불가능한 권한입니다.');
    }
    return this.departmentService.deleteById({ user, departmentId: id });
  }

  /**
   * 비소속 부서를 조회합니다. (멤버 포함)
   *
   * @summary 비소속 부서 조회 (멤버 포함)
   */
  @TypedRoute.Get('/unassigned')
  async fetchUnassignedDepartments(@UserPayload() user: LoginPayload) {
    return this.departmentService.findUnassignedDepartmentTrees(user.companyId);
  }

  /**
   * 조직도를 조회합니다. (멤버 포함)
   *
   * @summary 조직도 조회 (멤버 포함)
   */
  @TypedRoute.Get('/assigned')
  async fetchAssignedDepartments(@UserPayload() user: LoginPayload) {
    return this.departmentService.findAssignedDepartmentTree(user.companyId);
  }

  /**
   * 전체 부서를 조회합니다. (멤버 포함)
   *
   * @summary 전체 부서 조회 (멤버 포함)
   */
  @TypedRoute.Get('/all')
  async fetchAllDepartments(@UserPayload() user: LoginPayload) {
    return this.departmentService.findAllDepartmentTree(user.companyId);
  }
}
