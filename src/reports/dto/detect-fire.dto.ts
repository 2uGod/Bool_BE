import { IsString, IsNumber, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class DetectFireDto {
  @ApiProperty({ example: 37.5665, description: '위도' })
  @Type(() => Number)
  @IsNumber()
  latitude: number;

  @ApiProperty({ example: 126.9780, description: '경도' })
  @Type(() => Number)
  @IsNumber()
  longitude: number;

  @ApiProperty({ example: '서울시 중구 명동', description: '주소' })
  @IsString()
  address: string;

  @ApiProperty({ example: 65, description: '습도 (%)', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  humidity?: number;

  @ApiProperty({ example: '북동', description: '풍향', required: false })
  @IsOptional()
  @IsString()
  windDirection?: string;

  @ApiProperty({ example: 3.5, description: '풍속 (m/s)', required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  windSpeed?: number;
}
