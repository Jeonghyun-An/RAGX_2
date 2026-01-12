import { Controller, Request, UnprocessableEntityException, UseGuards } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { TypedBody, TypedParam, TypedRoute } from '@nestia/core';
import { UpdateUserDepartmentBody } from './dto/update-user-department.dto';
import { LocalAuthGuard } from '../auth/local/local.guard';
import { LoginBody, LoginPayload, LoginResponse, LoginStrategyPayload } from './dto/login.dto';
import { AuthService } from '../auth/auth.service';
import { JwtAuthGuard } from '../auth/jwt/jwt.guard';
import { UserPayload } from '../auth/auth.decorator';

@Controller('users')
@ApiTags('유저 API')
export class PublicUserController {
  constructor(
    private readonly userService: UserService,
    private readonly authService: AuthService,
  ) {}

  /**
   *  유저를 생성합니다
   *
   * @summary 유저 생성
   */
  @TypedRoute.Post('/account')
  async createUser(@TypedBody() body: CreateUserDto) {
    return this.userService.create(body);
  }

  /**
   * 유저 로그인
   *
   * @summary 유저 로그인
   */
  @UseGuards(LocalAuthGuard)
  @TypedRoute.Post('/login')
  async userLogin(@Request() request: Express.Request, @TypedBody() body: LoginBody) {
    const user = request.user as LoginStrategyPayload;
    const token = this.authService.login(user);
    const response: LoginResponse = { ...user, token: token.accessToken };
    return response;
  }
}
