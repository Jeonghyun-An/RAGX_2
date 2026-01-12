import { UpsertProjectMemberItem } from 'src/modules/project-member/dto/base-project-member.dto';

export class UpdateProjectBody {
  projectName!: string;
  members!: UpsertProjectMemberItem[];
}

export class UpdateProjectDto extends UpdateProjectBody {
  projectId!: number;
  updatedBy!: number;
  companyId!: number;
}
