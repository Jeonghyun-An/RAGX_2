import { ProjectEntity } from 'src/modules/project/domain/project.entity';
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
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { PipelineConfig } from '../dto/base-project-pipeline-code.dto';
import { ChattingRoomEntity } from 'src/modules/chatting-room/domain/chatting-room.entity';

@Entity({ name: 'project-pipelines' })
@Unique(['projectId', 'name'])
export class ProjectPipelineEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;

  @Column({ name: 'name', type: 'varchar', nullable: false })
  name!: string;

  @Column({ name: 'code', type: 'jsonb', nullable: false })
  code!: PipelineConfig;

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

  @ManyToOne(() => UserEntity, (user) => user.createdProjectPipelines, { nullable: false })
  @JoinColumn({ name: 'createdBy' })
  createdUser!: UserEntity;

  @ManyToOne(() => UserEntity, (user) => user.updatedProjectPipelines, { nullable: false })
  @JoinColumn({ name: 'updatedBy' })
  updatedUser!: UserEntity;

  @ManyToOne(() => UserEntity, (user) => user.deletedProjectPipelines, { nullable: true })
  @JoinColumn({ name: 'deletedBy' })
  deletedUser?: UserEntity;

  @Column({ name: 'projectId', nullable: false })
  projectId!: number;

  @ManyToOne(() => ProjectEntity, (project) => project.pipelines, { nullable: false })
  @JoinColumn({ name: 'projectId' })
  project!: ProjectEntity;

  @OneToMany(() => ChattingRoomEntity, (chattingRoom) => chattingRoom.pipeline, { nullable: false })
  chattingRooms!: ChattingRoomEntity[];
}
