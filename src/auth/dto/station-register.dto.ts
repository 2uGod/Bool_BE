import { IsEmail, IsString, MinLength, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class StationRegisterDto {
  @ApiProperty({ example: 'FS-001', description: '소방서 코드' })
  @IsString()
  stationCode: string;

  @ApiProperty({ example: '서울중앙소방서', description: '소방서 이름' })
  @IsString()
  stationName: string;

  @ApiProperty({ example: 'station@fire.go.kr', description: '소방서 이메일 (@fire.go.kr 도메인만 허용)' })
  @IsEmail()
  @Matches(/@fire\.go\.kr$/, { message: 'Email must end with @fire.go.kr' })
  email: string;

  @ApiProperty({ example: 'password123', description: '비밀번호 (최소 6자)', minLength: 6 })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: '서울시 중구', description: '관할 구역' })
  @IsString()
  jurisdiction: string;
}
