import { BadRequestException, ConflictException, forwardRef, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { EncryptionService } from 'src/common/encryption/encryption.service';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { LoginPayload, LoginStrategyPayload } from '../user/dto/login.dto';
import { instanceToPlain, plainToInstance } from 'class-transformer';

// import { LoginPayload, UserToken } from '../user/dto';

@Injectable()
export class AuthService {
  constructor(
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly encryptionService: EncryptionService,
  ) {}

  async validateUser(username: string, password: string): Promise<LoginStrategyPayload> {
    const user = await this.userService.findByUsername(username).then((response) => {
      if (response === null) throw new ConflictException('아이디 또는 비밀번호가 일치하지 않습니다'); // 아이디가 존재하지 않음
      return response;
    });

    await this.encryptionService.compare(password, user.password).then((response) => {
      if (!response) throw new ConflictException('아이디 또는 비밀번호가 일치하지 않습니다'); // 비밀번호가 일치하지 않음
    });

    return plainToInstance(LoginStrategyPayload, user, { excludeExtraneousValues: true });
  }

  login(user: LoginStrategyPayload) {
    const payloadInstance = plainToInstance(LoginPayload, user, { excludeExtraneousValues: true });
    const payload = instanceToPlain(payloadInstance);
    return { accessToken: this.jwtService.sign(payload) };
  }
}
