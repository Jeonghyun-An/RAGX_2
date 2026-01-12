import { CompanyEntity } from 'src/modules/company/domain/company.entity';
import { ProjectDocumentPermissionEntity } from 'src/modules/project-document/domain/project-document-permission.entity';
import { UserEntity } from 'src/modules/user/domain/user.entity';
import {
  Column,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Tree,
  TreeChildren,
  TreeLevelColumn,
  TreeParent,
  Unique,
} from 'typeorm';

@Entity({ name: 'departments' })
@Unique(['name', 'depth', 'companyId', 'parentId'])
export class DepartmentEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;

  @Column({ name: 'name', type: 'varchar', nullable: false })
  name!: string;

  @Column({ name: 'depth', type: 'int', nullable: false })
  depth!: number;

  @Column({ name: 'companyId', type: 'int', nullable: false })
  companyId!: number;

  @Column({ name: 'parentId', type: 'int', nullable: true })
  parentId?: number;

  @OneToMany(() => UserEntity, (user) => user.department)
  users!: UserEntity[];

  @ManyToOne(() => CompanyEntity, (company) => company.departments, { nullable: false })
  @JoinColumn({ name: 'companyId' })
  company!: CompanyEntity;

  @ManyToOne(() => DepartmentEntity, (department) => department.children, { nullable: true })
  @JoinColumn({ name: 'parentId' })
  parent?: DepartmentEntity;

  @OneToMany(() => DepartmentEntity, (department) => department.parent)
  children?: DepartmentEntity[];

  @ManyToMany(() => ProjectDocumentPermissionEntity, (projectDocumentPermission) => projectDocumentPermission.allowedDepartments)
  documentPermissions!: ProjectDocumentPermissionEntity[];
}
