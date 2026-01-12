import { DepartmentEntity } from 'src/modules/department/domain/department.entity';
import { ProjectEntity } from 'src/modules/project/domain/project.entity';
import { UserEntity } from 'src/modules/user/domain/user.entity';
import { Column, CreateDateColumn, DeleteDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity({ name: 'companies' })
export class CompanyEntity {
  @PrimaryGeneratedColumn({ type: 'int' })
  id!: number;

  @Column({ unique: true, name: 'name', type: 'varchar', nullable: false })
  name!: string;

  @OneToMany(() => UserEntity, (user) => user.company)
  users!: UserEntity[];

  @OneToMany(() => DepartmentEntity, (department) => department.company)
  departments!: DepartmentEntity[];

  @OneToMany(() => ProjectEntity, (project) => project.company)
  projects!: ProjectEntity[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @DeleteDateColumn()
  deletedAt?: Date;
}
