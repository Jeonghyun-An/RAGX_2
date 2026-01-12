import { LoginPayload } from 'src/modules/user/dto/login.dto';

export class PatchDepartmentNameBody {
  name!: string;
}

export class PatchDepartmentNameDto {
  name!: string;
  departmentId!: number;
  user!: LoginPayload;
}
