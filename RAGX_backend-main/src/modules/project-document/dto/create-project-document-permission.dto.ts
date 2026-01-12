import { DocumentPermissionRole } from './document-permission.enum';

export class CreateProjectDocumentPermissionDto {
  documentId!: number;
  role!: DocumentPermissionRole;
  userIds!: number[];
  departmentIds!: number[];
}
