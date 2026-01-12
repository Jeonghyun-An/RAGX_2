import { ChattingRoomEntity } from 'src/modules/chatting-room/domain/chatting-room.entity';
import { CompanyEntity } from 'src/modules/company/domain/company.entity';
import { ProjectDocumentEntity } from 'src/modules/project-document/domain/project-document.entity';
import { ProjectMemberEntity } from 'src/modules/project-member/domain/project-member.entity';
import { ProjectPipelineEntity } from 'src/modules/project-pipeline/domain/project-pipeline.entity';
import { UserEntity } from 'src/modules/user/domain/user.entity';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'projects' })
export class ProjectEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;

  @Column({ unique: true, name: 'name', type: 'varchar', nullable: false })
  name!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @DeleteDateColumn()
  deletedAt?: Date;

  @Column({ name: 'createdBy', nullable: false })
  createdBy!: number;

  @Column({ name: 'updatedBy', nullable: false })
  updatedBy!: number;

  @Column({ name: 'deletedBy', nullable: true })
  deletedBy?: number;

  @Column({ name: 'companyId', nullable: false })
  companyId!: number;

  @ManyToOne(() => UserEntity, (user) => user.createdProjects, { nullable: false })
  @JoinColumn({ name: 'createdBy' })
  createdUser!: UserEntity;

  @ManyToOne(() => UserEntity, (user) => user.createdProjects, { nullable: false })
  @JoinColumn({ name: 'updatedBy' })
  updatedUser!: UserEntity;

  @ManyToOne(() => UserEntity, (user) => user.deletedProjects, { nullable: true })
  @JoinColumn({ name: 'deletedBy' })
  deletedUser?: UserEntity;

  @ManyToOne(() => CompanyEntity, (company) => company.projects, { nullable: false })
  @JoinColumn({ name: 'companyId' })
  company!: CompanyEntity;

  @OneToMany(() => ProjectMemberEntity, (projectMember) => projectMember.project, { nullable: false })
  members!: ProjectMemberEntity[];

  @OneToMany(() => ProjectDocumentEntity, (projectDocument) => projectDocument.project, { nullable: false })
  documents!: ProjectDocumentEntity[];

  @OneToMany(() => ProjectPipelineEntity, (projectPipeline) => projectPipeline.project, { nullable: false })
  pipelines!: ProjectPipelineEntity[];

  @OneToMany(() => ChattingRoomEntity, (chattingRoom) => chattingRoom.project, { nullable: false })
  chattingRooms!: ChattingRoomEntity[];
}
