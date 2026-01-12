import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ChattingRoomRepository } from './repository/chatting-room.repository';
import { ChattingRoomEntity } from './domain/chatting-room.entity';
import { CreateChattingRoomDto } from './dto/create-chatting-room.dto';
import { PatchChattingRoomNameDto } from './dto/patch-chatting-room-name.dto';

@Injectable()
export class ChattingRoomService {
  constructor(
    @InjectRepository(ChattingRoomEntity)
    private readonly repository: ChattingRoomRepository,
  ) {}

  create(dto: CreateChattingRoomDto) {
    const chattingRoomEntity = this.repository.create({
      name: dto.name,
      pipeline: { id: dto.pipelineId },
      project: { id: dto.projectId },
      createdUser: { id: dto.userId },
    });
    const chattingRoom = this.repository.save(chattingRoomEntity);
    return chattingRoom;
  }

  findById(id: number) {
    return this.repository.findOneBy({ id });
  }

  softDelete(id: number) {
    return this.repository.softDelete({ id });
  }

  findAllByMyProjectRoom(projectId: number, userId: number) {
    return this.repository.find({ where: { project: { id: projectId }, createdUser: { id: userId } } });
  }

  async patchNameById(dto: PatchChattingRoomNameDto) {
    await this.repository.update({ id: dto.roomId }, { name: dto.name });
    return true;
  }
}
