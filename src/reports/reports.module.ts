import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FireReport } from '../database/entities/fire-report.entity';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';
import { AiServiceModule } from '../ai-service/ai-service.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([FireReport]),
    AiServiceModule,
    UsersModule,
  ],
  controllers: [ReportsController],
  providers: [ReportsService],
  exports: [ReportsService],
})
export class ReportsModule {}
