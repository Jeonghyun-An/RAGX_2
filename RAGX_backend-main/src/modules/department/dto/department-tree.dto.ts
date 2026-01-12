import { Expose, Type } from 'class-transformer';

export class DepartmentTreeUser {
  @Expose()
  id!: number;

  @Expose()
  username!: string;

  @Expose()
  realname!: string;
}

export class DepartmentTree {
  @Expose()
  id!: number;

  @Expose()
  name!: string;

  @Expose()
  depth!: number;

  @Expose()
  parentId!: number;

  @Expose()
  @Type(() => DepartmentTreeUser)
  users!: DepartmentTreeUser[];

  @Expose()
  @Type(() => DepartmentTree)
  children!: DepartmentTree[];
}
