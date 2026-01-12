import { BaseProjectMemberItem } from 'src/modules/project-member/dto/base-project-member.dto';

export class CreateProjectBody {
  projectName!: string;
  members!: BaseProjectMemberItem[];
}

export class CreateProjectDto extends CreateProjectBody {
  createdBy!: number;
  companyId!: number;
}
