import { Injectable } from '@nestjs/common';
import { ChattingMessageRepository } from './repository/chatting-message.repository';
import { InjectRepository } from '@nestjs/typeorm';
import { ChattingMessageEntity } from './domain/chatting-message.entity';
import { CreateChattingMessageDto } from './dto/create-chatting-message.dto';

@Injectable()
export class ChattingMessageService {
  constructor(
    @InjectRepository(ChattingMessageEntity)
    private readonly repository: ChattingMessageRepository,
  ) {}

  create(dto: CreateChattingMessageDto) {
    const chattingMessageEntity = this.repository.create({
      message: dto.message,
      role: dto.role,
      chattingRoom: { id: dto.chattingRoomId },
      createdUser: { id: dto.userId },
      logs: dto.logs,
    });
    const chattingMessage = this.repository.save(chattingMessageEntity);
    return chattingMessage;
  }

  findAllByRoomId(roomId: number) {
    return this.repository.find({ where: { chattingRoom: { id: roomId } } });
  }
}
