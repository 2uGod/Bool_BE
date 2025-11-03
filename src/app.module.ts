import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { FireStationsModule } from './fire-stations/fire-stations.module';
import { AiServiceModule } from './ai-service/ai-service.module';
import { ReportsModule } from './reports/reports.module';

@Module({
  imports: [
    // 환경변수 설정
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    // 데이터베이스 설정
    DatabaseModule,
    // 인증
    AuthModule,
    // 사용자
    UsersModule,
    // 소방서
    FireStationsModule,
    // AI 서비스
    AiServiceModule,
    // 화재 신고
    ReportsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
