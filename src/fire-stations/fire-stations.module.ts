import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FireStation } from '../database/entities/fire-station.entity';
import { FireStationsService } from './fire-stations.service';
import { FireStationsController } from './fire-stations.controller';
import { ReportsModule } from '../reports/reports.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([FireStation]),
    forwardRef(() => ReportsModule),
  ],
  controllers: [FireStationsController],
  providers: [FireStationsService],
  exports: [FireStationsService],
})
export class FireStationsModule {}
