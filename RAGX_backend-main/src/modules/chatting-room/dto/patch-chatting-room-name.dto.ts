import { LoginPayload } from 'src/modules/user/dto/login.dto';

export class PatchChattingRoomNameBody {
  name!: string;
}

export class PatchChattingRoomNameDto {
  name!: string;
  roomId!: number;
  user!: LoginPayload;
}
