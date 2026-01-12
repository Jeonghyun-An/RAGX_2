import { DocumentStatusRole } from './status.enum';

export class UpdateStatusProjectDocumentBody {
  status!: DocumentStatusRole;
}

export class UpdateStatusProjectDocumentDto extends UpdateStatusProjectDocumentBody {
  id!: number;
}
