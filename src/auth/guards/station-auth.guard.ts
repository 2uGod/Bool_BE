import { Injectable, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';

@Injectable()
export class StationAuthGuard extends JwtAuthGuard {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }

  handleRequest(err: any, user: any, info: any) {
    const validatedUser = super.handleRequest(err, user, info);

    if (validatedUser.type !== 'station') {
      throw new ForbiddenException('소방서만 접근 가능합니다');
    }

    return validatedUser;
  }
}
