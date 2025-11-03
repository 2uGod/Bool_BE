import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ChangePasswordDto {
  @ApiProperty({ example: 'currentPassword123', description: '현재 비밀번호' })
  @IsString()
  currentPassword: string;

  @ApiProperty({ example: 'newPassword123', description: '새 비밀번호 (최소 6자)', minLength: 6 })
  @IsString()
  @MinLength(6)
  newPassword: string;
}
