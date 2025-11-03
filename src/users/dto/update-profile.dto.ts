import { IsString, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateProfileDto {
  @ApiProperty({ example: '홍길동', description: '사용자 이름', required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ example: '010-1234-5678', description: '전화번호', required: false })
  @IsOptional()
  @IsString()
  phone?: string;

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
