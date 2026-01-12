import { Exclude, Expose } from 'class-transformer';
import { UserEntity } from '../domain/user.entity';
import { CompanyEntity } from 'src/modules/company/domain/company.entity';

export class CreateUserDto {
  username!: string;
  password!: string;
  realname!: string;
  companyId!: number;
}
