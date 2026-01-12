import { Controller, UnprocessableEntityException, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt/jwt.guard';
import { ProjectPipelineService } from './project-pipeline.service';
import { TypedBody, TypedParam, TypedRoute } from '@nestia/core';
import { UserPayload } from '../auth/auth.decorator';
import { LoginPayload } from '../user/dto/login.dto';
import { createdProjectPipelineBody } from './dto/create-project-pipeline.dto';
import { ProjectPipelineFeatureDispatcherService } from './project-pipeline-feature-dispatcher.service';
import { ChattingProjectPipelineBody } from './dto/chattting-project-pipeline.dto';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('프로젝트 파이프라인 API')
@Controller('projects/:projectId/pipelines')
export class ProjectPipelineController {
  constructor(
    private readonly projectPipelineService: ProjectPipelineService,
    private readonly projectPipelineFeatureDispatcherService: ProjectPipelineFeatureDispatcherService,
  ) {}

  /**
   * 프로젝트를 파이프라인을 생성합니다
   * @summary 프로젝트 파이프라인 생성 (예외처리X)
   */
  @TypedRoute.Post('/')
  async createdPipeline(
    @UserPayload() user: LoginPayload,
    @TypedParam('projectId') projectId: number,
    @TypedBody() body: createdProjectPipelineBody,
  ) {
    try {
      return this.projectPipelineService.create({
        name: body.name,
        code: body.code,
        projectId: projectId,
        createdBy: user.id,
      });
    } catch (error) {
      throw new UnprocessableEntityException(error);
    }
  }

  /**
   * 프로젝트를 파이프라인을 삭제합니다
   * @summary 프로젝트 파이프라인 논리 삭제 (예외처리X)
   */
  @TypedRoute.Delete('/:pipelineId')
  async deletedPipeline(
    @UserPayload() user: LoginPayload,
    @TypedParam('projectId') projectId: number,
    @TypedParam('pipelineId') pipelineId: number,
  ) {
    return this.projectPipelineService.softDelete({
      pipelineId: pipelineId,
      deleteBy: user.id,
    });
  }

  // /**
  //  * 프로젝트를 파이프라인 채팅합니다
  //  * @summary 프로젝트 파이프라인 채팅 (예외처리X)
  //  */
  // @TypedRoute.Post('/:pipelineId/chatting')
  // async pipelineChatting(
  //   @UserPayload() user: LoginPayload,
  //   @TypedParam('projectId') projectId: number,
  //   @TypedParam('pipelineId') pipelineId: number,
  //   @TypedBody() body: ChattingProjectPipelineBody,
  // ) {
  //   const pipeline = await this.projectPipelineService.findById(pipelineId);
  //   if (!pipeline) {
  //     throw '파이프라인이 존재하지 않음';
  //   }

  //   return this.projectPipelineFeatureDispatcherService.pipeline({
  //     projectId,
  //     isWebSearch: body.isWebSearch,
  //     questionText: body.userQuery,
  //     config: pipeline.code,
  //     historyContexts: [],
  //     search_all: true,
  //     permissionDocumentIds: [],
  //   });
  // }

  /**
   * 프로젝트를 파이프라인 채팅합니다
   * @summary 프로젝트 파이프라인 채팅 (예외처리X)
   */
  @TypedRoute.Post('/:pipelineId/experiment')
  async pipelineExperiment(@TypedParam('projectId') projectId: number, @TypedParam('pipelineId') pipelineId: number) {
    return this.projectPipelineFeatureDispatcherService.getTools();
    // this.projectPipelineFeatureDispatcherService.pipeline2();
    console.log('experiment');
  }

  /**
   * 프로젝트를 파이프라인 조회
   * @summary 프로젝트 파이프라인 조회 (예외처리X)
   */
  @TypedRoute.Get('/')
  async findAllPipeline(@UserPayload() user: LoginPayload, @TypedParam('projectId') projectId: number) {
    const pipelines = await this.projectPipelineService.findByProjectId(projectId);
    return pipelines.map((pipeline) => ({ id: pipeline.id, name: pipeline.name }));
  }

  /**
   * 프로젝트를 파이프라인 툴 조회
   * @summary 프로젝트 파이프라인 툴 조회 (예외처리X)
   */
  @TypedRoute.Get('/tools')
  async findAllPipelineTool(@UserPayload() user: LoginPayload, @TypedParam('projectId') projectId: number) {
    return this.projectPipelineFeatureDispatcherService.getTools();
  }
}
