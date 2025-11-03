import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class FindEmailDto {
  @ApiProperty({ example: '홍길동', description: '사용자 이름' })
  @IsString()
  name: string;

  @ApiProperty({ example: '010-1234-5678', description: '전화번호' })
  @IsString()
  phone: string;
}
