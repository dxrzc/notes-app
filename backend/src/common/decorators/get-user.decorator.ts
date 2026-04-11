import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import { IJwtPayload } from '../interfaces/jwt-payload.interface';

export const GetUser = createParamDecorator((data: 'id' | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<Request & { user: IJwtPayload }>();
    const user = request.user;
    return data ? user?.[data] : user;
});
