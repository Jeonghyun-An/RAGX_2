import { PipelineConfig } from './base-project-pipeline-code.dto';

export class ChattingHistoryItem {
  role!: 'user' | 'assistant';
  message!: string;
}

export class ChattingHistoryItemFommated {
  role!: 'user' | 'assistant';
  content!: string;
}

export class ChattingProjectPipelineBody {
  userQuery!: string;
  isWebSearch!: boolean;
  historyContexts!: ChattingHistoryItem[];
}

export class ChattingProjectPipelineDto {
  projectId!: number;
  roomId!: number;
  questionText!: string;
  config!: PipelineConfig;
  isWebSearch!: boolean;
  historyContexts!: ChattingHistoryItem[];
  search_all!: boolean;
  permissionDocumentIds!: number[];
}
