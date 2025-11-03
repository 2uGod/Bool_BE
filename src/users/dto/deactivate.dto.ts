import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class DeactivateDto {
  @ApiProperty({ example: 'password123', description: '비밀번호 확인' })
  @IsString()
  password: string;
}
