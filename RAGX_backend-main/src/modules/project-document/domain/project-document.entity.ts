import { ProjectEntity } from 'src/modules/project/domain/project.entity';
import { UserEntity } from 'src/modules/user/domain/user.entity';
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { DocumentStatusRole } from '../dto/status.enum';
import { ProjectDocumentPermissionEntity } from './project-document-permission.entity';

@Entity({ name: 'project-documents' })
export class ProjectDocumentEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;

  @Column({ name: 'name', type: 'varchar', nullable: false })
  filename!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @Column({ name: 'filesize', type: 'bigint', nullable: false })
  filesize!: number;

  @Column({ name: 'createdBy', nullable: false })
  createdBy!: number;

  @Column({ name: 'projectId', nullable: false })
  projectId!: number;

  @Column({ name: 'status', enum: DocumentStatusRole, default: DocumentStatusRole.PENDING, nullable: false })
  status!: DocumentStatusRole;

  @ManyToOne(() => UserEntity, (user) => user.createdProjectDocument, { nullable: false })
  @JoinColumn({ name: 'createdBy' })
  createdUser!: UserEntity;

  @ManyToOne(() => ProjectEntity, (project) => project.documents, { nullable: false })
  @JoinColumn({ name: 'projectId' })
  project!: ProjectEntity;

  @OneToOne(() => ProjectDocumentPermissionEntity, (projectDocumentPermission) => projectDocumentPermission.document)
  @JoinColumn({ name: 'permissionId' })
  permission!: ProjectDocumentEntity;
}
