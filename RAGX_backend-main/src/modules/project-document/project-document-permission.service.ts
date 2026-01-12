import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ProjectDocumentPermissionEntity } from './domain/project-document-permission.entity';
import { ProjectDocumentPermissionRepository } from './repository/project-document-permission.repository';
import { UserService } from '../user/user.service';
import { DepartmentService } from '../department/department.service';
import { CreateProjectDocumentPermissionDto } from './dto/create-project-document-permission.dto';
import { UpdateProjectDocumentPermissionDto } from './dto/update-project-document-permission.dto';
import { DocumentPermissionRole } from './dto/document-permission.enum';
import { DepartmentEntity } from '../department/domain/department.entity';
import { DepartmentTree } from '../department/dto/department-tree.dto';

@Injectable()
export class ProjectDocumentPermissionService {
  constructor(
    @InjectRepository(ProjectDocumentPermissionEntity)
    private readonly repository: ProjectDocumentPermissionRepository,

    private readonly userService: UserService,
    private readonly departmentService: DepartmentService,
  ) {}

  async create(dto: CreateProjectDocumentPermissionDto) {
    const allowedUsers = await this.userService.findByPermissionIds(dto.userIds);
    const allowedDepartments = await this.departmentService.findByPermissionIds(dto.departmentIds);
    const permissionEntity = this.repository.create({
      document: { id: dto.documentId },
      role: dto.role,
      allowedUsers,
      allowedDepartments,
    });
    const permission = this.repository.save(permissionEntity);
    return permission;
  }

  async findByDocumentId(documentId: number) {
    const found = await this.repository.findOne({
      where: { document: { id: documentId } },
      relations: ['allowedUsers', 'allowedDepartments'],
    });
    return found;
  }

  async update(dto: UpdateProjectDocumentPermissionDto) {
    const permission = await this.findByDocumentId(dto.documentId);
    if (!permission) throw '존재하지 않은 문서 권한';

    permission.role = dto.role;
    permission.allowedUsers = [];
    permission.allowedDepartments = [];

    await this.repository.save(permission);

    if (permission.role === DocumentPermissionRole.PARTIAL) {
      permission.allowedUsers = await this.userService.findByPermissionIds(dto.userIds);
      permission.allowedDepartments = await this.departmentService.findByPermissionIds(dto.departmentIds);
    }

    return this.repository.save(permission);
  }

  async hasPermission(documentId: number, userId: number) {
    const permission = await this.findByDocumentId(documentId);
    if (!permission) return false;
    if (permission.role === DocumentPermissionRole.ALL) return true;

    const user = await this.userService.findById(userId);
    if (!user) return false;

    const isUserAllowed = permission.allowedUsers.some((u) => u.id === user.id);
    const departmentTrees = await Promise.all(
      permission.allowedDepartments.map((d) => this.departmentService.findRecusiveDepartmentByIdTree(d.id)),
    );
    const recusive = (department: DepartmentTree) => {
      if (department.id === user.departmentId) return true;
      return department.children?.some(recusive);
    };
    const isDepartmentAllowed = departmentTrees.some(recusive);
    return isUserAllowed || isDepartmentAllowed;
  }
}
