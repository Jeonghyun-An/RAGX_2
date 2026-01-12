import { ProjectMemberRole } from '../domain/role.enum';

export class BaseProjectMemberItem {
  userId!: number;
  role!: ProjectMemberRole;
}

export class UpdateProjectMemberItem {
  memberId!: number;
  role!: ProjectMemberRole;
}

export type UpsertProjectMemberItem = BaseProjectMemberItem | UpdateProjectMemberItem;

export class UpsertProjectMemberDto {
  id!: number;
  projectId!: number;
  role!: ProjectMemberRole;
}
