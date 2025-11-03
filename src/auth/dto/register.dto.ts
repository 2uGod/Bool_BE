import { IsEmail, IsString, MinLength, IsBoolean, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'user@example.com', description: '사용자 이메일' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'password123', description: '비밀번호 (최소 6자)', minLength: 6 })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: '홍길동', description: '사용자 이름' })
  @IsString()
  name: string;

  @ApiProperty({ example: '010-1234-5678', description: '전화번호' })
  @IsString()
  phone: string;

  @ApiProperty({ example: '서울시 강남구', description: '주소', required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ example: true, description: '위치 정보 동의 여부', required: false })
  @IsOptional()
  @IsBoolean()
  locationConsent?: boolean;

  @ApiProperty({ example: true, description: '카메라 사용 동의 여부', required: false })
  @IsOptional()
  @IsBoolean()
  cameraConsent?: boolean;

  @ApiProperty({ example: true, description: '알림 수신 동의 여부', required: false })
  @IsOptional()
  @IsBoolean()
  notificationConsent?: boolean;
}
