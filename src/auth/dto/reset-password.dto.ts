import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ResetPasswordDto {
  @ApiProperty({ example: 'user@example.com', description: '이메일' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: '010-1234-5678', description: '전화번호 (본인 확인용)' })
  @IsString()
  phone: string;

  @ApiProperty({ example: 'newPassword123', description: '새 비밀번호 (최소 6자)', minLength: 6 })
  @IsString()
  @MinLength(6)
  newPassword: string;
}
