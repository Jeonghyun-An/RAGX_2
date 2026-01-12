import { ProjectPipelineEntity } from 'src/modules/project-pipeline/domain/project-pipeline.entity';
import { ProjectEntity } from 'src/modules/project/domain/project.entity';
import { UserEntity } from 'src/modules/user/domain/user.entity';
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { ChattingMessageEntity } from './chatting-message.entity';

@Entity('chatting-rooms')
export class ChattingRoomEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;

  @Column({ name: 'name', type: 'varchar', nullable: false })
  name!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @DeleteDateColumn()
  deletedAt!: Date;

  @Column({ name: 'createdBy', nullable: false })
  createdBy!: number;

  @Column({ name: 'projectId', nullable: false })
  projectId!: number;

  @Column({ name: 'pipelineId', nullable: false })
  pipelineId!: number;

  @ManyToOne(() => UserEntity, (user) => user.createdChattingRooms, { nullable: false })
  @JoinColumn({ name: 'createdBy' })
  createdUser!: UserEntity;

  @ManyToOne(() => ProjectEntity, (project) => project.chattingRooms, { nullable: false })
  @JoinColumn({ name: 'projectId' })
  project!: ProjectEntity;

  @ManyToOne(() => ProjectPipelineEntity, (projectPipeline) => projectPipeline.chattingRooms, { nullable: false })
  @JoinColumn({ name: 'pipelineId' })
  pipeline!: ProjectPipelineEntity;

  @OneToMany(() => ChattingMessageEntity, (chattingMessage) => chattingMessage.chattingRoom, { nullable: false })
  messages!: ChattingMessageEntity[];
}
