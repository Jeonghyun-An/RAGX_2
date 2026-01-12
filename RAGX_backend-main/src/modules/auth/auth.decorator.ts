// user.decorator.ts
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const UserPayload = createParamDecorator((data, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest();
  return request.user;
});
