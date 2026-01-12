import { DocumentPermissionRole } from './document-permission.enum';

export class UpdateProjectDocumentPermissionBody {
  role!: DocumentPermissionRole;
  userIds!: number[];
  departmentIds!: number[];
}

export class UpdateProjectDocumentPermissionDto extends UpdateProjectDocumentPermissionBody {
  documentId!: number;
}
