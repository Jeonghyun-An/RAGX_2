import { Expose } from 'class-transformer';
import { UserRole } from '../domain/role.enum';

export class LoginStrategyPayload {
  @Expose()
  id!: number;

  @Expose()
  username!: string;

  @Expose()
  realname!: string;

  @Expose()
  companyId!: number;

  @Expose()
  role!: UserRole;
}

export class LoginBody {
  username!: string;
  password!: string;
}

export class LoginResponse {
  id!: number;
  username!: string;
  realname!: string;
  role!: UserRole;
  token!: string;
}

export class LoginPayload {
  @Expose()
  id!: number;

  @Expose()
  username!: string;

  @Expose()
  companyId!: number;

  @Expose()
  role!: UserRole;
}
