import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Types } from 'mongoose';

export interface IJwtUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
}

export const CurrentUser = createParamDecorator(
  (data: keyof IJwtUser | undefined, context: ExecutionContext) => {
    const user: IJwtUser = context.switchToHttp().getRequest();
    return data ? user?.[data] : user;
  },
);
