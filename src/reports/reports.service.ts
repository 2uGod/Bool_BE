import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FireReport } from '../database/entities/fire-report.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(FireReport)
    private reportsRepository: Repository<FireReport>,
    private usersService: UsersService,
  ) {}

  async create(reportData: Partial<FireReport>): Promise<FireReport> {
    const report = this.reportsRepository.create(reportData);
    return await this.reportsRepository.save(report);
  }

  async findByUserId(userId: number): Promise<FireReport[]> {
    return await this.reportsRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number): Promise<FireReport | null> {
    return await this.reportsRepository.findOne({
      where: { id },
      relations: ['user'],
    });
  }

  async findAll(status?: string): Promise<FireReport[]> {
    const queryBuilder = this.reportsRepository
      .createQueryBuilder('report')
      .leftJoinAndSelect('report.user', 'user')
      .orderBy('report.createdAt', 'DESC')
      .take(100);

    if (status && status !== 'all') {
      queryBuilder.where('report.status = :status', { status });
    }

    return await queryBuilder.getMany();
  }

  async updateStatus(id: number, status: string): Promise<void> {
    await this.reportsRepository.update(id, { status });
  }

  async addPointsToUser(userId: number, points: number): Promise<string> {
    return await this.usersService.addPoints(userId, points);
  }

  async calculatePoints(confidence: number): Promise<number> {
    if (confidence >= 85) return 30;
    if (confidence >= 70) return 20;
    if (confidence >= 50) return 10;
    return 5;
  }
}
