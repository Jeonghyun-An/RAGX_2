import { ProjectPipelineEntity } from 'src/modules/project-pipeline/domain/project-pipeline.entity';
import { ProjectEntity } from 'src/modules/project/domain/project.entity';
import { UserEntity } from 'src/modules/user/domain/user.entity';
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { ChattingRoomEntity } from './chatting-room.entity';
import { ChattingMessageRole } from '../dto/message-role.enum';

@Entity('chatting-messages')
export class ChattingMessageEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;

  @Column({ name: 'role', enum: ChattingMessageRole, default: ChattingMessageRole.USER, nullable: false })
  role!: ChattingMessageRole;

  @Column({ name: 'message', type: 'varchar', nullable: false })
  message!: string;

  @Column({ name: 'code', type: 'jsonb', nullable: true })
  logs!: any;

  @CreateDateColumn()
  createdAt!: Date;

  @Column({ name: 'createdBy', nullable: false })
  createdBy!: number;

  @Column({ name: 'chattingRoomId', nullable: false })
  chattingRoomId!: number;

  @ManyToOne(() => UserEntity, (user) => user.createdChattingRooms, { nullable: false })
  @JoinColumn({ name: 'createdBy' })
  createdUser!: UserEntity;

  @ManyToOne(() => ChattingRoomEntity, (chattingRoom) => chattingRoom.messages, { nullable: false })
  @JoinColumn({ name: 'chattingRoomId' })
  chattingRoom!: ChattingRoomEntity;
}
