import { LoginPayload } from 'src/modules/user/dto/login.dto';

export class DeleteDepartmentDto {
  departmentId!: number;
  user!: LoginPayload;
}
