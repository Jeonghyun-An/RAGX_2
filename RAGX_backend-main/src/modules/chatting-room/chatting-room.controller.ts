import { Controller, MessageEvent, Sse, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt/jwt.guard';
import { ChattingRoomService } from './chatting-room.service';
import { ChattingMessageService } from './chatting-message.service';
import { TypedBody, TypedParam, TypedRoute } from '@nestia/core';
import { UserPayload } from '../auth/auth.decorator';
import { LoginPayload } from '../user/dto/login.dto';
import { CreateChattingBody, CreateChattingRoomBody } from './dto/create-chatting-room.dto';
import { ProjectPipelineService } from '../project-pipeline/project-pipeline.service';
import { ProjectPipelineFeatureDispatcherService } from '../project-pipeline/project-pipeline-feature-dispatcher.service';
import { ChattingMessageRole } from './dto/message-role.enum';
import { ProjectDocumentPermissionService } from '../project-document/project-document-permission.service';
import { ProjectDocumentService } from '../project-document/project-document.service';
import { PatchChattingRoomNameBody } from './dto/patch-chatting-room-name.dto';

import { interval, map, Observable } from 'rxjs';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('채팅방 API')
@Controller('projects/:projectId/rooms')
export class ChattingRoomController {
  constructor(
    private readonly chattingRoomService: ChattingRoomService,
    private readonly chattingMessageService: ChattingMessageService,
    private readonly projectPipelineService: ProjectPipelineService,
    private readonly projectPipelineFeatureDispatcherService: ProjectPipelineFeatureDispatcherService,
    private readonly projectDocumentService: ProjectDocumentService,
    private readonly projectDocumentPermissionService: ProjectDocumentPermissionService,
  ) {}

  /**
   * 채팅방 조회
   * @summary 채팅방 조회 (예외처리X)
   */
  @TypedRoute.Get('/')
  async findAllRoom(@UserPayload() user: LoginPayload, @TypedParam('projectId') projectId: number) {
    const rooms = await this.chattingRoomService.findAllByMyProjectRoom(projectId, user.id);
    return rooms.map((room) => ({ id: room.id, createdAt: room.createdAt, pipelineId: room.pipelineId, name: room.name }));
  }

  /**
   * 채팅방 대화 내역
   * @summary 채팅방 대화 내역 조회 (예외처리X)
   */
  @TypedRoute.Get('/:roomId/info')
  async findChatInfoByRoomdId(
    @UserPayload() user: LoginPayload,
    @TypedParam('projectId') projectId: number,
    @TypedParam('roomId') roomId: number,
  ) {
    const room = await this.chattingRoomService.findById(roomId);
    if (!room) throw '존재하지 않는 채팅방입니다.';

    return {
      id: room.id,
      name: room.name,
      pipelineId: room.pipelineId,
    };
  }

  /**
   * 채팅방 대화 내역
   * @summary 채팅방 대화 내역 조회 (예외처리X)
   */
  @TypedRoute.Get('/:roomId/messages')
  async findChatHistoryByRoomdId(
    @UserPayload() user: LoginPayload,
    @TypedParam('projectId') projectId: number,
    @TypedParam('roomId') roomId: number,
  ) {
    const messages = await this.chattingMessageService.findAllByRoomId(roomId);
    return messages.map((item) => ({ id: item.id, role: item.role, message: item.message, logs: item.logs }));
  }

  /**
   * 채팅방을 생성합니다.
   * @summary 채팅방 생성 (예외처리X)
   */
  @TypedRoute.Post('/')
  async createdRoom(
    @UserPayload() user: LoginPayload,
    @TypedParam('projectId') projectId: number,
    @TypedBody() body: CreateChattingRoomBody,
  ) {
    const chattingRoom = await this.chattingRoomService.create({
      projectId,
      pipelineId: body.pipelineId,
      userId: user.id,
      name: body.message,
    });
    /*  const pipeline = await this.projectPipelineService.findById(chattingRoom.pipelineId);
    if (!pipeline) throw '파이프라인이 존재하지 않음';

    const documents = await this.projectDocumentService.findAllByProjectId(projectId);
    const permissionDocumentIds = [];
    for (let document of documents) {
      const isPermission = await this.projectDocumentPermissionService.hasPermission(document.id, user.id);
      if (isPermission) permissionDocumentIds.push(document.id);
    }

    await this.chattingMessageService.create({
      message: body.message,
      role: ChattingMessageRole.USER,
      userId: user.id,
      chattingRoomId: chattingRoom.id,
    }); */

    /*     const [assistantResponse, logs] = await this.projectPipelineFeatureDispatcherService.pipeline2({
      projectId,
      roomId: chattingRoom.id,
      isWebSearch: body.isWebSearch,
      questionText: body.message,
      config: pipeline.code,
      historyContexts: [],
      search_all: false,
      permissionDocumentIds: permissionDocumentIds,
    });

    await this.chattingMessageService.create({
      message: assistantResponse,
      role: ChattingMessageRole.ASSISTANT,
      userId: user.id,
      chattingRoomId: chattingRoom.id,
      logs,
    });
 */
    return { id: chattingRoom.id };
  }

  /**
   * 채팅방에서 채팅을 합니다
   * @summary 채팅방 채팅 (예외처리X)
   */
  @TypedRoute.Post('/:roomId/chat')
  async chatting(
    @UserPayload() user: LoginPayload,
    @TypedParam('projectId') projectId: number,
    @TypedParam('roomId') roomId: number,
    @TypedBody() body: CreateChattingBody,
  ) {
    const chattingRoom = await this.chattingRoomService.findById(roomId);
    if (!chattingRoom) throw '채팅방이 존재하지 않음';

    const pipeline = await this.projectPipelineService.findById(chattingRoom.pipelineId);
    if (!pipeline) throw '파이프라인이 존재하지 않음';

    const documents = await this.projectDocumentService.findAllByProjectId(projectId);
    const permissionDocumentIds = [];
    for (let document of documents) {
      const isPermission = await this.projectDocumentPermissionService.hasPermission(document.id, user.id);
      if (isPermission) permissionDocumentIds.push(document.id);
    }

    const messages = await this.chattingMessageService.findAllByRoomId(roomId);
    const historyContexts = messages.map((message) => ({ role: message.role, message: message.message, logs: message.logs }));

    await this.chattingMessageService.create({
      message: body.message,
      role: ChattingMessageRole.USER,
      userId: user.id,
      chattingRoomId: chattingRoom.id,
    });

    const [assistantResponse, logs] = await this.projectPipelineFeatureDispatcherService.pipeline2({
      projectId,
      roomId,
      isWebSearch: body.isWebSearch,
      questionText: body.message,
      config: pipeline.code,
      historyContexts: historyContexts,
      search_all: false,
      permissionDocumentIds: permissionDocumentIds,
    });

    await this.chattingMessageService.create({
      message: assistantResponse,
      role: ChattingMessageRole.ASSISTANT,
      userId: user.id,
      chattingRoomId: chattingRoom.id,
      logs,
    });

    return { message: assistantResponse };
  }

  /**
   * 채팅방을 삭제합니다.
   * @summary 채팅방 논리 삭제 (예외처리X)
   */
  @TypedRoute.Delete('/:roomId')
  deletedRoom(@TypedParam('projectId') projectId: number, @TypedParam('roomId') roomId: number) {
    return this.chattingRoomService.softDelete(roomId);
  }

  /**
   * 채팅방 이름을 수정합니다.
   * @summary 채팅방 이름 수정 (예외처리X)
   */
  @TypedRoute.Patch('/:roomId/name')
  updateRoomNameByRoomId(
    @UserPayload() user: LoginPayload,
    @TypedParam('projectId') projectId: number,
    @TypedParam('roomId') roomId: number,
    @TypedBody() body: PatchChattingRoomNameBody,
  ) {
    return this.chattingRoomService.patchNameById({
      roomId,
      user,
      name: body.name,
    });
  }
}
