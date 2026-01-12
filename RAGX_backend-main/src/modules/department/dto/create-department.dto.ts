export class CreateDepartmentBody {
  name!: string;
  parentId?: number;
}

export class CreateDepartmentDto {
  name!: string;
  companyId!: number;
  parentId?: number;
}
