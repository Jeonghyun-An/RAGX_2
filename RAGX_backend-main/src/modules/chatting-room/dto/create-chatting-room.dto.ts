export class CreateChattingRoomDto {
  userId!: number;
  projectId!: number;
  pipelineId!: number;
  name!: string;
}

export class CreateChattingRoomBody {
  message!: string;
  pipelineId!: number;
  isWebSearch!: boolean;
}

export class CreateChattingBody {
  message!: string;
  isWebSearch!: boolean;
}
