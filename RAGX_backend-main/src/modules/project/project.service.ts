import { Injectable, UnprocessableEntityException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ProjectEntity } from './domain/project.entity';
import { ProjectRepository } from './repository/project.repository';
import { CreateProjectDto } from './dto/create-project.dto';
import { ProjectMemberService } from '../project-member/project-member.service';
import { UserService } from '../user/user.service';
import { ProjectMemberRole } from '../project-member/domain/role.enum';
import { DeleteProjectDto } from './dto/delete-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectMemberEntity } from '../project-member/domain/project-member.entity';
import { BaseProjectMemberItem, UpdateProjectMemberItem } from '../project-member/dto/base-project-member.dto';
import { In } from 'typeorm';

@Injectable()
export class ProjectService {
  constructor(
    @InjectRepository(ProjectEntity)
    private readonly repository: ProjectRepository,

    private readonly memberService: ProjectMemberService,
    private readonly userService: UserService,
  ) {}

  // NOTE: 프로젝트 ID 검색
  findById(id: number) {
    return this.repository.findOne({ where: { id }, relations: ['members', 'members.user'] });
  }

  // NOTE: 프로젝트 존재 여부
  async existsByName(name: string): Promise<boolean> {
    return this.repository.existsBy({ name });
  }

  // NOTE: 프로젝트 존재 여부
  async existsById(id: number): Promise<boolean> {
    return this.repository.existsBy({ id });
  }

  // NOTE: 프로젝트 생성
  async create(dto: CreateProjectDto) {
    const existProject = await this.existsByName(dto.projectName);
    if (existProject) {
      throw new UnprocessableEntityException('중복되는 프로젝트 이름입니다.');
    }

    const projectEntity = this.repository.create({
      name: dto.projectName,
      createdUser: { id: dto.createdBy },
      updatedUser: { id: dto.createdBy },
      company: { id: dto.companyId },
    });
    const project = await this.repository.save(projectEntity);

    const filtered_member = dto.members.filter((member) => member.userId !== dto.createdBy);
    try {
      for (let member of filtered_member) {
        if (member.userId === dto.createdBy) continue;

        const user = await this.userService.findById(member.userId);
        if (!user) {
          throw new Error('존재하지 않는 회원입니다.');
        }

        if (user.companyId !== dto.companyId) {
          throw new Error('다른회사 직원을 조직도에 추가할 수 없습니다');
        }
      }
    } catch (error) {
      if (error instanceof Error) {
        await this.repository.delete({ id: project.id });
        throw new UnprocessableEntityException(error.message);
      }
    }

    await this.memberService.create({ id: dto.createdBy, role: ProjectMemberRole.ADMIN, projectId: project.id });
    await Promise.all(
      filtered_member.map((member) => this.memberService.create({ id: member.userId, role: member.role, projectId: project.id })),
    );
  }

  // NOTE: 프로젝트 논리 삭제
  async softDelete(dto: DeleteProjectDto) {
    const existProject = await this.existsById(dto.projectId);
    if (!existProject) {
      throw new UnprocessableEntityException('존재하지 않는 프로젝트는 제거할 수 없습니다');
    }

    const members = await this.memberService.findByProjectId(dto.projectId);
    const existMember = members.some((member) => member.userId === dto.deleteBy);
    if (!existMember) {
      throw new UnprocessableEntityException('프로젝트에 소속되어있지 않은 사람은 삭제할 수 없습니다.');
    }

    const deleteMember = members.find((member) => member.userId === dto.deleteBy)!;
    if (deleteMember.role !== ProjectMemberRole.ADMIN) {
      throw new UnprocessableEntityException('프로젝트 관리자가 아닌 멤버는 프로젝트를 삭제할 수 없습니다');
    }

    await this.repository.softDelete({ id: dto.projectId });
    await this.repository.update({ id: dto.projectId }, { deletedUser: { id: dto.deleteBy } });
    return true;
  }

  // NOTE: 프로젝트 수정
  async update(dto: UpdateProjectDto) {
    const existProject = await this.existsById(dto.projectId);
    if (!existProject) {
      throw new UnprocessableEntityException('존재하지 않는 프로젝트는 수정할 수 없습니다');
    }

    const members = await this.memberService.findByProjectId(dto.projectId);
    const existMember = members.some((member) => member.userId === dto.updatedBy);
    if (!existMember) {
      throw new UnprocessableEntityException('프로젝트에 소속되어있지 않은 사람은 수정할 수 없습니다.');
    }

    const updateMember = members.find((member) => member.userId === dto.updatedBy)!;
    if (updateMember.role !== ProjectMemberRole.ADMIN) {
      throw new UnprocessableEntityException('프로젝트 관리자가 아닌 멤버는 프로젝트를 수정할 수 없습니다');
    }

    // NOTE: upsert로 구현하기엔 귀찮음
    let adminCount = 0;
    let newMembers: BaseProjectMemberItem[] = [];
    let existingMembers: UpdateProjectMemberItem[] = [];

    dto.members.forEach((member) => {
      if ('memberId' in member) {
        existingMembers.push({ memberId: member.memberId, role: member.role });
      } else if ('userId' in member) {
        // NOTE: 이미 기존 멤버에 있는데 신규멤버로 등록됐을때의 예외처리
        const findMember = members.find((emember) => emember.userId === member.userId);
        if (findMember) {
          existingMembers.push({ memberId: findMember.id, role: member.role });
        } else {
          newMembers.push({ userId: member.userId, role: member.role });
        }
      }

      if (member.role === ProjectMemberRole.ADMIN) {
        adminCount++;
      }
    });

    if (adminCount === 0) {
      throw new UnprocessableEntityException('프로젝트 관리자는 최소 1명은 존재해야합니다.');
    }

    try {
      for (let member of newMembers) {
        const user = await this.userService.findById(member.userId);
        if (member.role === ProjectMemberRole.ADMIN) {
          adminCount += 1;
        }

        if (!user) {
          throw new Error('존재하지 않는 회원입니다.');
        }

        if (user.companyId !== dto.companyId) {
          throw new Error('다른회사 직원을 조직도에 추가할 수 없습니다');
        }
      }

      for (let member of existingMembers) {
        const existMember = await this.memberService.findById(member.memberId);

        if (!existMember) {
          throw new Error('존재하지 않는 멤버입니다.');
        }

        if (existMember.projectId !== dto.projectId) {
          throw new Error('다른 프로젝트 멤버의 권한은 수정할 수 없습니다');
        }
      }
    } catch (error) {
      if (error instanceof Error) {
        throw new UnprocessableEntityException(error.message);
      }
    }

    let deletedMembers: ProjectMemberEntity[] = [];
    let updatedMembers: ProjectMemberEntity[] = [];
    members.forEach((member) => {
      const findMember = existingMembers.find((umember) => umember.memberId === member.id);
      if (findMember === undefined) return deletedMembers.push(member);
      if (findMember.role === member.role) return;
      updatedMembers.push({ ...member, role: findMember.role });
    });

    await Promise.all(
      newMembers.map((member) => this.memberService.create({ id: member.userId, role: member.role, projectId: dto.projectId })),
    );
    await Promise.all(deletedMembers.map((member) => this.memberService.deleteById(member.id)));
    await Promise.all(updatedMembers.map((member) => this.memberService.updateRoleById(member.id, member.role)));
    await this.repository.update({ id: dto.projectId }, { name: dto.projectName, updatedUser: { id: dto.updatedBy } });
    return true;
  }

  // NOTE: 프로젝트 전체 조회
  async findAllByUserId(userId: number) {
    // NOTE: 유저가 소속된 프로젝트 리스트 조회
    const projects = await this.repository.find({
      where: {
        members: { user: { id: userId } },
      },
    });

    // NOTE: 유저가 소속된 프로젝트 전체 멤버 포함 조회
    const fullProjects = await this.repository.find({
      where: {
        id: In(projects.map((project) => project.id)),
      },
      relations: ['members', 'members.user'],
    });

    return fullProjects.map((projectEntity) => ({
      id: projectEntity.id,
      name: projectEntity.name,
      members: projectEntity.members.map((memberEntity) => ({
        id: memberEntity.id,
        role: memberEntity.role,
        realname: memberEntity.user.realname,
        username: memberEntity.user.username,
      })),
    }));
  }

  async findProjectDetailById(id: number) {
    const project = await this.findById(id);
    return {
      id: project?.id,
      name: project?.name,
      members: project?.members.map((memberEntity) => ({
        id: memberEntity.id,
        role: memberEntity.role,
        realname: memberEntity.user.realname,
        username: memberEntity.user.username,
      })),
    };
  }
}
