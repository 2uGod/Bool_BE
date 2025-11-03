import { IsString, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateStatusDto {
  @ApiProperty({
    example: 'dispatched',
    description: '신고 상태',
    enum: ['pending', 'dispatched', 'resolved']
  })
  @IsString()
  @IsIn(['pending', 'dispatched', 'resolved'])
  status: string;
}
