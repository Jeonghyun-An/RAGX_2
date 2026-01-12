import { Repository } from 'typeorm';
import { ChattingRoomEntity } from '../domain/chatting-room.entity';

export class ChattingRoomRepository extends Repository<ChattingRoomEntity> {}
