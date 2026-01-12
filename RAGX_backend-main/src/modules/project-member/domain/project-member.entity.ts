import { ProjectEntity } from 'src/modules/project/domain/project.entity';
import { UserEntity } from 'src/modules/user/domain/user.entity';
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { ProjectMemberRole } from './role.enum';

@Entity({ name: 'project-members' })
export class ProjectMemberEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;

  @Column({ name: 'projectId', nullable: false })
  projectId!: number;

  @Column({ name: 'userId', nullable: false })
  userId!: number;

  @Column({ name: 'role', enum: ProjectMemberRole, default: ProjectMemberRole.USER, nullable: false })
  role!: ProjectMemberRole;

  @ManyToOne(() => ProjectEntity, (project) => project.members, { nullable: false })
  @JoinColumn({ name: 'projectId' })
  project!: ProjectEntity;

  @ManyToOne(() => UserEntity, (user) => user.projectMembers, { nullable: false })
  @JoinColumn({ name: 'userId' })
  user!: UserEntity;
}
