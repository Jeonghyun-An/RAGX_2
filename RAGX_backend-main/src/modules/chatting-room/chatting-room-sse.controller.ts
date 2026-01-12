import { TypedBody, TypedParam, TypedRoute } from '@nestia/core';
import { Controller, MessageEvent, Sse } from '@nestjs/common';
import { interval, map, Observable, Subject } from 'rxjs';
import { Readable } from 'stream';
import { message } from 'typia/lib/protobuf';
import fetch from 'node-fetch';
import { ChattingRoomSSEervice } from './chatting-room-sse.service';

@Controller('projects/:projectId/rooms')
export class ChattingRoomSSEController {
  //   private clients: Record<number, Subject<MessageEvent>> = {};
  constructor(private readonly chattingRoomSseService: ChattingRoomSSEervice) {}

  @Sse('/:roomId/sse')
  chatting(@TypedParam('projectId') projectId: number, @TypedParam('roomId') roomId: number): Observable<MessageEvent> {
    return this.chattingRoomSseService.get(roomId);
  }

  @TypedRoute.Post('/trigger')
  async triggerMessage(@TypedParam('projectId') projectId: number, @TypedBody() body: { message: string }) {
    // if (this.clients[projectId]) {
    //   async function fetchSolar() {
    //     const solarResponse = await fetch('https://api.upstage.ai/v1/chat/completions', {
    //       method: 'POST',
    //       headers: {
    //         Authorization: `Bearer up_cyM2Ajc0N3iYvaDIAIS4XtOaElBfC`,
    //         'Content-Type': 'application/json',
    //       },
    //       body: JSON.stringify({
    //         model: 'solar-pro',
    //         messages: [{ role: 'user', content: body.message }],
    //         stream: true,
    //       }),
    //     });
    //     const stream = solarResponse.body as Readable;
    //     for await (const chunk of stream) {
    //       const raw = chunk.toString();
    //       const lines = raw.split('\n');
    //       for (const line of lines) {
    //         if (line.startsWith('data:')) {
    //           const jsonString = line.replace(/^data:\s*/, '');
    //           if (jsonString === '[DONE]') {
    //             this.clients[projectId].next({ data: '[DONE]' });
    //             break;
    //           }
    //           try {
    //             const parsed = JSON.parse(jsonString);
    //             const content = parsed.choices?.[0]?.delta?.content;
    //             if (content) {
    //               this.clients[projectId].next({ data: content });
    //             }
    //           } catch (e) {
    //             console.error('JSON parse error:', e);
    //           }
    //         }
    //       }
    //     }
    //   }
    //   const response = await fetch('http://183.98.149.222:27010/gemma_3_4b', {
    //     method: 'POST',
    //     headers: {
    //       'Content-Type': 'application/json',
    //     },
    //     body: JSON.stringify({
    //       prompt: body.message,
    //       streaming: true,
    //     }),
    //   });
    //   const decoder = new TextDecoder();
    //   response.body.on('data', (chunk) => {
    //     const text = decoder.decode(chunk, { stream: true });
    //     this.clients[projectId].next({ data: text.toString() });
    //   });
    // this.clients[projectId].next(text);
    //   this.clients[projectId].next({ data: body.message });
    // }

    return { success: true };
  }
}
