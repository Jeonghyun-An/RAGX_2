import { Controller, Res, StreamableFile } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { TypedBody, TypedParam, TypedRoute } from '@nestia/core';

import { UpdateStatusProjectDocumentBody, UpdateStatusProjectDocumentDto } from './dto/update-status.dto';
import { ProjectDocumentService } from './project-document.service';
import { MinioService } from 'src/common/minio/minio.service';
import { Response } from 'express';

@ApiTags('프로젝트 문서 API')
@Controller('projects/:projectId/documents')
export class PublicProjectDocumentController {
  constructor(
    private readonly projectDocumentService: ProjectDocumentService,
    private readonly minioService: MinioService,
  ) {}

  /**
   * 프로젝트 문서 상태 업데이트
   * @summary 프로젝트 문서 상태 업데이트 (예외처리X)
   */
  @TypedRoute.Patch('/:documentId/status')
  async patchStatusByDocument(
    @TypedParam('projectId') projectId: number,
    @TypedParam('documentId') documentId: number,
    @TypedBody() body: UpdateStatusProjectDocumentBody,
  ) {
    this.projectDocumentService.updateStatusById({ id: documentId, status: body.status });
    return true;
  }

  /**
   * 프로젝트를 문서 파일 PDF 조회
   * @summary 프로젝트 문서 파일 PDF 조회 (예외처리X)
   */
  @TypedRoute.Get('/:documentId/pdf')
  async loadDocumentPdfFile(
    @TypedParam('projectId') projectId: number,
    @TypedParam('documentId') documentId: number,
    @Res() res: Response,
  ) {
    const stream = await this.minioService.getObject('chunkings', `${documentId}/converted.pdf`);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${documentId}.pdf"`);
    res.send(stream);
  }

  /**
   * 프로젝트를 문서 파일 Dcouemnt-Parse JSON 조회
   * @summary 프로젝트 문서 파일 Dcouemnt-Parse JSON 조회 (예외처리X)
   */
  @TypedRoute.Get('/:documentId/document-parse')
  async loadDocumentDocumentParseFile(
    @TypedParam('projectId') projectId: number,
    @TypedParam('documentId') documentId: number,
    @Res() res: Response,
  ) {
    const buffer = await this.minioService.getObject('chunkings', `${documentId}/document_parse.json`);

    // 응답 헤더 설정
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${documentId}.json"`);

    // Buffer를 직접 응답으로 전송
    res.send(buffer);
  }
}
