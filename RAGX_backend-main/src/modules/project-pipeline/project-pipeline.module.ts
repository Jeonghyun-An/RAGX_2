import { forwardRef, Module } from '@nestjs/common';
import { ProjectPipelineController } from './project-pipeline.controller';
import { ProjectPipelineService } from './project-pipeline.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectPipelineEntity } from './domain/project-pipeline.entity';
import { PipelineFeatureProvider } from './project-pipeline-feature.config';
import { PipelineToolProvider } from './project-pipeline-feature.tools';
import { ProjectPipelineFeatureDispatcherService } from './project-pipeline-feature-dispatcher.service';
import { ChattingRoomModule } from '../chatting-room/chatting-room.module';

@Module({
  imports: [TypeOrmModule.forFeature([ProjectPipelineEntity]), forwardRef(() => ChattingRoomModule)],
  providers: [ProjectPipelineService, ProjectPipelineFeatureDispatcherService, PipelineFeatureProvider, PipelineToolProvider],
  exports: [ProjectPipelineService, ProjectPipelineFeatureDispatcherService, PipelineFeatureProvider, PipelineToolProvider],
  controllers: [ProjectPipelineController],
})
export class ProjectPipelineModule {}
