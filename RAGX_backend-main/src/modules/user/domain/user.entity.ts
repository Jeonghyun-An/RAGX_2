import { CompanyEntity } from 'src/modules/company/domain/company.entity';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserRole } from './role.enum';
import { DepartmentEntity } from 'src/modules/department/domain/department.entity';
import { ProjectEntity } from 'src/modules/project/domain/project.entity';
import { ProjectMemberEntity } from 'src/modules/project-member/domain/project-member.entity';
import { ProjectDocumentEntity } from 'src/modules/project-document/domain/project-document.entity';
import { ProjectPipelineEntity } from 'src/modules/project-pipeline/domain/project-pipeline.entity';
import { ChattingRoomEntity } from 'src/modules/chatting-room/domain/chatting-room.entity';
import { ProjectDocumentPermissionEntity } from 'src/modules/project-document/domain/project-document-permission.entity';

@Entity({ name: 'users' })
export class UserEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;

  @Column({ unique: true, name: 'username', type: 'varchar', nullable: false })
  username!: string;

  @Column({ name: 'password', type: 'varchar', nullable: false })
  password!: string;

  @Column({ name: 'realname', type: 'varchar', nullable: false })
  realname!: string;

  @Column({ name: 'role', enum: UserRole, default: UserRole.USER, nullable: false })
  role!: UserRole;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @DeleteDateColumn()
  deletedAt?: Date;

  @Column({ name: 'companyId' })
  companyId!: number;

  @Column({ name: 'departmentId' })
  departmentId!: number;

  @OneToMany(() => ProjectEntity, (project) => project.createdUser, { nullable: false })
  createdProjects!: ProjectEntity[];

  @OneToMany(() => ProjectEntity, (project) => project.updatedUser, { nullable: false })
  updatedProjects!: ProjectEntity[];

  @OneToMany(() => ProjectEntity, (project) => project.deletedUser, { nullable: false })
  deletedProjects!: ProjectEntity[];

  @OneToMany(() => ProjectPipelineEntity, (projectPipeline) => projectPipeline.createdUser, { nullable: false })
  createdProjectPipelines!: ProjectPipelineEntity[];

  @OneToMany(() => ProjectPipelineEntity, (projectPipeline) => projectPipeline.updatedUser, { nullable: false })
  updatedProjectPipelines!: ProjectPipelineEntity[];

  @OneToMany(() => ProjectPipelineEntity, (projectPipeline) => projectPipeline.deletedUser, { nullable: false })
  deletedProjectPipelines!: ProjectPipelineEntity[];

  @OneToMany(() => ProjectMemberEntity, (projectMember) => projectMember.user, { nullable: false })
  projectMembers!: ProjectEntity[];

  @OneToMany(() => ProjectDocumentEntity, (projectDocument) => projectDocument.createdUser, { nullable: false })
  createdProjectDocument!: ProjectDocumentEntity[];

  @OneToMany(() => ChattingRoomEntity, (chattingRoom) => chattingRoom.createdUser, { nullable: false })
  createdChattingRooms!: ChattingRoomEntity[];

  @ManyToOne(() => CompanyEntity, (company) => company.users, { nullable: false })
  @JoinColumn({ name: 'companyId' })
  company!: CompanyEntity;

  @ManyToOne(() => DepartmentEntity, (department) => department.users, { nullable: false })
  @JoinColumn({ name: 'departmentId' })
  department!: DepartmentEntity;

  @ManyToMany(() => ProjectDocumentPermissionEntity, (projectDocumentPermission) => projectDocumentPermission.allowedUsers)
  documentPermissions!: UserEntity[];
}
