import { forwardRef, Module } from '@nestjs/common';
import { ChattingRoomService } from './chatting-room.service';
import { ChattingRoomController } from './chatting-room.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChattingRoomEntity } from './domain/chatting-room.entity';
import { ChattingMessageEntity } from './domain/chatting-message.entity';
import { ChattingMessageService } from './chatting-message.service';
import { ProjectPipelineModule } from '../project-pipeline/project-pipeline.module';
import { ProjectDocumentModule } from '../project-document/project-document.module';
import { ChattingRoomSSEController } from './chatting-room-sse.controller';
import { ChattingRoomSSEervice } from './chatting-room-sse.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([ChattingRoomEntity, ChattingMessageEntity]),
    forwardRef(() => ProjectPipelineModule),
    ProjectDocumentModule,
  ],
  providers: [ChattingRoomService, ChattingMessageService, ChattingRoomSSEervice],
  exports: [ChattingRoomService, ChattingMessageService, ChattingRoomSSEervice],
  controllers: [ChattingRoomController, ChattingRoomSSEController],
})
export class ChattingRoomModule {}
