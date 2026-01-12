import { Controller, UseGuards, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt/jwt.guard';
import { TypedBody, TypedFormData, TypedParam, TypedRoute } from '@nestia/core';
import { ProjectDocumentService } from './project-document.service';

import { FileInterceptor } from '@nestjs/platform-express';
import { Express } from 'express';

import { UserPayload } from '../auth/auth.decorator';
import { LoginPayload } from '../user/dto/login.dto';
import * as Multer from 'multer';
import * as FormData from 'form-data';
import axios, { AxiosInstance } from 'axios';

import { DocumentSearchAxiosResponse, DocumentSearchBody } from './dto/search.dto';
import { ProjectDocumentPermissionService } from './project-document-permission.service';
import { DocumentPermissionRole } from './dto/document-permission.enum';
import { UpdateProjectDocumentPermissionBody } from './dto/update-project-document-permission.dto';
import { CheckProjectDocumentPermissionBody } from './dto/check-project-document-permission.dto';
import { ConfigService } from '@nestjs/config';
import { MinioService } from 'src/common/minio/minio.service';
import { DocumentStatusRole } from './dto/status.enum';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('프로젝트 문서 API')
@Controller('projects/:projectId/documents')
export class ProjectDocumentController {
  private readonly chunkingAPI: AxiosInstance;

  constructor(
    private readonly projectDocumentService: ProjectDocumentService,
    private readonly projectDocumentPermissionService: ProjectDocumentPermissionService,
    private readonly configService: ConfigService,
  ) {
    const CHUNKING_URI = this.configService.get<string>('CHUNKING_URI');
    this.chunkingAPI = axios.create({ baseURL: `http://${CHUNKING_URI}` });
  }

  // NOTE: permissionId, document에 업데이트 코드 필요(당장에는 없어도 상관없음)
  /**
   * 프로젝트를 문서를 생성합니다
   * @summary 프로젝트 문서 생성 (예외처리X)
   */
  @TypedRoute.Post('/')
  @ApiConsumes('multipart/form-data')
  async createDocument(
    @UserPayload() user: LoginPayload,
    @TypedParam('projectId') projectId: number,
    @TypedFormData.Body(() => Multer())
    input: {
      files: File[];
    },
  ) {
    for (const file of input.files) {
      const name = Buffer.from(file.name, 'latin1').toString('utf8');
      const projectDocument = await this.projectDocumentService.create({
        projectId: projectId,
        createdBy: user.id,
        filename: name,
        filesize: file.size,
      });
      await this.projectDocumentPermissionService.create({
        documentId: projectDocument.id,
        role: DocumentPermissionRole.ALL,
        userIds: [],
        departmentIds: [],
      });
      const formData = new FormData();
      const buffer = Buffer.from(await file.arrayBuffer());
      formData.append('project_id', projectId);
      formData.append('task_id', projectDocument.id);
      formData.append('file', buffer, {
        filename: file.name,
        contentType: file.type,
      });

      await this.chunkingAPI.post('/chunkings', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
    }
    return true;
  }

  /**
   * 프로젝트를 문서를 삭제합니다
   * @summary 프로젝트 문서 삭제 (예외처리X)
   */
  @TypedRoute.Delete('/:documentId')
  async deleteDocument(@TypedParam('projectId') projectId: number, @TypedParam('documentId') documentId: number) {
    await this.chunkingAPI.delete('/chunkings/document', {
      data: {
        project_id: projectId,
        document_id: documentId,
      },
    });
    await this.projectDocumentService.delete({ projectDocumentId: documentId });
    return true;
  }

  /**
   * 프로젝트를 문서를 조회합니다.
   * @summary 프로젝트 문서 전체 조회 (예외처리X)
   */
  @TypedRoute.Get('/')
  async findAllDocuments(@UserPayload() user: LoginPayload, @TypedParam('projectId') projectId: number) {
    const response = await this.projectDocumentService.findAllByProjectId(projectId);
    return response.map((documentEntity) => {
      const extension: string = documentEntity.filename.split('.').at(-1)!.toLowerCase();
      const viewer: string[] = ['pdf', 'md', 'html', 'txt'];
      return {
        id: documentEntity.id,
        filename: documentEntity.filename,
        filesize: Number(documentEntity.filesize),
        createdAt: documentEntity.createdAt,
        status: documentEntity.status,
        viewer: viewer.includes(extension) && [DocumentStatusRole.COMPLETE].includes(documentEntity.status),
      };
    });
  }

  /**
   * 프로젝트를 문서를 조회합니다.
   * @summary 프로젝트 문서 전체 조회 (예외처리X)
   */
  @TypedRoute.Get('/:documentId/permission')
  async findDetailDocumentPermission(
    @UserPayload() user: LoginPayload,
    @TypedParam('projectId') projectId: number,
    @TypedParam('documentId') documentId: number,
  ) {
    const response = await this.projectDocumentPermissionService.findByDocumentId(documentId);
    if (!response) {
      throw '존재하지 않는 문서의 권한입니다.';
    }

    return {
      id: response.id,
      role: response.role,
      allowedUsers: response.allowedUsers.map((item) => ({
        id: item.id,
        realname: item.realname,
        username: item.username,
      })),
      allowedDepartments: response.allowedDepartments.map((item) => ({ id: item.id, name: item.name })),
    };
  }

  /**
   * 프로젝트를 문서를 임베딩 검색 합니다
   * @summary 프로젝트 문서 임베딩 검색 (예외처리X)
   */
  @TypedRoute.Post('/search')
  async search(@TypedParam('projectId') projectId: number, @TypedBody() body: DocumentSearchBody) {
    const retrieval_type: {
      search_k: { search: number; output: number };
      dense_embedding?: { score: number };
      sparse_embedding?: { score: number };
    } = {
      search_k: { search: body.search_k ?? 3, output: body.output_k ?? 3 },
    };

    if (body.category === 'dense') {
      retrieval_type.dense_embedding = { score: body.dense_score ?? 1 };
    } else if (body.category === 'sparse') {
      retrieval_type.sparse_embedding = { score: body.sparse_score ?? 1 };
    } else if (body.category === 'hybrid') {
      retrieval_type.dense_embedding = { score: body.dense_score ?? 1 };
      retrieval_type.sparse_embedding = { score: body.sparse_score ?? 1 };
    }

    const response = await this.chunkingAPI.post<DocumentSearchAxiosResponse[]>('/retrievals', {
      project_id: `${projectId}`,
      search_text: body.search_text,
      retrieval_type: retrieval_type,
      search_all: body.search_all,
      document_ids: body.document_ids,
    });

    return response.data.map((item) => ({
      id: item.id,
      distance: item.distance,
      documentId: Number(item.entity.document_id),
      chunk: item.entity.metadata.chunks,
      // contents: item.entity.metadata.contents,
      elementIds: [...new Set(item.entity.metadata.element_ids)],
    }));
  }

  /**
   * 프로젝트를 문서 권한을 변경합니다
   * @summary 프로젝트 문서 권한 변경경 (예외처리X)
   */
  @TypedRoute.Put('/:documentId/permissions')
  async updatePermission(
    @TypedParam('projectId') projectId: number,
    @TypedParam('documentId') documentId: number,
    @TypedBody() body: UpdateProjectDocumentPermissionBody,
  ) {
    await this.projectDocumentPermissionService.update({
      documentId,
      role: body.role,
      userIds: body.userIds,
      departmentIds: body.departmentIds,
    });
    return true;
  }

  /**
   * 프로젝트를 문서 권한을 검사합니다
   * @summary 프로젝트 문서 권한 검사 (예외처리X)
   */
  @TypedRoute.Post('/:documentId/permissions/checked')
  async hasPermission(
    @TypedParam('projectId') projectId: number,
    @TypedParam('documentId') documentId: number,
    @TypedBody() body: CheckProjectDocumentPermissionBody,
  ) {
    return this.projectDocumentPermissionService.hasPermission(documentId, body.userId);
  }
}
