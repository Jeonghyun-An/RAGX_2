import { Controller, UseGuards } from '@nestjs/common';
import { CompanyService } from './company.service';
import { TypedBody, TypedParam, TypedRoute } from '@nestia/core';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CreateCompanyBody } from './dto/create-company.dto';
import { DepartmentService } from '../department/department.service';
import { JwtAuthGuard } from '../auth/jwt/jwt.guard';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiTags('기업 API')
@Controller('/companies')
export class CompanyController {
  constructor(
    private readonly companyService: CompanyService,
    private readonly departmentService: DepartmentService,
  ) {}

  /**
   * 기업을 생성합니다.
   *
   * @summary 기업 생성
   */
  @TypedRoute.Post('/')
  async createCompany(@TypedBody() body: CreateCompanyBody) {
    // TODO: 관리자 직급 추가되면 관리자만 회사를 생성할 수 있게끔 처리 (유저 아이디로 회사ID랑 uncion처리해서 회사별 중복이름 가능하게끔. 단 이럴경우 companyId가 매번 잘 가져와야함 - 별도 설계 필요 )
    return this.companyService.create(body);
  }

  /**
   * 기업 존재 여부를 조회합니다
   *
   * @summary 기업 조회 여부
   */
  @TypedRoute.Get('/exists/:id')
  async existsById(@TypedParam('id') id: number) {
    return this.companyService.existsById(id);
  }

  /**
   * 기업 존재 여부를 조회합니다
   *
   * @summary 기업 조회 여부
   */
  @TypedRoute.Get('/:id')
  async findById(@TypedParam('id') id: number) {
    return this.companyService.getById(id);
  }
}
