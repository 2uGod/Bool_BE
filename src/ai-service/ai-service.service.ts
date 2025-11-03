import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import FormData from 'form-data';

export interface AiDetectionResult {
  status: string; // wildfire | urban_fire | no_fire
  has_fire: boolean;
  has_smoke: boolean;
  confidence: number;
  boxes: Array<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    confidence: number;
    class: string;
  }>;
  scene_analysis: {
    scene_type: string;
    wildfire_prob: number;
    urban_prob: number;
    confidence: number;
  } | null;
  annotated_image: string | null;
}

@Injectable()
export class AiServiceService {
  private readonly logger = new Logger(AiServiceService.name);
  private readonly aiServerUrl: string;

  constructor(
    private httpService: HttpService,
    private configService: ConfigService,
  ) {
    this.aiServerUrl = this.configService.get<string>('AI_SERVER_URL') || 'http://localhost:5001';
  }

  async detectFire(file: Express.Multer.File): Promise<AiDetectionResult> {
    try {
      const formData = new FormData();
      formData.append('file', file.buffer, {
        filename: file.originalname,
        contentType: file.mimetype,
      });

      this.logger.log(`Sending image to AI server: ${this.aiServerUrl}/detect`);

      const response = await firstValueFrom(
        this.httpService.post(`${this.aiServerUrl}/detect`, formData, {
          headers: formData.getHeaders(),
          timeout: 30000, // 30초 타임아웃
        }),
      );

      this.logger.log(`AI detection result: ${response.data.status}`);

      return response.data;
    } catch (error) {
      this.logger.error(`AI service error: ${error.message}`);
      throw new Error(`AI 서버 통신 실패: ${error.message}`);
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.aiServerUrl}/health`, {
          timeout: 5000,
        }),
      );
      return response.data.status === 'running';
    } catch (error) {
      this.logger.warn(`AI server health check failed: ${error.message}`);
      return false;
    }
  }
}
