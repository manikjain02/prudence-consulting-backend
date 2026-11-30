import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/is-public.decorator.js';
import { getUser } from '../services/auth.js';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(@Inject(Reflector) private readonly reflector: Reflector) {}
  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest();
    const headers: string | undefined = request.headers['authorization'];
    const token = headers?.startsWith('Bearer ')
      ? headers.split(' ')[1]
      : undefined;

    const user = token ? getUser(token) : null;
    if (!user) throw new UnauthorizedException('Invalid or expired token');
    
    request.user = user;

    return true;
  }
}
