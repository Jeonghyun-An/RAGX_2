import { Injectable, MessageEvent } from '@nestjs/common';

import { CreateChattingRoomDto } from './dto/create-chatting-room.dto';
import { PatchChattingRoomNameDto } from './dto/patch-chatting-room-name.dto';
import { Subject } from 'rxjs';

@Injectable()
export class ChattingRoomSSEervice {
  private clients: Record<number, Subject<MessageEvent>> = {};

  constructor() {}

  get(roomId: number) {
    if (!this.clients[roomId]) {
      this.clients[roomId] = new Subject<MessageEvent>();
    }

    return this.clients[roomId].asObservable();
  }

  has(roomId: number) {
    return !!this.clients[roomId];
  }

  call(roomId: number, message: any) {
    if (this.clients[roomId]) {
      this.clients[roomId].next({ data: JSON.stringify(message) });
    }
  }
}
