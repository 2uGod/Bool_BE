import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  ParseIntPipe,
  BadRequestException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { StationAuthGuard } from '../auth/guards/station-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ReportsService } from './reports.service';
import { AiServiceService } from '../ai-service/ai-service.service';
import { DetectFireDto } from './dto/detect-fire.dto';

@ApiTags('reports')
@Controller('reports')
export class ReportsController {
  private readonly logger = new Logger(ReportsController.name);

  constructor(
    private readonly reportsService: ReportsService,
    private readonly aiService: AiServiceService,
  ) {}

  @Post('detect')
  @ApiOperation({ summary: '화재 감지 (이미지 업로드 및 AI 분석)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: '화재 감지할 이미지 파일',
        },
        latitude: { type: 'number', example: 37.5665 },
        longitude: { type: 'number', example: 126.9780 },
        address: { type: 'string', example: '서울시 중구 명동' },
        humidity: { type: 'number', example: 65 },
        windDirection: { type: 'string', example: '북동' },
        windSpeed: { type: 'number', example: 3.5 },
      },
      required: ['file', 'latitude', 'longitude', 'address'],
    },
  })
  @ApiResponse({ status: 200, description: '화재 감지 성공, AI 분석 결과 반환' })
  @ApiResponse({ status: 400, description: '이미지 파일 누락' })
  @ApiResponse({ status: 401, description: '인증 실패' })
  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  async detectFire(
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: DetectFireDto,
    @CurrentUser() user: any,
  ) {
    try {
      if (!file) {
        throw new BadRequestException('이미지 파일이 필요합니다');
      }

      this.logger.log(`화재 감지 요청 - User: ${user.userId}, File: ${file.originalname}`);

      // 1. Flask AI 서버로 이미지 전송
      let aiResult;
      try {
        this.logger.log('Flask AI 서버로 이미지 전송 중...');
        aiResult = await this.aiService.detectFire(file);
        this.logger.log(`AI 서버 응답: ${aiResult.status}, has_fire: ${aiResult.has_fire}`);
      } catch (aiError: any) {
        this.logger.error(`AI 서버 호출 실패: ${aiError.message}`, aiError.stack);
        throw new InternalServerErrorException(
          `AI 서버 통신 실패: ${aiError.message}\n\n확인 사항:\n1. Flask AI 서버가 실행 중인지 확인 (포트 5001)\n2. AI_SERVER_URL 설정 확인`
        );
      }

      // 2. 화재 감지된 경우만 DB 저장 및 포인트 적립
      let reportId: number | undefined;
      let pointsEarned = 0;
      let newRank: string | null = null;

      if (aiResult.has_fire || aiResult.has_smoke) {
        try {
          // 원본 이미지를 base64로 인코딩
          const originalImageBase64 = file.buffer.toString('base64');

          // DB에 신고 저장
          const report = await this.reportsService.create({
            userId: user.userId,
            latitude: dto.latitude,
            longitude: dto.longitude,
            address: dto.address,
            fireType: aiResult.status,
            confidence: aiResult.confidence,
            hasFire: aiResult.has_fire,
            hasSmoke: aiResult.has_smoke,
            originalImage: originalImageBase64,
            annotatedImage: aiResult.annotated_image || undefined,
            boxes: aiResult.boxes || undefined,
            sceneAnalysis: aiResult.scene_analysis || undefined,
            humidity: dto.humidity,
            windDirection: dto.windDirection,
            windSpeed: dto.windSpeed,
            status: 'pending',
            transmissionStatus: 'success',
          });

          reportId = report.id;

          // 포인트 적립 및 등급 업데이트
          pointsEarned = await this.reportsService.calculatePoints(
            aiResult.confidence,
          );
          newRank = await this.reportsService.addPointsToUser(
            user.userId,
            pointsEarned,
          );

          this.logger.log(`신고 저장 완료 - Report ID: ${reportId}, Points: ${pointsEarned}`);
        } catch (dbError: any) {
          this.logger.error(`DB 저장 실패: ${dbError.message}`, dbError.stack);
          // DB 저장 실패해도 AI 결과는 반환
          this.logger.warn('DB 저장 실패했지만 AI 결과는 반환합니다');
        }
      }

      return {
        status: aiResult.status,
        has_fire: aiResult.has_fire,
        has_smoke: aiResult.has_smoke,
        confidence: aiResult.confidence,
        boxes: aiResult.boxes,
        scene_analysis: aiResult.scene_analysis,
        annotated_image: aiResult.annotated_image,
        timestamp: new Date().toISOString(),
        points_earned: pointsEarned,
        new_rank: newRank,
        report_id: reportId,
      };
    } catch (error: any) {
      this.logger.error(`화재 감지 실패: ${error.message}`, error.stack);
      
      // 이미 처리된 예외는 그대로 던짐
      if (error instanceof BadRequestException || error instanceof InternalServerErrorException) {
        throw error;
      }
      
      // 예상치 못한 오류
      throw new InternalServerErrorException(
        `화재 감지 처리 중 오류가 발생했습니다: ${error.message}`
      );
    }
  }

  @Get('my')
  @ApiOperation({ summary: '내 화재 신고 목록 조회' })
  @ApiResponse({ status: 200, description: '신고 목록 조회 성공' })
  @ApiResponse({ status: 401, description: '인증 실패' })
  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  async getMyReports(@CurrentUser() user: any) {
    const reports = await this.reportsService.findByUserId(user.userId);

    return {
      reports: reports.map((r) => ({
        id: r.id,
        fire_type: r.fireType,
        confidence: r.confidence,
        address: r.address,
        status: r.status,
        transmission_status: r.transmissionStatus,
        created_at: r.createdAt,
        annotated_image: r.annotatedImage,
      })),
    };
  }

  @Get(':id')
  @ApiOperation({ summary: '화재 신고 상세 조회' })
  @ApiResponse({ status: 200, description: '신고 상세 조회 성공' })
  @ApiResponse({ status: 400, description: '신고를 찾을 수 없음' })
  @ApiResponse({ status: 401, description: '인증 실패' })
  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  async getReportDetail(@Param('id', ParseIntPipe) id: number) {
    const report = await this.reportsService.findOne(id);

    if (!report) {
      throw new BadRequestException('신고를 찾을 수 없습니다');
    }

    return {
      id: report.id,
      fireType: report.fireType,
      confidence: report.confidence,
      location: report.address,
      address: report.address,
      latitude: report.latitude,
      longitude: report.longitude,
      hasFire: report.hasFire,
      hasSmoke: report.hasSmoke,
      humidity: report.humidity,
      windDirection: report.windDirection,
      windSpeed: report.windSpeed,
      status: report.status,
      transmissionStatus: report.transmissionStatus,
      imageUrl: report.originalImage,
      originalImage: report.originalImage,
      annotatedImage: report.annotatedImage,
      boxes: report.boxes,
      sceneAnalysis: report.sceneAnalysis,
      createdAt: report.createdAt,
      updatedAt: report.updatedAt,
    };
  }
}
