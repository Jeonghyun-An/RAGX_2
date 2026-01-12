import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';
import { AuthService } from '../auth.service';
import { LoginStrategyPayload } from 'src/modules/user/dto/login.dto';
// import { LoginPayload } from 'src/modules/user/dto';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy, 'local') {
  constructor(private readonly authService: AuthService) {
    super({
      usernameField: 'username', // body 객체에서 추출해서 넘길 username
      passwordField: 'password', // body 객체에서 추출해서 넘길 password
    });
  }

  async validate(username: string, password: string): Promise<LoginStrategyPayload> {
    return this.authService.validateUser(username, password);
  }
}
