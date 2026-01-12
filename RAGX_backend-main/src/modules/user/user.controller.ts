import { Controller, UnprocessableEntityException, UseGuards } from '@nestjs/common';
import { UserService } from './user.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { TypedBody, TypedParam, TypedRoute } from '@nestia/core';
import { UserPayload } from '../auth/auth.decorator';
import { LoginPayload } from './dto/login.dto';
import { UpdateUserDepartmentBody } from './dto/update-user-department.dto';
import { JwtAuthGuard } from '../auth/jwt/jwt.guard';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('유저 API')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  /**
   *  유저의 부서를 변경합니다
   *
   * @summary 유저 부서 변경
   */
  @TypedRoute.Patch(':id/department')
  async patchUserDepartment(@UserPayload() user: LoginPayload, @TypedParam('id') id: number, @TypedBody() body: UpdateUserDepartmentBody) {
    return this.userService.patchDepartmentById({ companyUser: user, userId: id, departmentId: body.departmentId });
  }
}
