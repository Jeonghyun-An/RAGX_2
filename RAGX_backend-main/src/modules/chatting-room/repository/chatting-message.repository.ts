import { Repository } from 'typeorm';
import { ChattingMessageEntity } from '../domain/chatting-message.entity';

export class ChattingMessageRepository extends Repository<ChattingMessageEntity> {}
