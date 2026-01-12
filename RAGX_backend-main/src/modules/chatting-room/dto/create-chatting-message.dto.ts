import { ChattingMessageRole } from './message-role.enum';

export class CreateChattingMessageDto {
  message!: string;
  role!: ChattingMessageRole;
  chattingRoomId!: number;
  userId!: number;
  logs?: any;
}
