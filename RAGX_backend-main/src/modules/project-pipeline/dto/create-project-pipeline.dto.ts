import { PipelineConfig } from './base-project-pipeline-code.dto';

export class createdProjectPipelineBody {
  name!: string;
  code!: PipelineConfig;
}

export class createdProjectPipelineDto extends createdProjectPipelineBody {
  projectId!: number;
  createdBy!: number;
}
