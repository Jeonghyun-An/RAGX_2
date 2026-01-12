import { Controller, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ProjectService } from './project.service';
import { TypedBody, TypedParam, TypedRoute } from '@nestia/core';
import { CreateProjectBody } from './dto/create-project.dto';
import { LoginPayload } from '../user/dto/login.dto';
import { UserPayload } from '../auth/auth.decorator';
import { JwtAuthGuard } from '../auth/jwt/jwt.guard';
import { UpdateProjectBody } from './dto/update-project.dto';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('프로젝트 API')
@Controller('projects')
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  /**
   * 프로젝트를 생성합니다
   * @summary 프로젝트 생성
   */
  @TypedRoute.Post('/')
  createdProject(@UserPayload() user: LoginPayload, @TypedBody() body: CreateProjectBody) {
    return this.projectService.create({ ...body, createdBy: user.id, companyId: user.companyId });
  }

  /**
   * 프로젝트를 수정합니다
   * @summary 프로젝트 수정
   */
  @TypedRoute.Put('/:id')
  updatedProject(@UserPayload() user: LoginPayload, @TypedParam('id') id: number, @TypedBody() body: UpdateProjectBody) {
    // id, members
    // 프로젝트 존재 여부 파악
    // 프로젝트와 유저 companyId가 일치하는지 (NO -> 프로젝트 멤버에 소속되어있는지)
    // 기존 프로젝트 멤버 조회
    // 수정 멤버중 존재 여부 및 다른 회사 유저가 있는지 검토
    // 기존 유저와 현재 유저중 상태 분류 (유지, 권한 변경, 삭제)

    return this.projectService.update({ projectId: id, companyId: user.companyId, updatedBy: user.id, ...body });
  }

  /**
   * 프로젝트를 삭제합니다
   * @summary 프로젝트 삭제
   */
  @TypedRoute.Delete('/:id')
  deletedProject(@UserPayload() user: LoginPayload, @TypedParam('id') id: number) {
    return this.projectService.softDelete({ projectId: id, deleteBy: user.id });
  }

  /**
   * 프로젝트를 전체 조회
   * @summary 프로젝트 전체 조회 (예외처리X)
   */
  @TypedRoute.Get('/')
  findAllProjects(@UserPayload() user: LoginPayload) {
    return this.projectService.findAllByUserId(user.id);
  }

  /**
   * 프로젝트를 조회
   * @summary 프로젝트 조회 (예외처리X)
   */
  @TypedRoute.Get('/:id')
  findProjectById(@UserPayload() user: LoginPayload, @TypedParam('id') id: number) {
    return this.projectService.findProjectDetailById(id);
  }
}
