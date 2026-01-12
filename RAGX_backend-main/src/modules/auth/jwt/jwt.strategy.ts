import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { JWT_SECRET } from '../auth.constant';
import { LoginPayload } from 'src/modules/user/dto/login.dto';
// import { Types } from 'mongoose';
// import { UserToken, UserTokenPayload } from 'src/modules/user/dto';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), // header Authorization Bearer토큰 추출하여 JWT 검사
      ignoreExpiration: false, // JWT 토큰 만료시 인증실패
      secretOrKey: JWT_SECRET, // JWT 검사용 비밀키
    });
  }

  // JWT가 유효한 경우 validate 함수 호출, payload는 JWT 난독화 데이터
  async validate(payload: LoginPayload): Promise<LoginPayload> {
    return payload;
  }
}
