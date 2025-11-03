import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../database/entities/user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(userData: Partial<User>): Promise<User> {
    // 이메일 중복 체크
    const existingUser = await this.usersRepository.findOne({
      where: { email: userData.email },
    });

    if (existingUser) {
      throw new ConflictException('이미 존재하는 이메일입니다');
    }

    // 비밀번호 해싱
    const hashedPassword = await bcrypt.hash(userData.password!, 10);

    const user = this.usersRepository.create({
      ...userData,
      password: hashedPassword,
    });

    return await this.usersRepository.save(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async findById(id: number): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }

  async findByNameAndPhone(name: string, phone: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { name, phone } });
  }

  async updatePassword(id: number, newPassword: string): Promise<void> {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.usersRepository.update(id, { password: hashedPassword });
  }

  async addPoints(userId: number, points: number): Promise<string> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException('사용자를 찾을 수 없습니다');
    }

    user.rankPoints += points;
    user.rank = this.calculateRank(user.rankPoints);

    await this.usersRepository.save(user);
    return user.rank;
  }

  async update(user: User): Promise<User> {
    return await this.usersRepository.save(user);
  }

  async deactivate(id: number): Promise<void> {
    await this.usersRepository.update(id, { isActive: false });
  }

  async validatePassword(user: User, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.password);
  }

  private calculateRank(points: number): string {
    const ranks = [
      { name: '소방총감', minPoints: 7500 },
      { name: '소방감', minPoints: 5500 },
      { name: '소방정감', minPoints: 4000 },
      { name: '소방정', minPoints: 3000 },
      { name: '소방준감', minPoints: 2200 },
      { name: '소방령', minPoints: 1500 },
      { name: '소방경', minPoints: 1000 },
      { name: '소방위', minPoints: 600 },
      { name: '소방장', minPoints: 300 },
      { name: '소방교', minPoints: 100 },
      { name: '소방사', minPoints: 0 },
    ];

    for (const rank of ranks) {
      if (points >= rank.minPoints) {
        return rank.name;
      }
    }

    return '소방사';
  }
}
