import { Injectable, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FireStation } from '../database/entities/fire-station.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class FireStationsService {
  constructor(
    @InjectRepository(FireStation)
    private fireStationsRepository: Repository<FireStation>,
  ) {}

  async create(stationData: Partial<FireStation>): Promise<FireStation> {
    // 이메일 중복 체크
    const existingStation = await this.fireStationsRepository.findOne({
      where: { email: stationData.email },
    });

    if (existingStation) {
      throw new ConflictException('이미 등록된 소방서입니다');
    }

    // stationCode 중복 체크
    const existingCode = await this.fireStationsRepository.findOne({
      where: { stationCode: stationData.stationCode },
    });

    if (existingCode) {
      throw new ConflictException('이미 사용 중인 소방서 코드입니다');
    }

    // 비밀번호 해싱
    const hashedPassword = await bcrypt.hash(stationData.password!, 10);

    const station = this.fireStationsRepository.create({
      ...stationData,
      password: hashedPassword,
    });

    return await this.fireStationsRepository.save(station);
  }

  async findByEmail(email: string): Promise<FireStation | null> {
    return this.fireStationsRepository.findOne({ where: { email } });
  }

  async findById(id: number): Promise<FireStation | null> {
    return this.fireStationsRepository.findOne({ where: { id } });
  }

  async validatePassword(
    station: FireStation,
    password: string,
  ): Promise<boolean> {
    return bcrypt.compare(password, station.password);
  }
}
