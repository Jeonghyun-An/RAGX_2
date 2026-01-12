import { Column, Entity, JoinColumn, JoinTable, ManyToMany, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { DocumentPermissionRole } from '../dto/document-permission.enum';
import { ProjectDocumentEntity } from './project-document.entity';
import { UserEntity } from 'src/modules/user/domain/user.entity';
import { DepartmentEntity } from 'src/modules/department/domain/department.entity';

@Entity({ name: 'project-document-permissions' })
export class ProjectDocumentPermissionEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;

  @Column({ name: 'role', enum: DocumentPermissionRole, default: DocumentPermissionRole.ALL, nullable: false })
  role!: DocumentPermissionRole;

  @OneToOne(() => ProjectDocumentEntity, (projectDocument) => projectDocument.permission)
  @JoinColumn({ name: 'documentId' })
  document!: ProjectDocumentEntity;

  // 특정 유저 권한
  @ManyToMany(() => UserEntity, (user) => user.documentPermissions)
  @JoinTable()
  allowedUsers!: UserEntity[];

  // 특정 부서 권한
  @ManyToMany(() => DepartmentEntity, (department) => department.documentPermissions)
  @JoinTable()
  allowedDepartments!: DepartmentEntity[];
}
