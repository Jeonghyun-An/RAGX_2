import { LoginPayload } from './login.dto';

export class UpdateUserDepartmentBody {
  departmentId!: number;
}

export class UpdateUserDepartmentDto {
  companyUser!: LoginPayload;
  userId!: number;
  departmentId!: number;
}
