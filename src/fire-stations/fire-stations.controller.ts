import {
  Controller,
  Get,
  Patch,
  Param,
  Query,
  Body,
  UseGuards,
  ParseIntPipe,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { StationAuthGuard } from '../auth/guards/station-auth.guard';
import { ReportsService } from '../reports/reports.service';
import { UpdateStatusDto } from './dto/update-status.dto';

@ApiTags('station')
@ApiBearerAuth('access-token')
@Controller('station')
export class FireStationsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('reports')
  @ApiOperation({ summary: '모든 화재 신고 조회 (소방서용)' })
  @ApiQuery({ name: 'status', required: false, description: '신고 상태 필터 (pending, dispatched, resolved)' })
  @ApiResponse({ status: 200, description: '신고 목록 조회 성공' })
  @ApiResponse({ status: 401, description: '인증 실패' })
  @UseGuards(StationAuthGuard)
  async getAllReports(@Query('status') status?: string) {
    const reports = await this.reportsService.findAll(status);

    return {
      reports: reports.map((r) => ({
        id: r.id,
        user_id: r.userId,
        user_name: r.user?.name || 'Unknown',
        user_phone: r.user?.phone || '',
        fire_type: r.fireType,
        confidence: r.confidence,
        address: r.address,
        latitude: r.latitude,
        longitude: r.longitude,
        has_fire: r.hasFire,
        has_smoke: r.hasSmoke,
        humidity: r.humidity,
        wind_direction: r.windDirection,
        wind_speed: r.windSpeed,
        status: r.status,
        transmission_status: r.transmissionStatus,
        created_at: r.createdAt,
        annotated_image: r.annotatedImage,
      })),
    };
  }

  @Patch('reports/:id/status')
  @ApiOperation({ summary: '화재 신고 상태 업데이트 (소방서용)' })
  @ApiResponse({ status: 200, description: '신고 상태 업데이트 성공' })
  @ApiResponse({ status: 400, description: '신고를 찾을 수 없음' })
  @ApiResponse({ status: 401, description: '인증 실패' })
  @UseGuards(StationAuthGuard)
  async updateReportStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateStatusDto: UpdateStatusDto,
  ) {
    const report = await this.reportsService.findOne(id);

    if (!report) {
      throw new BadRequestException('신고를 찾을 수 없습니다');
    }

    await this.reportsService.updateStatus(id, updateStatusDto.status);

    return {
      message: '신고 상태가 업데이트되었습니다',
      report_id: id,
      new_status: updateStatusDto.status,
    };
  }

  @Get('statistics')
  @ApiOperation({ summary: '화재 신고 통계 조회 (소방서용)' })
  @ApiResponse({ status: 200, description: '통계 조회 성공' })
  @ApiResponse({ status: 401, description: '인증 실패' })
  @UseGuards(StationAuthGuard)
  async getStatistics() {
    const allReports = await this.reportsService.findAll();

    const totalReports = allReports.length;
    const wildfireCount = allReports.filter((r) => r.fireType === 'wildfire').length;
    const urbanFireCount = allReports.filter((r) => r.fireType === 'urban_fire').length;
    const pendingCount = allReports.filter((r) => r.status === 'pending').length;
    const dispatchedCount = allReports.filter((r) => r.status === 'dispatched').length;
    const resolvedCount = allReports.filter((r) => r.status === 'resolved').length;

    return {
      total_reports: totalReports,
      by_fire_type: {
        wildfire: wildfireCount,
        urban_fire: urbanFireCount,
      },
      by_status: {
        pending: pendingCount,
        dispatched: dispatchedCount,
        resolved: resolvedCount,
      },
    };
  }
}
